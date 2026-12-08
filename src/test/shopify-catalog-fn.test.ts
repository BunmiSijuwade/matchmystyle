import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

// Runs the real function source with its Deno imports swapped out, so the request sent to Shopify is what's checked.
function load(fetchMock: typeof fetch) {
  const src = readFileSync("supabase/functions/shopify-catalog/index.ts", "utf8").replace(/^import .*$/gm, "");
  const js = ts.transpile(src, { target: ts.ScriptTarget.ES2022 });
  let handler: (r: Request) => Promise<Response> = async () => new Response();
  const Deno = { env: { get: () => undefined }, serve: (h: typeof handler) => { handler = h; } };
  // jsdom has no AbortSignal.timeout; the server runtime does.
  const AbortSignal = { timeout: () => undefined };
  new Function("Deno", "z", "fetch", "rateLimitResponse", "corsBase", "withCors", "AbortSignal", js)(Deno, z, fetchMock, async () => null, {}, (h: unknown) => h, AbortSignal);
  return (body: unknown) => handler(new Request("https://x.test", { method: "POST", body: JSON.stringify(body) }));
}
const shopProduct = {
  id: "p1", title: "Skirt", description: { plain: "<p>Satin</p>" }, rating: { value: 4.5, count: 10 }, media: [{ type: "image", url: "https://i" }],
  options: [{ name: "Size", values: [{ label: "M" }] }], variants: [{ id: "v", url: "https://s", price: { amount: 9000, currency: "USD" }, seller: { name: "S" }, options: [{ name: "Color", label: "Tan" }] }],
};
const good = () => new Response(JSON.stringify({ result: { structuredContent: { products: [shopProduct] } } }));
const sent = (f: ReturnType<typeof vi.fn>, i = 0) => JSON.parse(f.mock.calls[i][1].body).params.arguments.catalog;

describe("shopify-catalog function", () => {
  it("sends the plain search when no options are given, as Concierge does", async () => {
    const f = vi.fn(async () => good());
    const out = await (await load(f as never)({ query: "leopard skirt" })).json();
    expect(sent(f)).toEqual({ query: "leopard skirt", context: { address_country: "US", intent: "leopard skirt" }, filters: { ships_to: { country: "US" }, available: true } });
    expect(out.products[0]).not.toHaveProperty("match");
  });
  it("passes the limit and price range, and returns the ranking facts", async () => {
    const f = vi.fn(async () => good());
    const out = await (await load(f as never)({ query: "leopard skirt", limit: 30, priceMin: 7500, priceMax: 25000 })).json();
    expect(sent(f)).toMatchObject({ pagination: { limit: 30 }, context: { currency: "USD" }, filters: { price: { min: 7500, max: 25000 } } });
    expect(out.products[0].match).toEqual({ text: "Satin", sizes: ["M"], color: "Tan", rating: 4.5, ratingCount: 10 });
  });
  it("falls back to the plain search once if Shopify refuses the options, but not when throttled", async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ error: { message: "bad filter" } }))).mockResolvedValueOnce(good());
    const res = await load(f as never)({ query: "leopard skirt", limit: 30 });
    expect((await res.json()).products).toHaveLength(1);
    expect(sent(f, 1)).not.toHaveProperty("pagination");
    const busy = vi.fn(async () => new Response("", { status: 429 }));
    expect((await load(busy as never)({ query: "leopard skirt", limit: 30 })).status).toBe(502);
    expect(busy).toHaveBeenCalledTimes(1);
  });
  it("asks for secondhand only, returns condition and shipping, and never falls back to new products", async () => {
    const used = { ...shopProduct, variants: [{ ...shopProduct.variants[0], condition: ["secondhand"], fulfillment: { methods: [{ options: [{ title: "Express", total: { amount: 3000, currency: "USD" } }, { title: "International Shipping", total: { amount: 1400, currency: "USD" } }] }] } }] };
    const f = vi.fn(async () => new Response(JSON.stringify({ result: { structuredContent: { products: [used] } } })));
    const out = await (await load(f as never)({ query: "wool coat", limit: 50, condition: "secondhand" })).json();
    expect(sent(f).filters.condition).toEqual(["secondhand"]);
    expect(out.products[0].match).toMatchObject({ condition: ["secondhand"], shipping: { amount: 14, overseas: true } });
    const refused = vi.fn(async () => new Response(JSON.stringify({ error: { message: "bad filter" } })));
    expect((await load(refused as never)({ query: "wool coat", limit: 50, condition: "secondhand" })).status).toBe(502);
    expect(refused).toHaveBeenCalledTimes(1);
  });
  it("refuses out-of-range options", async () => {
    const f = vi.fn();
    expect((await load(f as never)({ query: "leopard skirt", limit: 500 })).status).toBe(400);
    expect(f).not.toHaveBeenCalled();
  });
});
