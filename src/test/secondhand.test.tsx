import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { CatalogProduct } from "@/lib/shopCatalog";
import { assembleMixed } from "@/lib/assembleLook";
import { chooseSwaps, pickSecondhand, readSize, rejectSecondhand, secondhandFits } from "@/lib/secondhand";

const search = vi.fn();
vi.mock("@/lib/shopCatalog", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/shopCatalog")>();
  return { ...real, searchCatalog: (q: string, o: unknown) => search(q, o), readCache: () => null, writeCache: vi.fn(), readProfileSize: () => null };
});
import { useSecondhand } from "@/hooks/useSecondhand";

const used = (title: string, dollars = 30, match: CatalogProduct["match"] = {}, over: Partial<CatalogProduct> = {}): CatalogProduct => ({
  key: title, title, imageUrl: `https://img/${title}`, price: { amount: dollars * 100, currency: "USD" }, merchantName: "Shop", productUrl: `https://shop/${title}`,
  match: { condition: ["secondhand"], sizes: [], shipping: { amount: 8, overseas: false }, ...match }, ...over,
});
const coat: DetectedItem = { id: "c", category: "Coat", description: "camel double-breasted wool coat", color: "Camel", style: "", estimatedPrice: "", searchQuery: "camel wool coat" };

describe("reading sizes the way shops write them", () => {
  it.each([
    ["Oasis Womens Double Breasted Coat UK 12 Medium Beige Wool", "M", true],
    ["Vintage Womens Oversized Leather Jacket UK 16 Large Black", "S", false],
    ["Reformation Black Leather Moto Jacket, Small", "S", true],
    ["Veronica Beard Camel Wool Cassie Coat Size M", "M", true],
    ["Vintage 1999 Patagonia Fleece Vest Women's M", "M", true],
    ["Vintage Womens Pleated Skirt Large W34", "2XL", false],
    ["Vintage Womens Blazer UK 20 2XL Black", "XL+", true],
    ["Vintage Floral Midi Dress size 12", "L", null],
    ["Light wash jeans size 0", "8", false],
    ["Vintage burgundy velvet skirt", "M", null],
    ["Levi's Women's Jacket", "S", null],
  ])("%s for a %s", (title, want, fits) => expect(secondhandFits(used(title), "clothes", want)).toBe(fits));
  it("reads shoe sizes, including EU ones", () => {
    expect(secondhandFits(used("Frye Paige Tall Leather Boots, Women's Sz. 8B"), "shoes", "8")).toBe(true);
    expect(secondhandFits(used("Black Leather Women Loafers Size 36"), "shoes", "9")).toBe(false);
    expect(secondhandFits(used("Brown Boots"), "shoes", "8")).toBeNull();
  });
  it("shows a plain number without calling it US", () => expect(readSize(used("Floral dress size 14"), "clothes")).toEqual({ value: null, label: "Tagged 14" }));
});

describe("what gets left out", () => {
  it.each([
    [used("Wool coat", 30, { condition: ["new"] }), "not marked secondhand"],
    [used("Wool coat", 30, { condition: undefined }), "not marked secondhand"],
    [used("Wool coat", 30, { sizes: ["S", "M", "L"] }), "several sizes, so not one of a kind"],
    [used("Chanel gold-tone necklace", 51), "luxury label we can't verify"],
    [used("Men's wool coat"), "not women's"],
    [used("Leopard clutch (peeling strap)"), "faulty, a copy or a bundle"],
    [used("Wool coat", 900), "over the price limit"],
  ])("%#", (p, why) => expect(rejectSecondhand(p)).toBe(why));
  it("keeps women's pieces", () => expect(rejectSecondhand(used("Women's wool coat, Small"))).toBeNull());
});

describe("picking and swapping", () => {
  it("drops wrong sizes and weak matches, puts right sizes first, and tags vintage only when the title says it", () => {
    const got = pickSecondhand(coat, [
      used("Camel wool coat no size given"), used("Camel double breasted wool coat UK 22"), used("Red floral scarf"),
      used("Vintage camel double breasted wool coat UK 12"), used("Camel wool coat Size M"),
    ], "clothes", "M");
    expect(got.map((p) => p.title)).toEqual(["Vintage camel double breasted wool coat UK 12", "Camel wool coat Size M", "Camel wool coat no size given"].filter((t) => got.some((g) => g.title === t)));
    expect(got[0].secondhand).toMatchObject({ fits: true, size: "M, about US 8", shipping: 8 });
    expect(got.map((p) => p.secondhand!.vintage)[got.findIndex((p) => p.title.startsWith("Vintage"))]).toBe(true);
    expect(got.every((p) => !("match" in p))).toBe(true);
  });
  const fresh = (dollars: number, score: number): CatalogProduct => ({ ...used("new", dollars), match: undefined, score });
  const sh = (key: string, dollars: number, score: number, fits = true, shipping: number | null = 8) => ({ ...used(key, dollars), match: undefined, score, secondhand: { vintage: false, size: "M", fits, shipping, overseas: false } });
  it("swaps at most two, the biggest improvements first", () => {
    const s = chooseSwaps([
      { id: "a", fresh: fresh(100, 8), secondhand: [sh("a1", 20, 8)] },
      { id: "b", fresh: fresh(100, 1), secondhand: [sh("b1", 20, 7)] },
      { id: "c", fresh: fresh(100, 6), secondhand: [sh("c1", 20, 9)] },
    ]);
    expect(Object.keys(s).sort()).toEqual(["b", "c"]);
  });
  it("never swaps in a piece that costs more with shipping, doesn't clearly fit, or is a worse match", () => {
    expect(chooseSwaps([{ id: "a", fresh: fresh(25, 5), secondhand: [sh("a", 20, 9)] }])).toEqual({});
    expect(chooseSwaps([{ id: "a", fresh: fresh(90, 5), secondhand: [sh("a", 20, 9, false)] }])).toEqual({});
    expect(chooseSwaps([{ id: "a", fresh: fresh(90, 5), secondhand: [sh("a", 20, 9, true, null)] }])).toEqual({});
    expect(chooseSwaps([{ id: "a", fresh: fresh(90, 11), secondhand: [sh("a", 20, 7)] }])).toEqual({});
  });
  it("waits for every search, leaves unticked pieces alone, and says when there was nothing to swap", () => {
    const live = { c: { status: "done" as const, matches: { budget: [], midRange: [fresh(100, 5)], luxury: [] } } };
    expect(assembleMixed([coat], live, { c: { status: "loading", products: [] } })).toMatchObject({ ready: false, swaps: 0 });
    const done = { c: { status: "done" as const, products: [sh("x", 20, 9)] } };
    expect(assembleMixed([coat], live, done)).toMatchObject({ ready: true, swaps: 1 });
    expect(assembleMixed([coat], live, done, ["c"]).swaps).toBe(0);
  });
});

describe("useSecondhand", () => {
  beforeEach(() => search.mockReset());
  it("asks only for secondhand, and searches again only when nothing fits", async () => {
    search.mockResolvedValue({ ok: true, products: [used("Camel double breasted wool coat Size M")] });
    const one = [coat];
    const { result } = renderHook(() => useSecondhand(one, "M", undefined, true));
    await waitFor(() => expect(result.current.c?.status).toBe("done"));
    expect(search).toHaveBeenCalledTimes(1);
    expect(search.mock.calls[0][1]).toEqual({ limit: 50, priceMax: 50000, condition: "secondhand" });
    expect(result.current.c.products).toHaveLength(1);
  });
  it("tries once more with the shops' own words, then settles for nothing", async () => {
    search.mockResolvedValue({ ok: true, products: [] });
    const one = [coat];
    const { result } = renderHook(() => useSecondhand(one, "M", undefined, true));
    await waitFor(() => expect(result.current.c?.status).toBe("done"));
    expect(search.mock.calls.map((c) => c[0])).toEqual(["women's camel double-breasted wool coat size M", "vintage women's camel wool coat M"]);
  });
  it("does nothing when it's off", () => {
    const one = [coat];
    renderHook(() => useSecondhand(one, "M", undefined, false));
    expect(search).not.toHaveBeenCalled();
  });
});
