import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { CatalogProduct } from "@/lib/shopCatalog";

// Plain word rules that order catalog results by how well they match a piece from the photo. No AI call.
// It reads words, not photos, so a "burgundy" bag that looks red can still rank well.

/** What kind of thing it is. Order matters: the first match wins for the piece from the photo. */
const KINDS: [string, RegExp][] = [
  ["earrings", /\b(earrings?|hoops?|studs)\b/], ["necklace", /\b(necklaces?|pendants?|chokers?)\b/],
  ["bracelet", /\b(bracelets?|bangles?|cuffs?)\b/], ["sunglasses", /\b(sunglasses|eyeglasses)\b/],
  ["bag", /\b(bags?|handbags?|totes?|satchels?|purses?|clutch(es)?|backpacks?|crossbody)\b/],
  ["boots", /\b(boots?|booties)\b/], ["sneakers", /\b(sneakers?|trainers)\b/], ["loafers", /\b(loafers?|oxfords?|brogues?)\b/],
  ["sandals", /\b(sandals?|slides|flip flops?)\b/], ["heels", /\b(heels?|pumps?|stilettos?|slingbacks?|mules?)\b/], ["flats", /\b(flats|ballerinas?)\b/],
  ["skirt", /\b(skirts?)\b/], ["jeans", /\b(jeans)\b/], ["shorts", /\b(shorts)\b/], ["leggings", /\b(leggings|tights)\b/],
  ["pants", /\b(pants?|trousers?|slacks|culottes|chinos|joggers|sweatpants)\b/],
  ["jumpsuit", /\b(jumpsuits?|rompers?|playsuits?)\b/], ["dress", /\b(dress(es)?|gowns?)\b/],
  ["jacket", /\b(jackets?|bombers?)\b/], ["coat", /\b(coats?|trench|parkas?|overcoats?)\b/], ["blazer", /\b(blazers?)\b/], ["vest", /\b(vests?|waistcoats?|gilets?)\b/],
  ["sweater", /\b(sweaters?|pullovers?|jumpers?|cardigans?)\b/], ["hoodie", /\b(hoodies?|sweatshirts?)\b/],
  ["shirt", /\b(shirts?|blouses?|button[- ]downs?)\b/], ["top", /\b(tops?|tees?|t-shirts?|tanks?|camis?|camisoles?|bodysuits?|turtlenecks?)\b/],
  ["belt", /\b(belts?)\b/], ["hat", /\b(hats?|beanies?|berets?|caps?|fedoras?)\b/], ["scarf", /\b(scarf|scarves|shawls?)\b/], ["watch", /\b(watch(es)?)\b/],
];
/** Close enough that neither counts as the wrong item. */
const NEAR = [["top", "shirt", "sweater", "hoodie"], ["coat", "jacket", "blazer"], ["jeans", "pants"], ["heels", "sandals"], ["loafers", "flats"]];

const SAME: string[][] = [
  ["ruffle", "ruffled", "ruffles", "frill", "flounce"], ["tiered", "layered"], ["fuzzy", "fluffy", "mohair", "brushed", "eyelash"],
  ["croc", "crocodile", "alligator"], ["leopard", "cheetah"], ["satin", "silk"], ["knit", "knitted"], ["pleated", "pleat", "pleats"],
  ["burgundy", "claret", "oxblood", "wine", "bordeaux", "maroon"], ["cream", "ivory", "ecru", "off-white", "creme", "crème"],
  ["camel", "tan", "beige"], ["gray", "grey", "charcoal"], ["gold", "golden", "gold-tone"], ["silver", "silver-tone"],
  ["faux", "vegan"], ["oversized", "oversize", "slouchy"], ["wool", "cashmere"],
];
const COLORS = ["black", "white", "red", "blue", "green", "olive", "pink", "purple", "plum", "mauve", "brown", "mocha", "chocolate", "taupe", "gold", "silver",
  "gray", "navy", "yellow", "orange", "teal", "burgundy", "cream", "camel", "rust", "khaki", "lavender", "sage", "mint", "emerald", "coral", "peach", "turquoise", "lilac", "mustard", "fuchsia"];
const PATTERNS = ["striped", "stripe", "polka", "floral", "plaid", "checkered", "leopard", "zebra", "camo", "colorblock", "two-tone", "combo", "multi", "paisley"];
const LENGTHS = ["mini", "midi", "maxi", "cropped"];
const SKIP = new Set(("a an and the with of in on for to from at by or women women's womens woman ladies size style look classic simple brief item main "
  + "featuring detail details design fit accessory accessories clothing footwear color colour").split(" "));

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const forms = (w: string) => SAME.find((g) => g.includes(w)) ?? [w];
const has = (text: string, w: string) => forms(w).some((x) => new RegExp(`(^|[^\\p{L}])${esc(x)}(s|es)?(?![\\p{L}])`, "u").test(text));
const words = (s: string) => (s.toLowerCase().match(/[\p{L}][\p{L}'-]*/gu) ?? []).flatMap((w) => (w === "off-white" || w === "two-tone" ? [w] : w.split("-"))).filter((w) => w.length > 2 && !SKIP.has(w));
const kindsIn = (text: string) => KINDS.filter(([, re]) => re.test(text)).map(([k]) => k);

/** The kind named last in the description is the item itself ("belted trench coat with hood" is a coat). */
export function kindOf(item: Pick<DetectedItem, "category" | "description">): string | null {
  const main = item.description.toLowerCase().split(/\b(?:with|and|featuring)\b|,/)[0];
  let best: { k: string; at: number } | null = null;
  for (const [k, re] of KINDS) {
    const at = main.search(re);
    if (at >= 0 && (!best || at > best.at)) best = { k, at };
  }
  return best?.k ?? kindsIn(item.category.toLowerCase())[0] ?? null;
}

const SIZE_WORDS: Record<string, string> = { "extra small": "xs", small: "s", medium: "m", large: "l", "extra large": "xl", "x-large": "xl", "x-small": "xs", "xx-large": "xxl", "double extra large": "xxl", "2xl": "xxl", "2x": "xxl", "1x": "1x" };
const sizeKey = (s: string) => {
  const t = s.toLowerCase().trim();
  const inner = t.match(/\(([^)]+)\)/)?.[1];
  return SIZE_WORDS[inner ?? t] ?? inner ?? t;
};
/** true / false when the store lists sizes we can compare with, null when we can't tell. */
export function hasSize(sizes: string[] | undefined, want: string | null): boolean | null {
  if (!want || !sizes?.length) return null;
  const w = sizeKey(want);
  const got = sizes.map(sizeKey);
  if (got.includes(w)) return true;
  const letters = /^(x{0,3}[sl]|m|[1-4]x)$/;
  // Only say "no" when the store uses the same kind of size (letters with letters, numbers with numbers).
  const sameKind = letters.test(w) ? got.some((g) => letters.test(g)) : /^\d/.test(w) && got.every((g) => /^\d{1,2}(\.5)?$/.test(g));
  return sameKind ? false : null;
}

/** Higher is closer. null means it's clearly a different kind of item and should never be shown. */
export function scoreMatch(item: DetectedItem, p: CatalogProduct, size: string | null): number | null {
  const title = p.title.toLowerCase();
  const label = `${title} ${(p.match?.color ?? "").toLowerCase()}`;
  const body = `${label} ${(p.match?.text ?? "").toLowerCase()}`;
  let s = 0;

  const kind = kindOf(item);
  if (kind) {
    const near = new Set([kind, ...NEAR.filter((g) => g.includes(kind)).flat()]);
    const inTitle = kindsIn(title);
    if (inTitle.includes(kind)) s += 3;
    else if (inTitle.some((k) => near.has(k))) s += 1.5;
    else if (inTitle.length) return null;
    else if (kindsIn(body).includes(kind)) s += 1.5;
    // "Fuzzy Bomber Sweater" or "Sweater Dress" isn't the sweater from the photo.
    if (inTitle.some((k) => ["dress", "jumpsuit", "jacket", "coat"].includes(k) && !near.has(k))) s -= 3;
  }
  if (/\b(set|bundle|pattern pdf|sewing pattern)\b/.test(title) && !/\bset\b/i.test(item.description)) s -= 3;

  const wantText = `${item.description} ${item.color} ${item.searchQuery}`.toLowerCase();
  const wantColors = COLORS.filter((c) => has(item.color.toLowerCase(), c));
  if (!wantColors.length) wantColors.push(...COLORS.filter((c) => has(item.description.toLowerCase(), c)));
  // On a print the pattern is what you notice, so its separate colors count for less.
  const print = PATTERNS.find((w) => has(wantText, w));
  const colorWeight = print ? 0.3 : 1;
  if (wantColors.length) {
    if (wantColors.some((c) => has(label, c))) {
      s += 3 * colorWeight;
      if (COLORS.some((c) => !has(wantText, c) && has(title, c))) s -= 1.5 * colorWeight;
    } else if (COLORS.some((c) => has(label, c))) s -= 4 * colorWeight;
    else if (wantColors.some((c) => has(body, c))) s += 1.5 * colorWeight;
  }
  if (print) s += has(label, print) ? 3 : has(body, print) ? 1 : -4;

  // Remaining detail words (fabric, print, shape). Capped so a long description can't drown out color and kind.
  const kindRe = KINDS.find(([k]) => k === kind)?.[1];
  const detail = [...new Set(words(`${item.description} ${item.color}`))].filter((w) => !wantColors.some((c) => forms(c).includes(w)) && !kindRe?.test(w)).slice(0, 10);
  if (detail.length) {
    const hit = detail.reduce((n, w) => n + (has(label, w) ? 1 : has(body, w) ? 0.6 : 0), 0);
    s += Math.min(8, 2 * detail.length) * (hit / detail.length);
  }

  if (PATTERNS.some((w) => has(label, w) && !has(wantText, w))) s -= 2.5;
  else if (["plaid", "striped", "floral", "polka"].some((w) => has(body, w) && !has(wantText, w))) s -= 1.5;
  const wantLen = LENGTHS.find((l) => has(wantText, l));
  if (wantLen && !has(title, wantLen) && LENGTHS.some((l) => has(title, l))) s -= 3;

  const fits = hasSize(p.match?.sizes, size);
  if (fits === false) s -= 4;
  else if (fits) s += 0.5;

  const { rating, ratingCount } = p.match ?? {};
  if (rating && ratingCount) s += (rating - 4) * Math.min(1, Math.log10(1 + ratingCount) / 1.5);
  return s;
}

const storeKey = (p: CatalogProduct) => (p.merchantName ?? p.productUrl.split("/")[2] ?? p.productUrl).toLowerCase().replace(/\s+(uk|us|usa|eu|au|canada)\s*$/, "").trim();

/** Best `max` products, one per store first; a second from the same store only fills a gap. */
export function rankMatches(item: DetectedItem, products: CatalogProduct[], size: string | null, max: number): CatalogProduct[] {
  const scored = products
    .map((p, i) => ({ p, i, s: scoreMatch(item, p, size) }))
    .filter((x): x is { p: CatalogProduct; i: number; s: number } => x.s !== null)
    .sort((a, b) => b.s - a.s || a.i - b.i);
  const stores = new Set<string>();
  const first: CatalogProduct[] = [];
  const rest: CatalogProduct[] = [];
  for (const { p } of scored) {
    const k = storeKey(p);
    (stores.has(k) ? rest : first).push(p);
    stores.add(k);
  }
  return [...first, ...rest].slice(0, max);
}
