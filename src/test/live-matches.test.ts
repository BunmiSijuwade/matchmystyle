import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DetectedItem } from "@/contexts/AnalysisContext";

const search = vi.fn();
vi.mock("@/lib/shopCatalog", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/shopCatalog")>();
  return { ...real, searchCatalog: (q: string, o: unknown) => search(q, o), readCache: () => null, writeCache: vi.fn(), readProfileSize: () => null };
});

import { luxuryQueryFor, queriesFor, useLiveMatches } from "@/hooks/useLiveMatches";

const item = (id: string, over: Partial<DetectedItem> = {}): DetectedItem => ({
  id, category: "Coat", description: "oversized double-faced camel wool wrap coat with shawl lapel", color: "camel", style: "wrap",
  estimatedPrice: "", searchQuery: "camel wrap coat", ...over,
});
const product = (key: string, dollars: number) => ({
  key, title: key, imageUrl: `https://img/${key}`, price: { amount: dollars * 100, currency: "USD" }, merchantName: null, productUrl: `https://shop/${key}`,
});

describe("queriesFor", () => {
  it("goes from most specific to simplest, without duplicates", () => {
    const q = queriesFor(item("a"), " size M");
    expect(q).toHaveLength(3);
    expect(q[0]).toContain("shawl lapel size M");
    expect(q[1]).toContain("camel wrap coat size M");
    expect(q[2]).toMatch(/camel Coat$/);
    expect(queriesFor(item("b", { searchQuery: "", color: "", category: "" }), "")).toHaveLength(1);
  });
});

describe("color in the first search", () => {
  it("adds the main color when the description leaves it out", () => {
    expect(queriesFor(item("b", { description: "Oversized blazer", color: "Camel / Beige" }), "")[0]).toBe("women's camel Oversized blazer");
    expect(queriesFor(item("a"), "")[0].match(/camel/g)).toHaveLength(1);
  });
});

describe("clothing size only on clothing", () => {
  it("leaves the size off jewelry, bags and shoes", () => {
    for (const [category, description] of [["Jewelry", "gold hoop earrings"], ["Accessories", "black leather tote bag"], ["Shoes", "square-toe loafers"], ["Accessory", "silver cuff"]]) {
      const q = queriesFor(item("j", { category, description, searchQuery: description }), " size XL");
      expect(q.every((x) => !x.includes("size XL"))).toBe(true);
    }
  });

  it("keeps the size on clothing", () => {
    expect(queriesFor(item("c"), " size XL")[0]).toContain("size XL");
    expect(queriesFor(item("k", { category: "Top", description: "ribbed black tank", searchQuery: "black tank" }), " size XL")[0]).toContain("size XL");
  });
});

describe("useLiveMatches", () => {
  beforeEach(() => { search.mockReset(); });

  it("falls back to a simpler search when the first comes back empty", async () => {
    search.mockImplementation(async (q: string) => (q.includes("shawl lapel") ? { ok: true, products: [] } : { ok: true, products: [product("coat1", 60)] }));
    const { result } = renderHook(() => useLiveMatches([item("a")]));
    await waitFor(() => expect(result.current.state.a?.status).toBe("done"));
    expect(result.current.state.a.matches.budget[0].key).toBe("coat1");
    // Long phrase (empty), shorter phrase, Mid prices, Splurge prices, then one last try for the empty Mid tier. Never more than 5.
    expect(search).toHaveBeenCalledTimes(5);
  });

  it("searches each price range on its own, 30 results at a time", async () => {
    search.mockImplementation(async (_q: string, o: { priceMin?: number }) => ({
      ok: true,
      products: [o.priceMin === 7500 ? product("mid", 150) : o.priceMin === 25001 ? product("lux", 900) : product("cheap", 40)],
    }));
    const { result } = renderHook(() => useLiveMatches([item("a")]));
    await waitFor(() => expect(result.current.state.a?.status).toBe("done"));
    const m = result.current.state.a.matches;
    expect([m.budget[0]?.key, m.midRange[0]?.key, m.luxury[0]?.key]).toEqual(["cheap", "mid", "lux"]);
    expect(search.mock.calls.map(([, o]) => o)).toEqual([{ limit: 30 }, { limit: 30, priceMin: 7500, priceMax: 25000 }, { limit: 30, priceMin: 25001, priceMax: 150000 }]);
  });

  it("still fills tiers if the search function ignores the price ranges", async () => {
    search.mockImplementation(async (q: string) => ({ ok: true, products: [q.includes("designer") ? product("lux", 900) : product("cheap", 40)] }));
    const { result } = renderHook(() => useLiveMatches([item("a")]));
    await waitFor(() => expect(result.current.state.a?.status).toBe("done"));
    expect(result.current.state.a.matches.luxury[0]?.key).toBe("lux");
    expect(search.mock.calls.length).toBeLessThanOrEqual(5);
  });

  it("skips anything over the price ceiling and drops the ranking facts from what it returns", async () => {
    search.mockResolvedValue({ ok: true, products: [product("silly", 9900), { ...product("ok", 400), match: { text: "camel coat" } }] });
    const { result } = renderHook(() => useLiveMatches([item("a")]));
    await waitFor(() => expect(result.current.state.a?.status).toBe("done"));
    expect(result.current.state.a.matches.luxury.map((p) => p.key)).toEqual(["ok"]);
    expect(result.current.state.a.matches.luxury[0]).not.toHaveProperty("match");
  });

  it("marks pieces past the search limit as done instead of loading forever", async () => {
    search.mockResolvedValue({ ok: true, products: [product("x", 40)] });
    // 6 from the photo plus up to 3 Complete the look pieces are searched; a 10th is not.
    const items = Array.from({ length: 10 }, (_, i) => item(`p${i}`, { description: `piece ${i}` }));
    const { result } = renderHook(() => useLiveMatches(items));
    await waitFor(() => expect(result.current.state.p8?.status).toBe("done"), { timeout: 4000 });
    expect(result.current.state.p8.matches.budget.length).toBeGreaterThan(0);
    expect(result.current.state.p9.status).toBe("done");
    expect(result.current.state.p9.matches.budget).toHaveLength(0);
  });
});

describe("luxuryQueryFor", () => {
  it("asks for designer pieces by color and category, keeping the size for clothing only", () => {
    expect(luxuryQueryFor(item("a"), " size M")).toBe("women's designer camel Coat size M");
    expect(luxuryQueryFor(item("b", { category: "Bag", color: "leopard", description: "puffy leopard clutch" }), " size M")).toBe("women's designer leopard Bag");
  });
});
