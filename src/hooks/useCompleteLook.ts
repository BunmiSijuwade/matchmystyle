import { useEffect, useState } from "react";
import type { DetectedItem } from "@/contexts/AnalysisContext";
import { CATALOG_GENDER, majorAmount, readCache, searchCatalog, writeCache, type CatalogProduct } from "@/lib/shopCatalog";

/** "Complete the look": up to three pieces the photo didn't have (shoes, a bag, earrings), one real catalog
 *  product each, picked to suit the look. Adding one turns it into a regular piece (see Results). No AI call. */
export type CompleteKind = "shoes" | "bag" | "jewelry";
export type Suggestion = { kind: CompleteKind; item: DetectedItem; product: CatalogProduct | null; status: "loading" | "done" };

const KINDS: { kind: CompleteKind; category: string; has: RegExp; query: string }[] = [
  { kind: "shoes", category: "Shoes", has: /\b(shoes?|boots?|booties|sneakers?|trainers?|loafers?|heels?|pumps?|sandals?|mules?|flats|slides?|footwear|clogs?|mary janes?)\b/i, query: "shoes" },
  { kind: "bag", category: "Bag", has: /\b(bags?|totes?|clutch(es)?|purses?|handbags?|backpacks?|crossbody)\b/i, query: "shoulder bag" },
  { kind: "jewelry", category: "Earrings", has: /\b(jewel\w*|earrings?|hoops?|necklaces?|pendants?|bracelets?|bangles?|rings?)\b/i, query: "gold earrings" },
];
/** Extras should sit with the look, not dwarf it: the first result at or under this price. */
const MAX_PRICE = 150;
export const isExtraId = (id: string) => id.startsWith("extra-");

/** Which kinds the photo is missing. Exported for tests. */
export function missingKinds(items: DetectedItem[]): typeof KINDS {
  return KINDS.filter((k) => !items.some((i) => k.has.test(`${i.category} ${i.description}`)));
}

export function useCompleteLook(items: DetectedItem[] | null, aesthetic: string | null, enabled: boolean): Suggestion[] {
  const [state, setState] = useState<Suggestion[]>([]);
  const signature = (items ?? []).map((i) => i.id + i.category).join("|") + (aesthetic ?? "");

  useEffect(() => {
    if (!enabled || !items?.length) { setState([]); return; }
    let cancelled = false;
    const style = (aesthetic ?? "").toLowerCase();
    const todo = missingKinds(items);
    const toItem = (k: (typeof KINDS)[number], p: CatalogProduct | null): DetectedItem => ({
      id: `extra-${k.kind}`,
      category: k.category,
      // The product's own words, so the swap options found later look like it.
      description: p ? p.title.split(/\s+/).slice(0, 8).join(" ") : `${style} ${k.query}`.trim(),
      color: "",
      style,
      estimatedPrice: "",
      searchQuery: `${style} ${k.query}`.trim(),
    });
    setState(todo.map((k) => ({ kind: k.kind, item: toItem(k, null), product: null, status: "loading" })));
    todo.forEach(async (k, i) => {
      const q = `${CATALOG_GENDER} ${style} ${k.query}`.replace(/\s+/g, " ").trim();
      const key = `mms_complete:v1:${q.toLowerCase()}`;
      let product = readCache<CatalogProduct | null>(key);
      if (product === null) {
        await new Promise((r) => setTimeout(r, 400 + i * 150)); // after the main matches have started
        if (cancelled) return;
        const res = await searchCatalog(q, { limit: 24, priceMax: MAX_PRICE * 100 });
        product = res.products.find((p) => majorAmount(p.price) <= MAX_PRICE) ?? null;
        if (res.ok && product) writeCache(key, product);
      }
      if (cancelled) return;
      const found = product;
      setState((s) => s.map((x) => (x.kind === k.kind ? { kind: k.kind, item: toItem(k, found), product: found, status: "done" } : x)));
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, enabled]);

  return state;
}
