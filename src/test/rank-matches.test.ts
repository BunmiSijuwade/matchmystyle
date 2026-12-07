import { describe, expect, it } from "vitest";
import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { CatalogProduct } from "@/lib/shopCatalog";
import { hasSize, kindOf, rankMatches, scoreMatch } from "@/lib/rankMatches";

const item = (over: Partial<DetectedItem> = {}): DetectedItem => ({
  id: "1", category: "Sweater", description: "Ruffle knit sweater", color: "Cream", style: "", estimatedPrice: "", searchQuery: "cream ruffle sweater", ...over,
});
const product = (title: string, over: Partial<CatalogProduct> = {}): CatalogProduct => ({
  key: title, title, imageUrl: `https://img/${title}`, price: { amount: 5000, currency: "USD" }, merchantName: title, productUrl: "https://shop.example/x", ...over,
});
const order = (it: DetectedItem, titles: string[], size: string | null = null) => rankMatches(it, titles.map((t) => product(t)), size, 9).map((p) => p.title);

describe("rankMatches", () => {
  it("puts the right color and details first, whatever order the store results came in", () => {
    expect(order(item(), ["Fuzzy Sweater - Plum/Multi", "Cream Crew Sweater", "Cream Ruffle Knit Sweater"])[0]).toBe("Cream Ruffle Knit Sweater");
    expect(order(item(), ["Ruffle Knit Sweater - Sage", "Ruffle Knit Sweater - Ivory"])[0]).toBe("Ruffle Knit Sweater - Ivory");
  });
  it("marks down an unasked-for pattern, length or garment", () => {
    expect(order(item(), ["Cream Striped Ruffle Knit Sweater", "Cream Ruffle Knit Sweater"])[0]).toBe("Cream Ruffle Knit Sweater");
    expect(order(item(), ["Cream Ruffle Knit Sweater Dress", "Cream Ruffle Sweater"])[0]).toBe("Cream Ruffle Sweater");
    const skirt = item({ category: "Skirt", description: "Leopard print satin midi skirt", color: "Brown / Black" });
    expect(order(skirt, ["Leopard Satin Mini Skirt", "Black Pleated Midi Skirt", "Leopard Satin Midi Skirt"])[0]).toBe("Leopard Satin Midi Skirt");
  });
  it("never shows a different kind of item", () => {
    expect(scoreMatch(item(), product("Cream Leather Handbag"), null)).toBeNull();
    expect(order(item(), ["Cream Leather Handbag"])).toEqual([]);
  });
  it("shows one item per store first, counting a store's country sites as one", () => {
    const list = [product("Cream Ruffle Knit Sweater", { merchantName: "JW PEI" }), product("Cream Ruffle Knit Sweater 2", { merchantName: "JW PEI UK" }), product("Cream Sweater", { merchantName: "Other" })];
    expect(rankMatches(item(), list, null, 2).map((p) => p.merchantName)).toEqual(["JW PEI", "Other"]);
    expect(rankMatches(item(), list.slice(0, 2), null, 2)).toHaveLength(2);
  });
  it("prefers items that come in the shopper's size", () => {
    const a = product("Cream Ruffle Knit Sweater A", { match: { sizes: ["XS"] } });
    const b = product("Cream Ruffle Knit Sweater B", { match: { sizes: ["Small (S)", "Medium (M)"] } });
    expect(rankMatches(item(), [a, b], "M", 1)[0]).toBe(b);
  });
  it("works on titles alone and survives a bad color field", () => {
    expect(order(item({ color: "" , searchQuery: "" }), ["Knit Sweater", "Ruffle Knit Sweater"])[0]).toBe("Ruffle Knit Sweater");
  });
});

describe("kindOf and hasSize", () => {
  it("reads the item itself, not its details", () => {
    expect(kindOf({ category: "Accessories", description: "Croc embossed top handle bag" })).toBe("bag");
    expect(kindOf({ category: "Outerwear", description: "Belted trench coat with wide cuffs" })).toBe("coat");
    expect(kindOf({ category: "Dress", description: "Floor length slip" })).toBe("dress");
  });
  it("only says no when the store uses comparable sizes", () => {
    expect(hasSize(["Medium (M)"], "M")).toBe(true);
    expect(hasSize(["XS", "S"], "L")).toBe(false);
    expect(hasSize(["0", "2", "4"], "L")).toBeNull();
    expect(hasSize([], "M")).toBeNull();
  });
});
