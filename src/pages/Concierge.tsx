import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import { AESTHETICS, type AestheticInfo } from "@/data/aesthetics";
import { dropColor, dropSize, hasColor } from "@/lib/loosenSearch";
import { readProfileSize, searchCatalog, readCache, writeCache, majorAmount, type CatalogProduct as ShopProduct } from "@/lib/shopCatalog";
import ConciergeStart, { CHOICES, ConciergeHeadV2, FOLLOW_UPS, PhotoSoon, type ChoiceId } from "@/components/concierge/ConciergeStart";
import ConciergeComposer from "@/components/concierge/ConciergeComposer";
import { isRedesign } from "@/lib/redesign";
import { TopNav } from "@/components/v2/SiteNav";
import EditorialProductCard, { type CatalogProduct } from "@/components/concierge/EditorialProductCard";
import { LookSidebar, LookBar, type LookSlot } from "@/components/concierge/LookBoard";
import { supabase } from "@/integrations/supabase/client";
import { buildAestheticPlan } from "@/lib/aestheticPlan";
import { brandVariety, genderedQuery } from "@/lib/catalogQuery";

interface SearchMeta { tool: string; durationMs: number; count?: number }
type Status = "idle" | "loading" | "done" | "error";
interface PlanPiece { label: string; query: string; fallback?: string }
interface Plan { note: string; aesthetic: string | null; pieces: PlanPiece[]; maxPrice?: number; budget?: number; intent?: "tweak" | "restyle" | "new"; ask?: string; options?: string[] }
interface RailGroup { label: string; products: CatalogProduct[] }

const toCard = (p: ShopProduct): CatalogProduct => ({
  productId: p.key, variantIds: [], title: p.title, imageUrl: p.imageUrl, imageAlt: null,
  price: p.price, merchantName: p.merchantName, productUrl: p.productUrl, available: null,
});

const Bubble = ({ from, children }: { from: "me" | "you"; children: React.ReactNode }) => (
  <div className={`flex ${from === "you" ? "justify-end" : "justify-start"}`}>
    <p className={`max-w-[85%] px-5 py-3 text-base leading-6 mono-card ${from === "you" ? "mono-ink-bg" : "mono-panel"}`}>{children}</p>
  </div>
);

// Redesign: your words as a green block on the right; the concierge as a stylist's note in the serif.
const BubbleV2 = ({ from, children }: { from: "me" | "you"; children: React.ReactNode }) =>
  from === "you" ? (
    <div className="flex justify-end">
      <p className="mono-ink-bg max-w-[85%] px-4 py-3 text-[15px] leading-6">{children}</p>
    </div>
  ) : (
    <div className="grid max-w-[640px] grid-cols-[36px_minmax(0,1fr)] items-start gap-3">
      <span aria-hidden="true" className="mono-ink-bg flex h-9 w-9 items-center justify-center rounded-full text-[17px] italic" style={{ fontFamily: "Newsreader, Georgia, serif" }}>C</span>
      <p className="m-0 pt-1 text-[18px] leading-[1.45] sm:text-[20px]" style={{ fontFamily: "Newsreader, Georgia, serif" }}>
        <span className="sr-only">Concierge: </span>
        {children}
      </p>
    </div>
  );

const shortLabel = (label: string) => label.replace(/^the\s+/, "");
const refinementsFor = (plan: Plan) => [
  ...plan.pieces.map((pc) => `different ${shortLabel(pc.label)}`),
  "under $100", "more color", "dressier", "more relaxed", "a whole new look",
];
const FOLLOW_UP_Q = "how's that? i can tweak it.";
interface Turn { from: "me" | "you"; text: string }
type RawMap = Record<string, ShopProduct[]>;
interface CachedRail { plan: Plan; raw: RawMap; changed: string[]; look?: Record<string, CatalogProduct | null> }
type Look = Record<string, CatalogProduct | null>;
const SESSION_KEY = "mms_concierge_session";
interface Session { turns: Turn[]; plan: Plan | null; raw: RawMap; groups: RailGroup[]; history: string[]; chips: string[] | null; asked: string | null; look: Look | null }
const readSession = (): Session | null => {
  try { const r = localStorage.getItem(SESSION_KEY); return r ? (JSON.parse(r) as Session) : null; } catch { return null; }
};

/** Per-piece price caps. Whole-look budget: hero (first piece) 40%, the rest split 60%. Otherwise maxPrice. */
function pieceCaps(plan: Plan): Record<string, number | undefined> {
  const out: Record<string, number | undefined> = {};
  const n = plan.pieces.length;
  plan.pieces.forEach((pc, i) => {
    if (plan.budget) out[pc.label] = Math.floor(n === 1 ? plan.budget : i === 0 ? plan.budget * 0.4 : (plan.budget * 0.6) / (n - 1));
    else out[pc.label] = plan.maxPrice;
  });
  return out;
}

const cardPrice = (p: CatalogProduct | null | undefined) => (p?.price ? majorAmount(p.price) : 0);

/** Keep each slot's product if it's still in that piece's group, otherwise take the group's first (already within cap).
 *  With a budget, then try upgrading the hero to its highest-ranked product that keeps the total within budget. */
function reconcileLook(plan: Plan, groups: RailGroup[], prev: Look | null, raw: RawMap): { look: Look; groups: RailGroup[] } {
  const out: Look = {};
  for (const pc of plan.pieces) {
    const g = groups.find((x) => x.label === pc.label);
    if (!g) { out[pc.label] = null; continue; }
    const keep = prev?.[pc.label] && g.products.find((p) => p.productId === prev[pc.label]!.productId);
    out[pc.label] = keep ?? g.products[0];
  }
  const hero = plan.pieces[0];
  if (!plan.budget || !hero) return { look: out, groups };
  const others = plan.pieces.slice(1).reduce((sum, pc) => sum + cardPrice(out[pc.label]), 0);
  const room = plan.budget - others;
  const current = out[hero.label];
  const used = new Set(plan.pieces.slice(1).map((pc) => out[pc.label]?.productUrl).filter(Boolean));
  for (const prod of raw[hero.query] ?? []) {
    if (current && prod.key === current.productId) break; // nothing ranked above the current pick fits
    if (used.has(prod.productUrl) || !prod.price || majorAmount(prod.price) > room) continue;
    const card = toCard(prod);
    out[hero.label] = card;
    const nextGroups = groups.map((g) => g.label !== hero.label || g.products.some((p) => p.productId === card.productId)
      ? g : { ...g, products: [card, ...g.products].slice(0, 3) });
    if (!groups.some((g) => g.label === hero.label)) nextGroups.unshift({ label: hero.label, products: [card] });
    return { look: out, groups: nextGroups };
  }
  return { look: out, groups };
}

const RETRY_PAUSE_MS = 400;
const RETRY_STAGGER_MS = 150;
const SEARCH_DOWN = "Search is down for a moment. Try again in a minute.";
const sizeSuffix = (size: string | null) => (size ? ` size ${size}` : "");

/** Build the rail from raw search results: maxPrice filter, dedupe, 3 per piece, one per brand before repeats. */
function buildGroups(plan: Plan, raw: RawMap): RailGroup[] {
  const seen = new Set<string>();
  const out: RailGroup[] = [];
  const caps = pieceCaps(plan);
  for (const pc of plan.pieces) {
    const cap = caps[pc.label];
    const picked: CatalogProduct[] = [];
    for (const prod of brandVariety(raw[pc.query] ?? [], (p) => p.merchantName)) {
      if (picked.length >= 3) break;
      if (cap && (!prod.price || majorAmount(prod.price) > cap)) continue;
      if (seen.has(prod.productUrl) || seen.has(prod.imageUrl)) continue;
      seen.add(prod.productUrl); seen.add(prod.imageUrl);
      picked.push(toCard(prod));
    }
    if (picked.length) out.push({ label: pc.label, products: picked });
  }
  return out;
}

const Concierge = () => {
  const [redesign] = useState(() => isRedesign());
  // ?choice=, ?q= or ?aesthetic= links mean a fresh start: ignore and clear the saved session.
  const [initial] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.has("choice") || p.has("q") || p.has("aesthetic")) {
      try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
      return null;
    }
    return readSession();
  });
  const [query, setQuery] = useState("");
  const [choice, setChoice] = useState<ChoiceId | null>(() => {
    // ?choice= link from the homepage hero picks a starting choice.
    const c = new URLSearchParams(window.location.search).get("choice");
    return c === "occasion" || c === "piece" || c === "inspire" ? c : null;
  });
  const [turns, setTurns] = useState<Turn[]>(initial?.turns ?? []);
  const [pending, setPending] = useState<string | null>(null);
  const [lastSearch, setLastSearch] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(initial?.groups?.length ? "done" : "idle");
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<SearchMeta | null>(null);
  const [plan, setPlan] = useState<Plan | null>(initial?.plan ?? null);
  const [raw, setRaw] = useState<RawMap>(initial?.raw ?? {});
  const [groups, setGroups] = useState<RailGroup[]>(initial?.groups ?? []);
  const [history, setHistory] = useState<string[]>(initial?.history ?? []); // [request, ...refinements]
  const [chips, setChips] = useState<string[] | null>(initial?.chips ?? null);
  const [asked, setAsked] = useState<string | null>(initial?.asked ?? null);
  const [look, setLook] = useState<Look | null>(initial?.look ?? null);
  // Honest empty states: did every catalog call fail (search down) or did it just find nothing?
  const [searchDown, setSearchDown] = useState(false);
  const [loosenStep, setLoosenStep] = useState(0); // 0 none, 1 dropped color, 2 dropped size
  const retryRef = useRef<(() => void) | null>(null);
  const lookRef = useRef(look);
  lookRef.current = look;

  useEffect(() => {
    if (!plan && !turns.length) { try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } return; }
    if (status === "loading") return;
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ turns, plan, raw, groups, history, chips, asked, look } satisfies Session));
    } catch { /* storage full */ }
  }, [turns, plan, raw, groups, history, chips, asked, look, status]);

  const say = (...t: Turn[]) => setTurns((prev) => [...prev, ...t]);
  const cacheKeyFor = (h: string[], size: string | null) => `mms_concierge_plan:${h.join(" >> ").toLowerCase()}|${size ?? ""}`;

  const limitedRef = useRef<string | null>(null);
  const invokePlan = async (body: Record<string, unknown>): Promise<Plan | null> => {
    limitedRef.current = null;
    try {
      const { data, error: fnError } = await supabase.functions.invoke("concierge-plan", { body });
      if (import.meta.env.DEV) console.info("[concierge] plan", data, fnError);
      if (!fnError && data && Array.isArray(data.pieces) && data.pieces.length) return data as Plan;
      const ctx = (fnError as { context?: Response } | null)?.context;
      if (ctx?.status === 429) limitedRef.current = (await ctx.json().catch(() => null))?.message ?? "too many requests, try again later";
    } catch (e) { console.error("[concierge] plan failed", e); }
    return null;
  };

  /** Search pieces not already in `base`, retry empty pieces once with a simpler query, re-search any piece left
   *  empty by maxPrice, then drop pieces that still have nothing so the look never shows a blank slot. */
  const fillRaw = async (input: Plan, base: RawMap, size: string | null) => {
    let next = input;
    const map: RawMap = {};
    for (const pc of next.pieces) if (base[pc.query]) map[pc.query] = base[pc.query];
    const toSearch = next.pieces.filter((pc) => !map[pc.query]);
    let searches = toSearch.length;
    const first = toSearch.map((pc) => `${genderedQuery(pc.query)}${sizeSuffix(size)}`);
    const res = await Promise.all(first.map((q) => searchCatalog(q)));
    toSearch.forEach((pc, i) => { map[pc.query] = res[i].products; });
    // One retry per empty piece: aesthetic fallback query, or the AI query without the size suffix.
    // Staggered after a short pause, since Shopify can throttle a burst of parallel searches.
    const retry = toSearch.filter((pc) => !map[pc.query].length);
    let res2: Awaited<ReturnType<typeof searchCatalog>>[] = [];
    const second = retry.map((pc) => genderedQuery(pc.fallback ?? pc.query));
    if (retry.length) {
      searches += retry.length;
      await new Promise((r) => setTimeout(r, RETRY_PAUSE_MS));
      res2 = await Promise.all(second.map((q, i) => new Promise<number>((r) => setTimeout(() => r(0), i * RETRY_STAGGER_MS)).then(() => searchCatalog(q))));
      retry.forEach((pc, i) => { map[pc.query] = res2[i].products; });
    }
    if (import.meta.env.DEV) {
      toSearch.forEach((pc, i) => {
        const j = retry.indexOf(pc);
        console.info("[concierge] piece", { piece: pc.label, query: first[i], ok: res[i].ok, usable: res[i].products.length,
          ...(j >= 0 ? { retryQuery: second[j], retryOk: res2[j].ok, retryUsable: res2[j].products.length } : {}) });
      });
    }
    setSearchDown(toSearch.length > 0 && !res.some((r) => r.ok) && !res2.some((r) => r.ok));
    const changed = new Set(toSearch.map((pc) => pc.label));
    const missing = next.pieces.filter((pc) => !(map[pc.query] ?? []).length);
    if (missing.length) {
      next = { ...next, pieces: next.pieces.filter((pc) => !missing.includes(pc)) };
      say(...missing.map((pc) => ({ from: "me" as const, text: `couldn't find ${shortLabel(pc.label)} right now, here's the rest.` })));
    }
    const caps = pieceCaps(next);
    if (next.maxPrice || next.budget) {
      const empty = next.pieces.filter((pc) => caps[pc.label] && !(map[pc.query] ?? []).some((p) => p.price && majorAmount(p.price) <= caps[pc.label]!));
      searches += empty.length;
      const res3 = await Promise.all(empty.map((pc) => searchCatalog(`${genderedQuery(pc.query)} under $${caps[pc.label]}${sizeSuffix(size)}`)));
      empty.forEach((pc, i) => { map[pc.query] = [...res3[i].products, ...(map[pc.query] ?? [])]; changed.add(pc.label); });
    }
    if (import.meta.env.DEV) console.info("[concierge] searches", searches);
    return { map, changed: [...changed], searches, plan: next };
  };

  const showRail = (next: Plan, map: RawMap) => {
    const { look: nextLook, groups: built } = reconcileLook(next, buildGroups(next, map), lookRef.current, map);
    if (import.meta.env.DEV) console.info("[concierge] after dedupe", next.pieces.map((pc) => `${pc.label}: ${map[pc.query]?.length ?? 0} -> ${built.find((g) => g.label === pc.label)?.products.length ?? 0}`));
    if (import.meta.env.DEV) console.info("[concierge] rail", built.map((g) => `${g.label}: ${g.products.map((p) => p.price ? majorAmount(p.price) : "?").join(",")}`));
    setPlan(next); setRaw(map); setGroups(built); setProducts([]); setStatus("done");
    setLook(nextLook);
    return built;
  };

  /** After a rail: report dropped pieces or offer the usual tweaks. */
  const afterRail = (next: Plan, built: RailGroup[]) => {
    if (!built.length) { setChips(null); return; }
    const have = new Set(built.map((g) => g.label));
    const caps = pieceCaps(next);
    const dropped = next.maxPrice || next.budget ? next.pieces.filter((pc) => !have.has(pc.label)) : [];
    if (dropped.length) {
      say(...dropped.map((pc) => ({ from: "me" as const, text: `couldn't find ${pc.label} under $${caps[pc.label]}. want me to try something different?` })));
      const short = dropped[0].label.replace(/^the\s+/, "");
      setChips([`try a different ${short}`, "raise the budget", "skip it"]);
    } else {
      say({ from: "me", text: FOLLOW_UP_Q });
      setChips(refinementsFor(next));
    }
  };

  const runPlan = async (text: string, echo = true) => {
    if (echo) say({ from: "you", text });
    retryRef.current = () => runPlan(text, false); setLoosenStep(0); setSearchDown(false);
    setPlan(null); setGroups([]); setLook(null); lookRef.current = null; setProducts([]); setError(null); setStatus("loading");
    const size = readProfileSize();
    const h = [text];
    setHistory(h);
    const key = cacheKeyFor(h, size);
    const cached = readCache<CachedRail>(key);
    if (cached) {
      say({ from: "me", text: cached.plan.note }, { from: "me", text: `pulling a rail: ${cached.plan.pieces.map((p) => p.label).join(", ")}.` });
      afterRail(cached.plan, showRail(cached.plan, cached.raw));
      return;
    }
    setPending("give me a sec, styling it...");
    const next = await invokePlan({ request: text, size: size ?? undefined });
    setPending(null);
    if (!next && limitedRef.current) { say({ from: "me", text: limitedRef.current }); setError(limitedRef.current); setStatus("error"); return; }
    if (!next) { await runSearch(text); return; }
    say({ from: "me", text: next.note }, { from: "me", text: `pulling a rail: ${next.pieces.map((p) => p.label).join(", ")}.` });
    const { map, changed, plan: filled } = await fillRaw(next, {}, size);
    const built = showRail(filled, map);
    if (built.length) writeCache(key, { plan: filled, raw: map, changed });
    afterRail(filled, built);
  };

  const runRefine = async (instruction: string) => {
    if (!plan) return;
    say({ from: "you", text: instruction });
    const size = readProfileSize();
    const h = [...history, instruction];
    const key = cacheKeyFor(h, size);
    const current = plan;
    const finish = (next: Plan, map: RawMap, changed: string[]) => {
      setHistory(h);
      const built = showRail(next, map);
      const have = new Set(built.map((g) => g.label));
      const shown = changed.filter((l) => have.has(l));
      const label = shown.length ? shown.join(", ") : next.budget ? `everything within $${next.budget}` : next.maxPrice ? `everything under $${next.maxPrice}` : "nothing needed changing";
      say({ from: "me", text: next.note }, { from: "me", text: `updated the rail: ${label}.` });
      afterRail(next, built);
      return built;
    };
    const question = asked;
    setAsked(null); setChips(null);
    const cached = question ? null : readCache<CachedRail>(key);
    if (cached) { finish(cached.plan, cached.raw, cached.changed); return; }
    setStatus("loading"); setError(null);
    setPending("give me a sec...");
    const next = await invokePlan({
      request: history[0], size: size ?? undefined, previous: current,
      refine: question ? `you asked "${question}" and the shopper answered: ${instruction}` : instruction,
      answered: Boolean(question),
    });
    setPending(null);
    if (next?.ask && next.options?.length) {
      say({ from: "me", text: next.ask });
      setAsked(next.ask); setChips(next.options); setHistory(h); setStatus("done");
      return;
    }
    if (!next) {
      say({ from: "me", text: limitedRef.current ?? "hmm, i couldn't tweak that one. try saying it another way?" });
      if (limitedRef.current) { setError(limitedRef.current); setStatus("error"); return; }
      setChips(refinementsFor(current));
      setStatus("done");
      return;
    }
    if (next.intent === "new") {
      // a different occasion: clear the plan and look, keep the thread, plan fresh from this message
      setPlan(null); setRaw({}); setGroups([]); setLook(null); lookRef.current = null; setStatus("idle");
      await runPlan(instruction, false);
      return;
    }
    if (next.intent === "restyle") lookRef.current = null;
    const { map, changed, plan: filled } = await fillRaw(next, next.intent === "restyle" ? {} : raw, size);
    const built = finish(filled, map, changed);
    if (built.length && next.intent !== "restyle") writeCache(key, { plan: filled, raw: map, changed });
  };

  const runSearch = async (q: string, step = 0) => {
    setLastSearch(q);
    retryRef.current = () => runSearch(q, step); setLoosenStep(step); setSearchDown(false);
    setLook(null);
    setPlan(null);
    setGroups([]);
    setStatus("loading");
    setError(null);
    setProducts([]);
    const started = performance.now();
    const { data, error: fnError } = await supabase.functions.invoke("shopify-catalog", { body: { query: q } });
    if (import.meta.env.DEV) {
      console.info("[concierge] shopify-catalog", { ms: Math.round(performance.now() - started), meta: data?.meta, fnError });
    }
    if (fnError || !data || data.error || !Array.isArray(data.products)) {
      const ctx = (fnError as { context?: Response } | null)?.context;
      let body: { message?: string; error?: string } | null = null;
      try { body = await ctx?.json?.(); } catch { /* ignore */ }
      console.error("[concierge] search failed", { status: ctx?.status, reason: body?.error ?? data?.error ?? fnError?.message ?? "no products array" });
      // Usage limits keep their own personal message; anything else is an outage.
      setError(ctx?.status === 429 && body?.message ? body.message : SEARCH_DOWN);
      setSearchDown(ctx?.status !== 429);
      setMeta(data?.meta ?? null);
      setStatus("error");
      return;
    }
    setProducts(data.products);
    setMeta(data.meta ?? null);
    setStatus("done");
    say({ from: "me", text: data.products.length ? `here's a first rail: ${data.products.length} pieces.` : "nothing in your size yet for this piece. want me to loosen the search?" });
  };

  // ?q= link (e.g. from AI assistants): start a fresh plan from it on load, then drop it from the URL.
  const qStarted = useRef(false);
  useEffect(() => {
    if (qStarted.current) return;
    qStarted.current = true;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q")?.trim().slice(0, 300);
    const aestheticSlug = params.get("aesthetic");
    if (!params.has("q") && !params.has("choice") && !aestheticSlug) return;
    params.delete("q");
    params.delete("choice");
    params.delete("aesthetic");
    const rest = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : "") + window.location.hash);
    // ?aesthetic=<slug> (redesign Home cards): the same local, no-AI path as tapping an aesthetic chip.
    const a = aestheticSlug ? AESTHETICS.find((x) => x.slug === aestheticSlug) : undefined;
    if (a) { startAesthetic(a); return; }
    if (!q || q.length < 2) return;
    setQuery(q);
    send(q); // same path as typing and pressing send
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = (text: string) => {
    const q = text.trim();
    if (q.length < 2 || status === "loading") return;
    setQuery("");
    if (plan) runRefine(q); else runPlan(q);
  };

  /** Aesthetic chip: a local plan (no AI) run through the same rail path as runPlan. */
  const startAesthetic = async (a: AestheticInfo) => {
    if (status === "loading") return;
    say({ from: "you", text: a.name }, { from: "me", text: `love it. pulling a ${a.name} look.` });
    retryRef.current = () => startAesthetic(a); setLoosenStep(0); setSearchDown(false);
    setPlan(null); setGroups([]); setLook(null); lookRef.current = null; setProducts([]); setError(null); setStatus("loading");
    const size = readProfileSize();
    const h = [`a ${a.name} look`];
    setHistory(h);
    const key = cacheKeyFor(h, size);
    const cached = readCache<CachedRail>(key);
    if (cached) { afterRail(cached.plan, showRail(cached.plan, cached.raw)); return; }
    const next: Plan = buildAestheticPlan(a);
    const { map, changed, plan: filled } = await fillRaw(next, {}, size);
    const built = showRail(filled, map);
    if (built.length) writeCache(key, { plan: filled, raw: map, changed });
    afterRail(filled, built);
  };

  const [moreLoading, setMoreLoading] = useState<string | null>(null);

  /** Load up to 6 more verified products for one piece from 3 alternative queries. */
  const loadMore = async (label: string) => {
    const pc = plan?.pieces.find((x) => x.label === label);
    if (!plan || !pc || moreLoading) return;
    setMoreLoading(label);
    const size = readProfileSize();
    let alts: string[] = [];
    try {
      const { data, error: fnError } = await supabase.functions.invoke("concierge-plan", { body: { request: history[0] ?? pc.query, size: size ?? undefined, previous: plan, piece: pc } });
      const ctx = (fnError as { context?: Response } | null)?.context;
      if (ctx?.status === 429) {
        const msg = (await ctx.json().catch(() => null))?.message || "too many requests, try again later";
        say({ from: "me", text: msg }); setError(msg); setStatus("error"); setMoreLoading(null); return;
      }
      alts = Array.isArray(data?.alternatives) ? data.alternatives.slice(0, 3) : [];
    } catch (e) { console.error("[concierge] alternatives failed", e); }
    const cap = pieceCaps(plan)[label];
    const res = await Promise.all(alts.map((q) => searchCatalog(`${genderedQuery(q)}${sizeSuffix(size)}`)));
    const seen = new Set<string>();
    for (const g of groups) for (const p of g.products) { seen.add(p.productUrl); if (p.imageUrl) seen.add(p.imageUrl); }
    const fresh: CatalogProduct[] = [];
    const lists = res.map((r) => r.products);
    for (let i = 0; fresh.length < 6 && lists.some((l) => i < l.length); i++) {
      for (const l of lists) {
        const prod = l[i];
        if (!prod || fresh.length >= 6) continue;
        if (cap && (!prod.price || majorAmount(prod.price) > cap)) continue;
        if (seen.has(prod.productUrl) || seen.has(prod.imageUrl)) continue;
        seen.add(prod.productUrl); seen.add(prod.imageUrl);
        fresh.push(toCard(prod));
      }
    }
    if (import.meta.env.DEV) console.info("[concierge] more", label, alts, fresh.length);
    setMoreLoading(null);
    if (!fresh.length) {
      const short = shortLabel(label);
      say({ from: "me", text: `that's everything i could find for this piece. want me to try a different kind of ${short}?` });
      setAsked(null); setChips([`try a different ${short}`]);
      return;
    }
    setGroups((prev) => prev.map((g) => (g.label === label ? { ...g, products: [...g.products, ...fresh] } : g)));
  };

  const swapPiece = (label: string) => {
    const el = document.getElementById(`piece-${label.replace(/\s+/g, "-")}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    const g = groups.find((x) => x.label === label);
    const options = g ? g.products.filter((p) => p.productId !== look?.[label]?.productId).length : 0;
    if (!g || options === 0) loadMore(label);
  };

  const startOver = () => {
    setChoice(null); setTurns([]); setPending(null); setLastSearch(null); setStatus("idle");
    setProducts([]); setPlan(null); setRaw({}); setGroups([]); setHistory([]); setChips(null); setAsked(null); setLook(null);
  };

  const handleSubmit = (e: FormEvent) => { e.preventDefault(); send(query); };

  const chosen = CHOICES.find((c) => c.id === choice);
  const followUp = choice ? FOLLOW_UPS[choice] : null;
  const started = choice || turns.length > 0;

  const slots: LookSlot[] | null = plan && look && groups.length
    ? plan.pieces.map((pc) => ({ label: pc.label, product: look[pc.label] ?? null }))
    : null;
  const removeFromLook = (label: string) => setLook((prev) => ({ ...(prev ?? {}), [label]: null }));
  const Say = redesign ? BubbleV2 : Bubble;
  // Redesign "Your brief": what the concierge understood, read straight from its plan (display only).
  const briefSize = readProfileSize();
  const brief: [string, string][] = plan ? ([
    plan.aesthetic ? ["Aesthetic", plan.aesthetic] : null,
    plan.budget ? ["Budget", `$${plan.budget}`] : plan.maxPrice ? ["Under", `$${plan.maxPrice}`] : null,
    briefSize ? ["Size", briefSize] : null,
    plan.pieces.length ? ["Pieces", plan.pieces.map((pc) => shortLabel(pc.label)).join(", ")] : null,
  ].filter(Boolean) as [string, string][]) : [];
  const briefBar = <ConciergeComposer brief value={query} placeholder={plan ? "change anything, or start fresh" : undefined} loading={status === "loading"} onChange={setQuery} onSubmit={handleSubmit} />;

  return (
    <div className={`theme-concierge flex min-h-screen flex-col${redesign ? " theme-v2" : ""}`}>
      {redesign ? <TopNav active="concierge" /> : <Navbar />}

      <main className={`mx-auto w-full max-w-6xl flex-1 px-4 pb-10 sm:px-6 lg:flex lg:gap-10 ${redesign ? "pt-8 sm:pt-10" : "pt-[104px] sm:pt-[120px]"}`}>
        <div className="min-w-0 flex-1">
        {started && !redesign && <h1 className="sr-only">MatchMyStyle shopping concierge</h1>}
        {started && redesign && (
          <div className="mb-8">
            <ConciergeHeadV2 compact />
            {briefBar}
            {brief.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "#654C3A" }}>Your brief</span>
                {brief.map(([k, v]) => (
                  <span key={k} className="border bg-white px-3 py-2 text-[13px]" style={{ borderColor: "#4A2E1D" }}>
                    <span style={{ color: "#654C3A" }}>{k}:</span> <strong>{v}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        {!started && <ConciergeStart redesign={redesign} onChoose={setChoice} onAesthetic={startAesthetic} composer={redesign ? briefBar : <ConciergeComposer inline value={query} loading={status === "loading"} onChange={setQuery} onSubmit={handleSubmit} />} />}

        {started && (
          <section aria-label="conversation" className={redesign ? "space-y-5" : "mx-auto max-w-2xl space-y-3"}>
            {chosen && <Say from="you">{chosen.label}</Say>}
            {followUp && <Say from="me">{followUp.question}</Say>}
            {followUp && turns.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {followUp.examples.map((ex) => (
                  <button key={ex} type="button" onClick={() => send(ex)} className="mono-outline mono-pill mono-press min-h-[44px] px-4 py-2 text-left text-sm">
                    {ex}
                  </button>
                ))}
              </div>
            )}
            {turns.map((t, i) => <Say key={i} from={t.from}>{t.text}</Say>)}
            {pending && <Say from="me">{pending}</Say>}
            {!pending && status === "loading" && !plan && lastSearch && <Say from="me">pulling a rail...</Say>}
            {plan && chips && status === "done" && !pending && (
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  {chips.map((r) => (
                    <button key={r} type="button" onClick={() => send(r)} className="mono-outline mono-pill mono-press min-h-[44px] px-4 py-2 text-left text-sm">
                      {r}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => { setPlan(null); setHistory([]); setChips(null); setAsked(null); setLook(null); }} className="mono-soft min-h-[44px] text-sm underline underline-offset-4">
                  new request
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={startOver}
              className="mono-soft min-h-[44px] text-sm underline underline-offset-4"
            >
              start over
            </button>
          </section>
        )}

        <section aria-label="product results" aria-live="polite" className="mt-10">
          {status === "loading" && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="mono-card aspect-[3/4] w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          )}

          {status === "error" && (
            <div className="mono-outline mono-card p-8 text-center">
              <AlertCircle className="mono-accent-text mx-auto mb-3 h-7 w-7" />
              <p className="mb-4 text-sm">{error}</p>
              <button type="button" onClick={() => retryRef.current?.()} className="mono-ink-bg mono-pill min-h-[44px] px-6 text-sm font-medium">
                Retry
              </button>
            </div>
          )}

          {status === "done" && products.length === 0 && groups.length === 0 && (searchDown ? (
            <div className="mono-outline mono-card p-8 text-center">
              <AlertCircle className="mono-accent-text mx-auto mb-3 h-7 w-7" />
              <p className="mb-4 text-sm">{SEARCH_DOWN}</p>
              <button type="button" onClick={() => retryRef.current?.()} className="mono-ink-bg mono-pill min-h-[44px] px-6 text-sm font-medium">
                Retry
              </button>
            </div>
          ) : (
            <div className="mono-dashed mono-card p-10 text-center">
              <p className="mb-4 text-sm">Nothing in your size yet for this piece.</p>
              {(() => {
                const base = lastSearch ?? history[0];
                if (!base || loosenStep >= 2) return <p className="mono-soft text-sm">Try a specific piece, material or occasion.</p>;
                const size = readProfileSize();
                const noColor = dropColor(dropSize(base));
                const next = loosenStep === 0 && hasColor(base)
                  ? { label: "Loosen it: drop the color", run: () => runSearch(size ? `${noColor} size ${size}` : noColor, 1) }
                  : { label: "Loosen it: drop the size", run: () => runSearch(noColor, 2) };
                return (
                  <button type="button" onClick={next.run} className="mono-ink-bg mono-pill min-h-[44px] px-6 text-sm font-medium">
                    {next.label}
                  </button>
                );
              })()}
            </div>
          ))}

          {status === "done" && products.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 md:gap-y-16">
              {products.map((product, index) => (
                <EditorialProductCard key={product.productId} product={product} index={index} />
              ))}
            </div>
          )}

          {status === "done" && groups.length > 0 && products.length === 0 && (
            <>
              {plan?.aesthetic && (() => {
                const a = AESTHETICS.find((x) => x.name === plan.aesthetic);
                return a ? (
                  <button type="button" onClick={() => startAesthetic(a)} className="mono-soft mb-4 min-h-[44px] text-sm underline underline-offset-4">
                    closest aesthetic: {a.name}
                  </button>
                ) : null;
              })()}
            <div className="space-y-12">
              {groups.map((g) => (
                <div key={g.label} id={`piece-${g.label.replace(/\s+/g, "-")}`} className="scroll-mt-[96px]">
                  <p className="mono-soft mb-4 text-[11px] font-medium uppercase tracking-[1.5px]">{g.label}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6">
                    {g.products.map((product, index) => (
                      <EditorialProductCard
                        key={product.productId}
                        product={product}
                        index={index}
                        inLook={slots ? look?.[g.label]?.productId === product.productId : undefined}
                        onAdd={slots ? () => setLook((prev) => ({ ...(prev ?? {}), [g.label]: product })) : undefined}
                      />
                    ))}
                  </div>
                  {plan && (
                    <button type="button" onClick={() => loadMore(g.label)} disabled={Boolean(moreLoading)} className="mono-outline mono-pill mono-press mt-6 min-h-[44px] px-5 text-sm disabled:opacity-50">
                      {moreLoading === g.label ? "looking..." : `more ${shortLabel(g.label)}`}
                    </button>
                  )}
                </div>
              ))}
            </div>
            </>
          )}

          {import.meta.env.DEV && meta && (
            <p className="mono-soft mt-6 font-mono text-[11px]">
              dev: {meta.tool} · {meta.durationMs}ms{typeof meta.count === "number" ? ` · ${meta.count} items` : ""}
            </p>
          )}
        </section>
        </div>
        {slots && <LookSidebar slots={slots} budget={plan?.budget} caps={plan ? pieceCaps(plan) : {}} onRemove={removeFromLook} onSwap={swapPiece} aesthetic={plan?.aesthetic} request={history[0] ?? null} />}
      </main>

      <div className="sticky bottom-0 z-20">
        {slots && <LookBar slots={slots} budget={plan?.budget} caps={plan ? pieceCaps(plan) : {}} onRemove={removeFromLook} onSwap={swapPiece} aesthetic={plan?.aesthetic} request={history[0] ?? null} />}
        {/* Redesign: the brief bar sits at the top, so only the Your look bar stays at the bottom. */}
        {redesign ? null : started ? (
          <ConciergeComposer value={query} placeholder={plan ? "change anything, or start fresh" : undefined} loading={status === "loading"} onChange={setQuery} onSubmit={handleSubmit} />
        ) : (
          <div className="mono-bg px-4 pb-4 pt-3 sm:px-6"><PhotoSoon className="mx-auto max-w-6xl" /></div>
        )}
      </div>
    </div>
  );
};

export default Concierge;
