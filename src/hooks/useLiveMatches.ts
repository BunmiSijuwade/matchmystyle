import { useEffect, useState } from "react";
import type { DetectedItem, PieceSizes } from "@/contexts/AnalysisContext";
import {
  CATALOG_GENDER,
  majorAmount,
  readCache,
  readProfileSize,
  searchCatalog,
  writeCache,
  type CatalogProduct,
  type SearchOptions,
} from "@/lib/shopCatalog";
import { rankMatches, scoreMatch } from "@/lib/rankMatches";

export const STAGGER_MS = 120;
export const RETRY_DELAY_MS = 700;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Price tier thresholds in the product's own currency (major units). Edit here. */
export const PRICE_TIERS = { budgetMax: 75, luxuryMin: 250 } as const;
const PER_TIER = 2;
export const MAX_ITEMS = 6;
/** Room for up to three Complete the look pieces on top of the photo's own. */
export const MAX_MATCHED = MAX_ITEMS + 3;
/** Results asked for per search, and the most searches one piece can use (normally 3). */
const RESULTS_PER_SEARCH = 30;
const MAX_SEARCHES = 5;
/** Nothing above this is shown, so a stray $9,900 listing can't take a Splurge spot. */
export const PRICE_CEILING = 1500;
const cents = (d: number) => Math.round(d * 100);
const TIER_PRICES: Record<"budget" | "midRange" | "luxury", SearchOptions> = {
  budget: { priceMax: cents(PRICE_TIERS.budgetMax) - 1 },
  midRange: { priceMin: cents(PRICE_TIERS.budgetMax), priceMax: cents(PRICE_TIERS.luxuryMin) },
  luxury: { priceMin: cents(PRICE_TIERS.luxuryMin) + 1, priceMax: cents(PRICE_CEILING) },
};

export type TieredMatches = { budget: CatalogProduct[]; midRange: CatalogProduct[]; luxury: CatalogProduct[] };
export type LiveMatchState = { status: "loading" | "done"; matches: TieredMatches };

const empty = (): TieredMatches => ({ budget: [], midRange: [], luxury: [] });

/** Sort products into price tiers, then keep the best matches for the piece in each one. */
function bucket(item: DetectedItem, products: CatalogProduct[], size: string | null): TieredMatches {
  const out = empty();
  const seenUrl = new Set<string>();
  const seenImg = new Set<string>();
  for (const p of products) {
    if (seenUrl.has(p.productUrl) || seenImg.has(p.imageUrl)) continue;
    seenUrl.add(p.productUrl);
    seenImg.add(p.imageUrl);
    const v = majorAmount(p.price);
    const tier = v < PRICE_TIERS.budgetMax ? out.budget : v > PRICE_TIERS.luxuryMin ? out.luxury : out.midRange;
    if (v <= PRICE_CEILING) tier.push(p);
  }
  const best = (list: CatalogProduct[]) => rankMatches(item, list, size, PER_TIER).map((p) => { const { match: _match, ...rest } = p; return { ...rest, score: scoreMatch(item, p, size) ?? 0 }; });
  return { budget: best(out.budget), midRange: best(out.midRange), luxury: best(out.luxury) };
}

/** sizeOverride: a size picked on the Analyzer; used in queries exactly like the saved profile size. */
/** Search phrases for a piece, most specific first: the full description with size, the analyzer's own
 *  short search phrase, then just color and category. Duplicates and empties are dropped. */
// Pieces a clothing size (S, M, XL...) doesn't apply to. Shoes are here too: they need a shoe size, which
// this flow doesn't have, and "size XL" on a boot search mostly returns nothing.
const NO_CLOTHING_SIZE = /\b(jewel\w*|earrings?|hoops?|necklaces?|pendants?|bracelets?|bangles?|cuffs?|rings?|chains?|watch(es)?|bags?|totes?|clutch(es)?|purses?|handbags?|backpacks?|hats?|caps?|beanies?|sunglasses|glasses|belts?|scarf|scarves|accessor\w*|shoes?|boots?|sneakers?|trainers?|loafers?|heels?|pumps?|sandals?|mules?|flats|slides?|footwear)\b/i;

export const takesClothingSize = (item: Pick<DetectedItem, "category" | "description">) =>
  !NO_CLOTHING_SIZE.test(`${item.category} ${item.description}`);

const SHOES = /\b(shoes?|boots?|booties|sneakers?|trainers?|loafers?|heels?|pumps?|sandals?|mules?|flats|slides?|footwear|clogs?|oxfords?|espadrilles?)\b/i;
const BOTTOMS = /\b(pants|trousers|jeans|denim|skirts?|shorts|leggings|joggers|sweatpants|culottes|chinos|cargos?|bottoms?|slacks)\b/i;
export type SizeGroup = "tops" | "bottoms" | "shoes";
/** Which size a piece takes: shoes, bottoms, tops (tops, dresses, outerwear), or null for accessories. */
export function sizeGroupFor(item: Pick<DetectedItem, "category" | "description">): SizeGroup | null {
  const text = `${item.category} ${item.description}`;
  if (SHOES.test(item.category) || (!takesClothingSize(item) && SHOES.test(text))) return "shoes";
  if (!takesClothingSize(item)) return null;
  return BOTTOMS.test(item.category) || BOTTOMS.test(text) ? "bottoms" : "tops";
}
/** The size to search with for one piece: its kind's size from the review step, else the general size.
 *  Shoes only ever use a shoe size; accessories none. */
export function sizeForItem(item: Pick<DetectedItem, "category" | "description">, sizes: PieceSizes | undefined, general: string | null): string | null {
  const g = sizeGroupFor(item);
  if (g === "shoes") return sizes?.shoes ?? null;
  if (g === null) return null;
  return sizes?.[g] ?? general;
}

/** Shoes only take a numeric shoe size (" size 8.5"), never a clothing size like " size XL". */
const isShoeSize = (sizePart: string) => /^ size \d{1,2}(\.5)?$/.test(sizePart);

export function queriesFor(item: DetectedItem, sizePart: string): string[] {
  const g = CATALOG_GENDER;
  if (!takesClothingSize(item) && !(sizeGroupFor(item) === "shoes" && isShoeSize(sizePart))) sizePart = "";
  // The analyzer often keeps the color in its own field ("Camel / Beige"), so add it when the description lacks it.
  const color = (item.color ?? "").split(/[/,&]|\band\b/i)[0].trim().toLowerCase();
  const lead = color && !item.description.toLowerCase().includes(color) ? `${color} ${item.description}` : item.description;
  const out = [
    `${g} ${lead}${sizePart}`,
    item.searchQuery?.trim() ? `${g} ${item.searchQuery.trim()}${sizePart}` : "",
    [item.color, item.category].some((x) => x?.trim()) ? `${g} ${[item.color, item.category].filter((x) => x?.trim()).join(" ")}` : "",
  ].map((q) => q.trim().slice(0, 300));
  return out.filter((q, i) => q.length > g.length && out.indexOf(q) === i);
}

/** Extra search aimed at the Luxury tier, used only when the luxury price search found nothing. */
export function luxuryQueryFor(item: DetectedItem, sizePart: string): string {
  if (!takesClothingSize(item) && !(sizeGroupFor(item) === "shoes" && isShoeSize(sizePart))) sizePart = "";
  const what = [item.color, item.category].filter((x) => x?.trim()).join(" ").trim() || item.searchQuery?.trim() || item.description;
  return `${CATALOG_GENDER} designer ${what}${sizePart}`.trim().slice(0, 300);
}

const count = (m: TieredMatches) => m.budget.length + m.midRange.length + m.luxury.length;

export function useLiveMatches(items: DetectedItem[] | null, sizeOverride?: string | null, sizes?: PieceSizes) {
  const [state, setState] = useState<Record<string, LiveMatchState>>({});
  const size = sizeOverride ?? readProfileSize();
  const signature = (items ?? []).map((i) => i.id + i.description).join("|") + size + JSON.stringify(sizes ?? null);

  useEffect(() => {
    if (!items?.length) return;
    let cancelled = false;
    const list = items.slice(0, MAX_MATCHED);
    const initial: Record<string, LiveMatchState> = {};
    const toFetch: { item: DetectedItem; key: string; queries: string[]; luxury: string; itemSize: string | null }[] = [];
    for (const item of list) {
      const itemSize = sizeForItem(item, sizes, size);
      const sizePart = itemSize ? ` size ${itemSize}` : "";
      // v4: ranked results that keep their score (Dec 8, 2026); older results are ignored.
      const key = `mms_live_matches:v4:${item.description.toLowerCase()}:${(item.color ?? "").toLowerCase()}:${itemSize ?? "none"}:${CATALOG_GENDER}`;
      const cached = readCache<TieredMatches>(key);
      if (cached) initial[item.id] = { status: "done", matches: cached };
      else {
        initial[item.id] = { status: "loading", matches: empty() };
        toFetch.push({ item, key, queries: queriesFor(item, sizePart), luxury: luxuryQueryFor(item, sizePart), itemSize });
      }
    }
    // Pieces past MAX_MATCHED aren't searched; mark them done so they show "no match" instead of loading forever.
    for (const item of items.slice(MAX_MATCHED)) initial[item.id] = { status: "done", matches: empty() };
    setState(initial);
    console.log(`[LiveMatches] ${list.length} items, ${list.length - toFetch.length} from cache, ${toFetch.length} searches`);
    const t0 = performance.now();
    Promise.all(
      toFetch.map(async ({ item, key, queries, luxury, itemSize }, i) => {
        // Small stagger so the pieces don't all hit the catalog at the same instant (it throttles bursts
        // with 429s). Each search gets one retry if it fails. One open search, then one each for Mid and
        // Splurge prices, because open results are mostly cheap. Simpler phrases only run to fill an empty tier.
        // Everything found is then ranked by fixed rules (rankMatches). Real catalog products only, no AI call.
        if (i) await sleep(i * STAGGER_MS);
        if (cancelled) return;
        let ok = false;
        const products: CatalogProduct[] = [];
        let searches = 0;
        const run = async (q: string, price: SearchOptions = {}) => {
          if (cancelled || searches >= MAX_SEARCHES) return 0;
          searches++;
          const options = { limit: RESULTS_PER_SEARCH, ...price };
          let res = await searchCatalog(q, options);
          if (!res.ok && !cancelled) {
            await sleep(RETRY_DELAY_MS);
            if (cancelled) return 0;
            res = await searchCatalog(q, options);
          }
          ok = ok || res.ok;
          products.push(...res.products);
          return res.products.length;
        };
        // A long description can find nothing; then the shorter phrase leads instead.
        let main = queries[0];
        if ((await run(main)) === 0 && queries[1]) {
          main = queries[1];
          await run(main);
        }
        await run(main, TIER_PRICES.midRange);
        await run(main, TIER_PRICES.luxury);
        const simple = queries[queries.length - 1];
        const gaps = bucket(item, products, itemSize);
        if (!gaps.budget.length) await run(simple, TIER_PRICES.budget);
        if (!gaps.midRange.length) await run(simple, TIER_PRICES.midRange);
        if (!gaps.luxury.length) await run(luxury, TIER_PRICES.luxury);
        if (cancelled) return;
        const matches = bucket(item, products, itemSize);
        if (ok && count(matches) > 0) writeCache(key, matches);
        if (!cancelled) setState((s) => ({ ...s, [item.id]: { status: "done", matches } }));
        console.log(
          `[LiveMatches] "${item.description}" (${searches} searches): budget ${matches.budget.length}, mid ${matches.midRange.length}, luxury ${matches.luxury.length}${ok ? "" : " (search failed)"}`,
        );
      }),
    ).then(() => console.log(`[LiveMatches] done in ${Math.round(performance.now() - t0)}ms`));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return { state, sizeInQueries: !!size };
}
