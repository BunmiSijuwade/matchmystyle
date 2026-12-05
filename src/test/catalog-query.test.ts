import { describe, expect, it } from "vitest";
import { brandVariety, genderedQuery } from "@/lib/catalogQuery";

describe("genderedQuery", () => {
  it("adds women's when no gender is named", () => {
    expect(genderedQuery("cobalt blue opaque tights")).toBe("women's cobalt blue opaque tights");
  });
  it("keeps a men's request as men's", () => {
    expect(genderedQuery("men's brown velvet blazer")).toBe("men's brown velvet blazer");
    expect(genderedQuery("oversized mens blazer")).toBe("oversized mens blazer");
  });
  it("does not double up women's or unisex", () => {
    expect(genderedQuery("women's leopard midi skirt")).toBe("women's leopard midi skirt");
    expect(genderedQuery("unisex chore jacket")).toBe("unisex chore jacket");
  });
});

describe("brandVariety", () => {
  const p = (id: string, m: string | null) => ({ id, merchantName: m });
  it("shows one product per brand before repeats", () => {
    const list = [p("a1", "DaisySilk"), p("a2", "DaisySilk"), p("a3", "daisysilk"), p("b1", "Emprada"), p("c1", "Fashion Nova")];
    expect(brandVariety(list, (x) => x.merchantName).map((x) => x.id)).toEqual(["a1", "b1", "c1", "a2", "a3"]);
  });
  it("keeps products with no brand in place", () => {
    const list = [p("x", null), p("y", null), p("a1", "A")];
    expect(brandVariety(list, (x) => x.merchantName).map((x) => x.id)).toEqual(["x", "y", "a1"]);
  });
});
