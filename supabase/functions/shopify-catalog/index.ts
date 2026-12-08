import { rateLimitResponse } from "../_shared/rateLimit.ts";
import { corsBase, withCors } from "../_shared/cors.ts";
const corsHeaders = corsBase;
import { z } from "npm:zod@3";

const ENDPOINT = "https://catalog.shopify.com/api/ucp/mcp";
// Public UCP agent profile (public by design). Can be overridden with a backend setting.
const PROFILE =
  Deno.env.get("UCP_AGENT_PROFILE_URL") ??
  "https://shopify.dev/ucp/agent-profiles/examples/2026-08-25/valid-with-capabilities.json";

const Body = z.object({
  query: z.string().trim().min(2).max(300),
  country: z.string().regex(/^[A-Z]{2}$/).optional(),
  // Optional, used by photo results. Prices are USD cents. `limit` also turns on the extra fields used for ranking.
  limit: z.number().int().min(1).max(50).optional(),
  priceMin: z.number().int().min(0).max(10_000_000).optional(),
  priceMax: z.number().int().min(0).max(10_000_000).optional(),
  // Only secondhand listings. Never falls back to a plain search, so a new product can't be shown as secondhand.
  condition: z.literal("secondhand").optional(),
});

// deno-lint-ignore no-explicit-any
const labels = (options: any, name: RegExp): string[] =>
  Array.isArray(options)
    // deno-lint-ignore no-explicit-any
    ? options.filter((o: any) => name.test(String(o?.name))).flatMap((o: any) => (Array.isArray(o.values) ? o.values.map((v: any) => v?.label) : [o.label]))
      .filter((x: unknown): x is string => typeof x === "string").slice(0, 30)
    : [];

/** Facts the photo results use to order products (never shown to the shopper). */
// deno-lint-ignore no-explicit-any
function matchInfo(p: any) {
  const v = Array.isArray(p?.variants) ? p.variants[0] : undefined;
  const plain = String(p?.description?.plain ?? "").replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  const rating = p?.rating ?? v?.rating;
  return {
    text: `${p?.media?.[0]?.alt_text ?? ""} ${plain}`.trim().slice(0, 600),
    sizes: labels(p?.options, /size/i),
    color: labels(v?.options, /colou?r/i).join(" "),
    rating: typeof rating?.value === "number" ? rating.value : null,
    ratingCount: typeof rating?.count === "number" ? rating.count : null,
  };
}

/** For secondhand searches: the listing's own condition, and the cheapest shipping the shop quotes in USD. */
// deno-lint-ignore no-explicit-any
function secondhandInfo(p: any) {
  const v = Array.isArray(p?.variants) ? p.variants[0] : undefined;
  // deno-lint-ignore no-explicit-any
  const quotes = (Array.isArray(v?.fulfillment?.methods) ? v.fulfillment.methods : []).flatMap((m: any) => (Array.isArray(m?.options) ? m.options : []))
    // deno-lint-ignore no-explicit-any
    .filter((o: any) => typeof o?.total?.amount === "number" && o.total.currency === "USD").sort((a: any, b: any) => a.total.amount - b.total.amount);
  return {
    condition: Array.isArray(v?.condition) ? v.condition.filter((x: unknown): x is string => typeof x === "string") : [],
    shipping: quotes.length ? { amount: quotes[0].total.amount / 100, overseas: /international|worldwide|overseas/i.test(String(quotes[0].title)) } : null,
  };
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// deno-lint-ignore no-explicit-any
function normalize(p: any) {
  const v = Array.isArray(p?.variants) ? p.variants[0] : undefined;
  const price = v?.price ?? p?.price_range?.min;
  return {
    productId: p?.id ?? null,
    variantIds: Array.isArray(p?.variants) ? p.variants.map((x: any) => x?.id).filter(Boolean) : [],
    title: p?.title ?? null,
    imageUrl: p?.media?.find((m: any) => m?.type === "image")?.url ?? v?.media?.[0]?.url ?? null,
    imageAlt: p?.media?.[0]?.alt_text ?? null,
    price: typeof price?.amount === "number" && price?.currency ? { amount: price.amount, currency: price.currency } : null,
    merchantName: v?.seller?.name ?? null,
    productUrl: v?.url ?? null,
    available: typeof v?.availability?.available === "boolean" ? v.availability.available : null,
  };
}

Deno.serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  // Counts per caller IP (or the original caller's IP for internal MCP calls, via callerIp).
  const limited = await rateLimitResponse("shopify-catalog", req, corsHeaders);
  if (limited) return limited;

  let raw: unknown;
  try { raw = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: "Please enter 2–300 characters." }, 400);
  const { query, country = "US", limit, priceMin, priceMax, condition } = parsed.data;
  const price = priceMin !== undefined || priceMax !== undefined
    ? { ...(priceMin !== undefined && { min: priceMin }), ...(priceMax !== undefined && { max: priceMax }) }
    : null;

  const tool = "search_catalog";
  const started = Date.now();
  try {
    const ask = (extras: boolean) => fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        jsonrpc: "2.0", id: 1, method: "tools/call",
        params: {
          name: tool,
          arguments: {
            meta: { "ucp-agent": { profile: PROFILE } },
            catalog: {
              query,
              context: { address_country: country, intent: query, ...(extras && price && { currency: "USD" }) },
              filters: { ships_to: { country }, available: true, ...(extras && price && { price }), ...(condition && { condition: [condition] }) },
              ...(extras && limit && { pagination: { limit } }),
            },
          },
        },
      }),
    });
    const read = async (r: Response) => { try { return JSON.parse(await r.text()); } catch { return null; } };
    let res = await ask(true);
    let body: any = await read(res);
    // If Shopify refuses the optional limit or price range, run the plain search once rather than show nothing.
    // Not for 429: asking again would only add to the throttling.
    if ((limit || price) && !condition && res.status !== 429 && !Array.isArray(body?.result?.structuredContent?.products)) {
      console.error(JSON.stringify({ tool, optionsRefused: true, status: res.status, reason: body?.error?.message ?? null }));
      res = await ask(false);
      body = await read(res);
    }
    const durationMs = Date.now() - started;
    console.log(JSON.stringify({ tool, query_len: query.length, country, status: res.status, durationMs }));

    if (!res.ok) return json({ error: `Shopify returned an error (${res.status}).`, meta: { tool, durationMs } }, 502);
    if (!body) return json({ error: "Shopify sent an unreadable response.", meta: { tool, durationMs } }, 502);
    if (body.error) return json({ error: `Shopify rejected the search: ${body.error.message ?? "unknown"}`, meta: { tool, durationMs } }, 502);
    if (body.result?.isError) return json({ error: "Shopify could not run this search.", meta: { tool, durationMs } }, 502);

    const products = body.result?.structuredContent?.products;
    if (!Array.isArray(products)) return json({ error: "Unexpected response from Shopify.", meta: { tool, durationMs } }, 502);
    const items = products.map((p) => (limit ? { ...normalize(p), match: { ...matchInfo(p), ...(condition && secondhandInfo(p)) } } : normalize(p))).filter((p) => p.productId && p.title);
    console.log(JSON.stringify({ tool, resultCount: items.length }));
    return json({ products: items, meta: { tool, durationMs, count: items.length } });
  } catch (e) {
    const durationMs = Date.now() - started;
    const timeout = e instanceof DOMException && e.name === "TimeoutError";
    console.error(JSON.stringify({ tool, durationMs, error: timeout ? "timeout" : String(e) }));
    return json({ error: timeout ? "Shopify took too long to respond." : "Couldn't reach Shopify.", meta: { tool, durationMs } }, 504);
  }
}));
