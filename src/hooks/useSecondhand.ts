import { useEffect, useState } from "react";
import type { DetectedItem, PieceSizes } from "@/contexts/AnalysisContext";
import { CATALOG_GENDER, readCache, searchCatalog, writeCache, type CatalogProduct } from "@/lib/shopCatalog";
import { queriesFor, sizeForItem, sizeGroupFor, MAX_ITEMS, RETRY_DELAY_MS, STAGGER_MS } from "@/hooks/useLiveMatches";
import { pickSecondhand, SECONDHAND_MAX } from "@/lib/secondhand";

export type SecondhandState = Record<string, { status: "loading" | "done"; products: CatalogProduct[] }>;
/** One-of-a-kind pieces sell, so results are kept for hours, not the usual day. */
const KEEP_MS = 3 * 60 * 60 * 1000;
const OPTIONS = { limit: 50, priceMax: SECONDHAND_MAX * 100, condition: "secondhand" as const };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Real secondhand pieces for each item: one catalog search, and one simpler one only if nothing good came back.
 *  No AI call. `enabled` is off in the previous design, which still uses resale links only. */
export function useSecondhand(items: DetectedItem[] | null, size: string | null, sizes: PieceSizes | undefined, enabled: boolean): SecondhandState {
  const [state, setState] = useState<SecondhandState>({});
  const signature = (items ?? []).map((i) => i.id + i.description).join("|") + size + JSON.stringify(sizes ?? null);

  useEffect(() => {
    if (!enabled || !items?.length) return;
    let cancelled = false;
    const initial: SecondhandState = {};
    const todo: { item: DetectedItem; key: string; itemSize: string | null }[] = [];
    for (const item of items) {
      const itemSize = sizeForItem(item, sizes, size);
      const key = `mms_secondhand:v1:${item.description.toLowerCase()}:${(item.color ?? "").toLowerCase()}:${itemSize ?? "none"}`;
      const cached = readCache<CatalogProduct[]>(key, KEEP_MS);
      const search = !cached && todo.length < MAX_ITEMS;
      initial[item.id] = { status: search ? "loading" : "done", products: cached ?? [] };
      if (search) todo.push({ item, key, itemSize });
    }
    setState(initial);
    todo.forEach(async ({ item, key, itemSize }, i) => {
      await sleep(i * STAGGER_MS + STAGGER_MS / 2);
      const group = sizeGroupFor(item);
      const kind = group === "shoes" ? "shoes" : group ? "clothes" : null;
      const found: CatalogProduct[] = [];
      let ok = false;
      const run = async (q: string) => {
        if (cancelled) return;
        let res = await searchCatalog(q, OPTIONS);
        if (!res.ok && !cancelled) { await sleep(RETRY_DELAY_MS); if (!cancelled) res = await searchCatalog(q, OPTIONS); }
        ok = ok || res.ok;
        found.push(...res.products);
      };
      const queries = queriesFor(item, itemSize ? ` size ${itemSize}` : "");
      await run(queries[0]);
      let products = pickSecondhand(item, found, kind, itemSize);
      // Shops write "Vintage" and the size as plain words in titles, so say it their way the second time.
      if (!products.some((p) => p.secondhand?.fits) && ok) {
        const short = item.searchQuery?.trim() || [item.color, item.category].filter((x) => x?.trim()).join(" ");
        if (short) await run(`vintage ${CATALOG_GENDER} ${short}${itemSize && kind ? ` ${itemSize}` : ""}`.slice(0, 300));
        products = pickSecondhand(item, found, kind, itemSize);
      }
      if (cancelled) return;
      if (ok) writeCache(key, products);
      setState((s) => ({ ...s, [item.id]: { status: "done", products } }));
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, enabled]);

  return state;
}
