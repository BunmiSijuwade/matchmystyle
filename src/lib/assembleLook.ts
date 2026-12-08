import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { LiveMatchState, TieredMatches } from "@/hooks/useLiveMatches";
import { majorAmount, type CatalogProduct } from "@/lib/shopCatalog";
import { chooseSwaps } from "@/lib/secondhand";
import type { SecondhandState } from "@/hooks/useSecondhand";

export type ShopTier = keyof TieredMatches;
export const TIER_NAMES: Record<ShopTier, string> = { budget: "Budget", midRange: "Mid", luxury: "Splurge" };
const NEIGHBORS: Record<"budget" | "midRange", ShopTier[]> = {
  budget: ["budget", "midRange", "luxury"],
  midRange: ["midRange", "budget", "luxury"],
};

export interface LookPiece {
  item: DetectedItem;
  status: "loading" | "done";
  product: CatalogProduct | null;
  /** Tier the product came from; differs from the look's tier when borrowed from a neighbor. */
  fromTier: ShopTier | null;
}

/** Rule-based starting look: top match per item in the tier, else the closest neighboring tier. */
export function assembleLook(items: DetectedItem[], state: Record<string, LiveMatchState>, tier: "budget" | "midRange"): LookPiece[] {
  return items.map((item) => {
    const st = state[item.id];
    if (!st || st.status === "loading") return { item, status: "loading", product: null, fromTier: null };
    for (const t of NEIGHBORS[tier]) {
      const p = st.matches[t][0];
      if (p) return { item, status: "done", product: p, fromTier: t };
    }
    return { item, status: "done", product: null, fromTier: null };
  });
}

/** "A little vintage, a little new": the Mid look with up to two pieces swapped for real secondhand ones (chooseSwaps).
 *  Pieces wait until every search is in, so the look doesn't change under the shopper. `skip` = pieces left out. */
export function assembleMixed(items: DetectedItem[], state: Record<string, LiveMatchState>, secondhand: SecondhandState, skip: string[] = []): { pieces: LookPiece[]; swaps: number; ready: boolean } {
  const base = assembleLook(items, state, "midRange");
  const ready = lookReady(base) && items.every((i) => secondhand[i.id]?.status === "done");
  if (!ready) return { pieces: base.map((p) => ({ ...p, status: "loading", product: null, fromTier: null })), swaps: 0, ready };
  const swaps = chooseSwaps(base.filter((p) => !skip.includes(p.item.id)).map((p) => ({ id: p.item.id, fresh: p.product, secondhand: secondhand[p.item.id].products })));
  return { pieces: base.map((p) => (swaps[p.item.id] ? { ...p, product: swaps[p.item.id], fromTier: null } : p)), swaps: Object.keys(swaps).length, ready };
}

export const lookReady = (pieces: LookPiece[]) => pieces.every((p) => p.status === "done");
export const lookTotal = (pieces: LookPiece[]) => pieces.reduce((sum, p) => sum + (p.product ? majorAmount(p.product.price) : 0), 0);

/** Up to `max` alternatives from every tier, excluding the product already in the look. */
export function alternativesFor(matches: TieredMatches | undefined, currentKey: string | null, max = 3) {
  if (!matches) return [];
  const out: { tier: ShopTier; product: CatalogProduct }[] = [];
  for (const t of ["budget", "midRange", "luxury"] as ShopTier[])
    for (const product of matches[t]) if (product.key !== currentKey) out.push({ tier: t, product });
  return out.slice(0, max);
}
