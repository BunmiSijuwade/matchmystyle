// Redesigned "Your look" (shown only with the redesign switch on, see src/lib/redesign.ts). Layout follows the
// Nov 17, 2026 mockup, simplified after a real run looked too busy: look tabs, a clean grid board, a "pick your
// price" panel that opens only for the piece you pick, then a light piece list.
// Dec 17, 2026 (Make It Mine mockup 2b): your photo is pinned on the board itself with a price sticker, each piece
// has "I own it", Complete the look suggests pieces the photo didn't have, and the swap rows lead with your pick.
// Presentation only: every product comes from the same assembleLook / useLiveMatches / overrides state Results
// already owns (tabs and price picks call onUse / onTier / onRemove), so this screen can't show a product the
// catalog didn't return.
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ExternalLink, Loader2, Search, RotateCcw, Bookmark, ArrowRight, X } from "lucide-react";
import { TIER_NAMES, type LookPiece, type ShopTier } from "@/lib/assembleLook";
import type { DetectedItem, LookTier } from "@/contexts/AnalysisContext";
import { PRICE_TIERS, type LiveMatchState } from "@/hooks/useLiveMatches";
import type { SecondhandState } from "@/hooks/useSecondhand";
import { formatPrice, majorAmount, type CatalogProduct } from "@/lib/shopCatalog";
import { loadRedesignFont, V2 } from "@/lib/redesign";
import SaveAsk, { type SaveState } from "@/components/results/v2/SaveAsk";
import type { SavedTier } from "@/lib/savedLooks";
import { isExtraId, type Suggestion } from "@/hooks/useCompleteLook";

export type StudioPiece = LookPiece & { removed: boolean; swapped: boolean };
type View = "board" | "original";
type More = Record<string, { status: "loading" | "done" | "error"; products: CatalogProduct[] }>;

export interface LookStudioProps {
  items: DetectedItem[];
  tier: LookTier;
  onTier: (t: LookTier) => void;
  tabs: [LookTier, string][];
  tierTotal: (t: LookTier) => string | null;
  running: (t: LookTier) => string;
  pieces: StudioPiece[] | null;
  liveState: Record<string, LiveMatchState>;
  more: More;
  onMore: (item: DetectedItem, exclude: string[]) => void;
  /** `on` changes a look other than the one showing. */
  onUse: (itemId: string, product: CatalogProduct, on?: LookTier) => void;
  onRemove: (itemId: string) => void;
  onRestore: (itemId: string) => void;
  sizeNoteFor: (p: CatalogProduct, item: DetectedItem) => string | null;
  imageUrl: string | null;
  aestheticName: string | null;
  size: string | null;
  quickChips: string[];
  onHandoff: (ask: string) => void;
  askField: ReactNode;
  onShop: () => void;
  onCard: () => void;
  onBack: () => void;
  /** Make It Mine: started from a look, not a photo. The look's own pieces are the Mixed look, under its name. */
  fromLook?: { title: string } | null;
  reanalyzing: boolean;
  profileToggle: ReactNode;
  vintagePlatforms: { name: string; url: (q: string) => string }[];
  footer: ReactNode;
  /** Real secondhand pieces per item, and the "a little vintage, a little new" look made with them. */
  secondhand?: SecondhandState;
  hasMixed?: boolean;
  mixedPieces?: StudioPiece[];
  midPieces?: StudioPiece[];
  /** Save / soft sign-up ask. Left out, nothing is shown (e.g. in tests of other parts). */
  saveState?: SaveState;
  saveDismissed?: boolean;
  onSave?: (look: { name: string; tier: SavedTier }) => void;
  onDismissSave?: () => void;
  /** Complete the look: pieces the photo didn't have. Adding one makes it a regular piece in `pieces`. */
  suggestions?: Suggestion[];
  addedExtras?: string[];
  onAddExtra?: (item: DetectedItem, seed: CatalogProduct) => void;
  onRemoveExtra?: (id: string) => void;
}

// The board: pieces laid out in layers, slightly tilted, back to front (as % of the board).
const SPOTS = [
  { l: 3, t: 3, w: 50, h: 56, r: -4 },
  { l: 48, t: 5, w: 44, h: 46, r: 3 },
  { l: 33, t: 43, w: 42, h: 52, r: -2 },
  { l: 4, t: 61, w: 36, h: 36, r: 4 },
  { l: 68, t: 57, w: 29, h: 33, r: 7 },
  { l: 60, t: 30, w: 28, h: 28, r: -5 },
];
// With your photo pinned top left, the pieces fan out around it (and leave the bottom right to the sticker).
const SPOTS_WITH_PHOTO = [
  { l: 31, t: 3, w: 35, h: 44, r: -3 },
  { l: 67, t: 4, w: 30, h: 40, r: 4 },
  { l: 3, t: 45, w: 31, h: 42, r: 3 },
  { l: 35, t: 49, w: 29, h: 40, r: -4 },
  { l: 63, t: 44, w: 24, h: 32, r: 6 },
  { l: 18, t: 74, w: 19, h: 23, r: -6 },
  { l: 49, t: 78, w: 17, h: 20, r: 5 },
  { l: 84, t: 30, w: 14, h: 18, r: -5 },
];
const SHOP_TIERS: ShopTier[] = ["budget", "midRange", "luxury"];
const RANGE: Record<ShopTier, string> = {
  budget: `under $${PRICE_TIERS.budgetMax}`,
  midRange: `$${PRICE_TIERS.budgetMax}–${PRICE_TIERS.luxuryMin}`,
  luxury: `$${PRICE_TIERS.luxuryMin}+`,
};
const TAB_SUB: Record<ShopTier, string> = { budget: "Closest for less", midRange: "Better fabric, fair price", luxury: "Closest to the original" };
const display = { fontFamily: V2.display, fontWeight: 800 } as const;
const label = "text-[11px] font-bold uppercase tracking-[0.12em]";
const eyebrow = "text-[12px] font-semibold uppercase tracking-[0.16em]";
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function LookStudio(p: LookStudioProps) {
  useEffect(loadRedesignFont, []);
  const [view, setView] = useState<View>("board");
  const [selId, setSelId] = useState<string | null>(null);
  // "I own it": the piece leaves the board and the total (the same as removing it), but reads as from your closet.
  const [owned, setOwned] = useState<string[]>([]);
  const own = (id: string) => { setOwned((o) => (o.includes(id) ? o : [...o, id])); p.onRemove(id); setSelId(null); };
  const restore = (id: string) => { setOwned((o) => o.filter((x) => x !== id)); p.onRestore(id); };
  const ownerOf = { owned, own, restore };
  const vintage = p.tier === "vintage";
  const all = p.pieces ?? [];
  const shown = all.filter((x) => !x.removed);
  const bought = shown.filter((x) => x.product);
  const activeView: View = vintage ? "original" : view;
  // The price panel opens only once a piece is picked (on the board or with Change in the list).
  const sel = selId ? all.find((x) => x.item.id === selId) ?? null : null;
  const pick = (id: string, scroll = false) => {
    setSelId(id);
    if (scroll) setTimeout(() => document.getElementById("piece-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const [toast, setToast] = useState<{ text: string; undo: (() => void) | null } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [toast]);
  /** Swap from the options grid, with a short Undo that puts the previous product back. */
  const swapWithUndo = (piece: StudioPiece, product: CatalogProduct) => {
    const prev = piece.product;
    p.onUse(piece.item.id, product);
    const t = productTier(p, piece.item.id, product);
    setToast({
      text: `Swapped in ${product.secondhand ? "a secondhand " : t ? `a ${TIER_NAMES[t]} ` : "a new "}${piece.item.category.toLowerCase()}`,
      undo: prev ? () => p.onUse(piece.item.id, prev) : null,
    });
  };

  const matchesOf = (id: string) => p.liveState[id]?.matches;
  /** Which price range a piece's product comes from; null when it came from More options. */
  const tierOf = (x: StudioPiece): ShopTier | null => {
    if (!x.product) return null;
    const m = matchesOf(x.item.id);
    return SHOP_TIERS.find((t) => m?.[t]?.some((k) => k.key === x.product!.key)) ?? null;
  };
  const tierName = (x: StudioPiece) => {
    const t = tierOf(x);
    return x.product?.secondhand ? usedTag(x.product) : t ? TIER_NAMES[t] : "Picked";
  };

  // Which look is showing: the base tier until a piece is changed; after that, a tier only if every piece is
  // that tier's pick, otherwise "Your mix".
  const changed = shown.some((x) => x.swapped);
  const boughtTiers = bought.map(tierOf);
  const uniform = boughtTiers.length > 0 && boughtTiers.every((t) => t && t === boughtTiers[0]) ? boughtTiers[0] : null;
  const current: ShopTier | "vintage" | "mix" | "mixed" = vintage ? "vintage" : p.tier === "mixed" ? "mixed" : !changed ? (p.tier as ShopTier) : uniform ?? "mix";
  const mixCounts = SHOP_TIERS.map((t) => [t, boughtTiers.filter((x) => x === t).length] as const).filter(([, n]) => n > 0)
    .map(([t, n]) => `${n} ${TIER_NAMES[t]}`);
  const used = bought.filter((x) => x.product!.secondhand).length;
  const usedWord = used > 0 && bought.every((x) => !x.product!.secondhand || x.product!.secondhand.vintage) ? "vintage" : "secondhand";
  const picked = boughtTiers.filter((t) => t === null).length - used;
  const mixLine = current === "mixed" ? `${used} ${usedWord}, ${bought.length - used} new`
    : [...mixCounts, ...(used ? [`${used} secondhand`] : []), ...(picked ? [`${picked} picked by you`] : [])].join(" · ");

  const pickTier = (t: ShopTier) => {
    // Splurge is built on top of the Mid look, so coming from Mixed or Pre-loved it changes that one.
    if (vintage || p.tier === "mixed") {
      p.onTier(t === "luxury" ? "midRange" : t);
      if (t === "luxury") (p.midPieces ?? []).filter((x) => !x.removed).forEach((x) => {
        const top = matchesOf(x.item.id)?.luxury?.[0];
        if (top) p.onUse(x.item.id, top, "midRange");
      });
      return;
    }
    if (t !== "luxury" && t !== p.tier) return p.onTier(t);
    shown.forEach((x) => {
      const top = matchesOf(x.item.id)?.[t]?.[0];
      if (top && top.key !== x.product?.key) p.onUse(x.item.id, top);
    });
  };
  const splurgeBase = vintage || p.tier === "mixed" ? (p.midPieces ?? []).filter((x) => !x.removed) : shown;
  const splurgeTops = splurgeBase.map((x) => matchesOf(x.item.id)?.luxury?.[0]).filter(Boolean) as CatalogProduct[];
  const splurgeTotal = splurgeTops.length ? usd(splurgeTops.reduce((s, x) => s + majorAmount(x.price), 0)) : null;
  const splurgeSub = splurgeTops.length && splurgeTops.length < splurgeBase.length ? `${splurgeTops.length} of ${splurgeBase.length} pieces` : TAB_SUB.luxury;
  const tabTotal = (t: ShopTier | "vintage") => (t === "luxury" ? splurgeTotal ?? "None yet" : p.tierTotal(t));

  // Pre-loved: how many pieces have a real secondhand match. Nothing found (or no search) still leaves the resale links.
  const usedOf = (id: string) => p.secondhand?.[id]?.products ?? [];
  const usedLoading = p.items.some((i) => p.secondhand?.[i.id]?.status === "loading");
  const usedFound = p.items.filter((i) => usedOf(i.id).length).length;
  const usedTotal = usedLoading ? null : usedFound ? `${usedFound} of ${p.items.length}` : "Links";

  const tabs: { id: ShopTier | "vintage" | "mix" | "mixed"; name: string; sub: string; total: string | null; onClick?: () => void }[] = [
    ...(p.hasMixed ? [{ id: "mixed" as const, name: p.fromLook ? "The look" : "Mixed", sub: p.fromLook ? p.fromLook.title : "A little vintage, a little new", total: p.tierTotal("mixed"), onClick: () => p.onTier("mixed") }] : []),
    ...SHOP_TIERS.map((t) => ({ id: t, name: TIER_NAMES[t], sub: t === "luxury" ? splurgeSub : TAB_SUB[t], total: tabTotal(t), onClick: () => pickTier(t) })),
    { id: "vintage" as const, name: "Pre-loved", sub: "Secondhand and vintage", total: usedTotal, onClick: () => p.onTier("vintage") },
    ...(current === "mix" ? [{ id: "mix" as const, name: "Your mix", sub: mixLine, total: p.running(p.tier) }] : []),
  ];
  const lookName = current === "mix" ? "Your mix" : current === "mixed" ? (p.fromLook ? p.fromLook.title : "A little vintage, a little new") : current === "vintage" ? "Secondhand and vintage" : `The ${TIER_NAMES[current]} look`;
  const shopLabel = current === "mix" || current === "mixed" ? "Shop your mix" : "Shop the full look";
  // The ask comes only after there's a result to keep.
  const showSave = !!p.saveState && !!p.onSave && !vintage && bought.length > 0 && !(p.saveState === "signedOut" && p.saveDismissed);
  const saveAsk = (layout: "card" | "band") => showSave && (
    <SaveAsk state={p.saveState!} layout={layout} onSave={() => p.onSave!({ name: lookName, tier: current === "mixed" ? "mix" : current })} onDismiss={() => p.onDismissSave?.()} />
  );

  // Tier labels only matter once tiers are mixed; in a one-tier look they'd all say the same thing.
  const showTier = current === "mix" || current === "mixed";
  const spots = p.imageUrl ? SPOTS_WITH_PHOTO : SPOTS;
  const onBoard = shown.filter((x) => x.product).slice(0, spots.length);
  const board = (
    <div style={{ background: V2.sand }}>
      {onBoard.length ? (
        <div className="relative h-[440px] sm:h-[520px] lg:h-[600px] xl:h-[680px]">
          {p.imageUrl && (
            <button onClick={() => setView("original")} aria-label={p.fromLook ? "The look. See it full size" : "Your photo. See it full size"}
              className="absolute bg-white p-1.5 pb-0 flex flex-col text-left"
              style={{ left: "3%", top: "3%", width: "26%", height: "39%", transform: "rotate(-2deg)", zIndex: 15, boxShadow: "0 6px 16px rgba(74,46,29,0.22)" }}>
              <img src={p.imageUrl} alt="" className="w-full flex-1 min-h-0 object-cover" />
              <span className="py-1 px-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap truncate" style={{ color: V2.fill }}>{p.fromLook ? "The look" : "Your photo"}</span>
            </button>
          )}
          {onBoard.map((x, i) => {
            const s = spots[i];
            const on = sel?.item.id === x.item.id;
            return (
              <button key={x.item.id} onClick={() => pick(x.item.id)} aria-pressed={on}
                aria-label={`${x.item.category}, ${tierName(x)}${on ? ", selected" : ""}. Change this piece`}
                className="absolute bg-white p-1.5 pb-0 flex flex-col text-left"
                style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%`, transform: `rotate(${s.r}deg)`, zIndex: on ? 20 : i + 1,
                  boxShadow: "0 4px 12px rgba(74,46,29,0.16)", outline: on ? `2px solid ${V2.ink}` : "none" }}>
                <img src={x.product!.imageUrl} alt="" className="w-full flex-1 min-h-0 bg-white object-contain" loading="lazy" />
                {x.product!.secondhand && <span className="absolute left-2.5 top-2.5"><UsedTag product={x.product!} small /></span>}
                <span className="flex justify-between gap-1 py-1 px-0.5 text-[11px]" style={{ color: V2.ink }}>
                  <span className="font-bold truncate">{x.item.category}</span>
                  <span className="font-semibold">{formatPrice(x.product!.price)}</span>
                </span>
              </button>
            );
          })}
          <div aria-hidden="true" className="absolute right-[4%] bottom-[4%] z-30 w-[96px] h-[96px] sm:w-[118px] sm:h-[118px] rounded-full flex flex-col items-center justify-center text-center rotate-[8deg] pointer-events-none"
            style={{ background: V2.cobalt, color: "#FFFFFF", boxShadow: "0 6px 16px rgba(46,79,163,0.3)" }}>
            <span className="text-[19px] sm:text-[23px] leading-none" style={{ fontFamily: V2.serif }}>{p.running(p.tier)}</span>
            <span className="mt-1.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.1em]">{bought.length} {bought.length === 1 ? "piece" : "pieces"}</span>
          </div>
        </div>
      ) : (
        <div className="py-16 flex flex-col items-center justify-center gap-1 text-center px-6">
          <p className="text-[18px] uppercase" style={display}>{shown.some((x) => x.status === "loading") ? "Finding your pieces…" : "Your board is empty"}</p>
          {!shown.some((x) => x.status === "loading") && <p className="text-[14px]" style={{ color: V2.muted }}>Add a piece back from the list.</p>}
        </div>
      )}
    </div>
  );

  const stage = (
    <section aria-label="The look" className="border overflow-hidden" style={{ background: V2.card, borderColor: V2.ink }}>
      {activeView === "board" && board}
      {activeView === "original" && p.imageUrl && (
        <div className="p-2.5">
          <img src={p.imageUrl} alt="The photo you matched" className="w-full max-h-[620px] object-contain bg-white" />
          <div className="flex items-center justify-between gap-3 px-1.5 pt-2.5 pb-1">
            <p className="text-[12px]" style={{ color: V2.muted }}>The photo you matched.</p>
            {!vintage && (
              <button onClick={() => setView("board")} className="min-h-[44px] px-3 text-[12px] font-bold uppercase tracking-[0.08em] underline underline-offset-4" style={{ color: V2.ink }}>
                Back to your version
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );

  const strip = !vintage && !sel && onBoard.length > 0 && (
    <p className="mt-2.5 text-[13px]" style={{ color: V2.muted }}>Tap a piece to change its price or swap it.</p>
  );

  // What Mixed did, and what it saves against the Mid look with shipping counted. Says nothing about savings it can't back up.
  const midOf = (id: string) => p.midPieces?.find((x) => x.item.id === id)?.product ?? null;
  const usedPieces = bought.filter((x) => x.product!.secondhand);
  const saved = usedPieces.every((x) => midOf(x.item.id) && x.product!.secondhand!.shipping !== null)
    ? usedPieces.reduce((s, x) => s + majorAmount(midOf(x.item.id)!.price) - majorAmount(x.product!.price) - (x.product!.secondhand!.shipping ?? 0), 0) : 0;
  const mixedNote = current === "mixed" && usedPieces.length > 0 && (
    <div className="px-4 py-3.5" style={{ background: V2.okBg, color: V2.okText }}>
      <p className="text-[24px] lg:text-[28px] leading-tight" style={{ fontFamily: V2.serif }}>A little vintage, a little new</p>
      <p className="mt-1.5 text-[14px] lg:text-[15px] font-semibold leading-relaxed">
        {usedPieces.length} {usedWord} {usedPieces.length === 1 ? "piece" : "pieces"}, the rest new.{saved >= 1 ? ` About ${usd(saved)} less than buying ${usedPieces.length === 1 ? "it" : "them"} new, with shipping.` : ""} Switch any of them back below.
      </p>
    </div>
  );

  const totals = !vintage && (
    <div className="grid grid-cols-2 border-y mt-4" style={{ borderColor: V2.line }}>
      <div className="py-3.5">
        <p className={label} style={{ color: V2.muted }}>Your total</p>
        <p className="text-[24px] leading-tight" style={display}>{p.running(p.tier)}</p>
      </div>
      <div className="py-3.5 pl-4 border-l" style={{ borderColor: V2.line }}>
        <p className={label} style={{ color: V2.muted }}>In this look</p>
        <p className="text-[14px] font-semibold leading-snug mt-1">{bought.length ? mixLine : "No pieces yet"}{p.size ? ` · size ${p.size}` : ""}</p>
      </div>
    </div>
  );

  const concierge = (
    <section className="mt-6 p-4 border" style={{ background: V2.sand, borderColor: V2.line }}>
      <h2 className="text-[18px] uppercase" style={display}>Refine it with the concierge</h2>
      <p className="text-[16px] italic mb-3" style={{ color: V2.muted, fontFamily: V2.serif }}>Change the whole look in words. It keeps your size.</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {p.quickChips.map((c) => (
          <button key={c} onClick={() => p.onHandoff(c)} className="min-h-[44px] px-4 border text-[13px] font-semibold" style={{ borderColor: V2.ink, background: V2.card }}>{c}</button>
        ))}
      </div>
      <div className="hidden lg:flex items-center gap-2">{p.askField}</div>
    </section>
  );

  return (
    <div className="min-h-screen" style={{ background: V2.paper, color: V2.ink }}>
      <div className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 pt-7 sm:pt-10 pb-44 md:pb-28 lg:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex items-end gap-4">
            {p.imageUrl && (
              <button onClick={() => setView("original")} aria-label="See the original photo full size"
                className="relative flex-shrink-0 w-[64px] h-[80px] overflow-hidden border" style={{ borderColor: V2.ink }}>
                <img src={p.imageUrl} alt="The photo you matched" className="w-full h-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 text-[9px] font-extrabold uppercase tracking-[0.6px] py-0.5 text-center" style={{ background: V2.fill, color: V2.paper }}>Original</span>
              </button>
            )}
            <div className="min-w-0">
              <button onClick={p.onBack} className="inline-flex items-center gap-1.5 min-h-[36px] text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: V2.ink }}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />{p.fromLook ? "Back to the look" : "New photo"}
              </button>
              <p className={eyebrow} style={{ color: V2.accent }} aria-live="polite">{lookName}</p>
              <h1 className="text-[32px] sm:text-[40px] leading-none uppercase mt-1" style={display}>Your look</h1>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 sm:items-end">
            {p.aestheticName && <span className={`${label} px-2.5 py-1 self-start sm:self-end`} style={{ background: V2.sand }}>{p.aestheticName}</span>}
            {!vintage && <p className="text-[17px] italic" style={{ color: V2.muted, fontFamily: V2.serif }}>Pick a piece to change its price, swap it or take it off.</p>}
          </div>
        </div>

        <div className="mt-4">{p.profileToggle}</div>

        <div role="tablist" aria-label="Looks" className="flex flex-wrap border-y mt-4" style={{ borderColor: V2.line }}>
          {tabs.map((t) => {
            const on = current === t.id;
            const green = t.id === "vintage";
            return (
              <button key={t.id} role="tab" aria-selected={on} onClick={t.onClick} disabled={!t.onClick}
                className="flex-1 basis-0 min-w-[64px] min-h-[68px] px-1 py-2 flex flex-col items-center justify-center text-center disabled:cursor-default"
                style={{ color: green ? V2.vintage : V2.ink, boxShadow: on ? `inset 0 -3px 0 ${green ? V2.vintage : V2.ink}` : "none", fontWeight: on ? 800 : 500 }}>
                <span className="text-[11px] sm:text-[12px] uppercase tracking-[0.06em] sm:tracking-[0.1em] whitespace-nowrap">{t.name}</span>
                {t.total ? <span className="text-[14px] sm:text-[16px] leading-tight" style={display}>{t.total}</span>
                  : <span aria-label="Loading total" className="mt-1 h-3 w-12 animate-pulse" style={{ background: "rgba(0,0,0,0.12)" }} />}
                <span className="hidden sm:block text-[11px] font-normal mt-0.5" style={{ color: V2.muted }}>{t.sub}</span>
              </button>
            );
          })}
        </div>

        <div className="relative lg:flex lg:gap-12 lg:items-start mt-6">
          {p.reanalyzing && (
            <div className="absolute inset-0 z-20 flex items-start justify-center pt-16 backdrop-blur-sm" style={{ background: "rgba(255,255,255,0.75)" }}>
              <span className="flex items-center gap-2 text-sm" style={{ color: V2.muted }}><Loader2 className="w-5 h-5 animate-spin" />Updating matches…</span>
            </div>
          )}

          {/* Left: the board and the picked piece */}
          <div className="lg:w-[44%] lg:max-w-[760px] lg:flex-shrink-0">
            {stage}
            {strip}
            {mixedNote && <div className="lg:hidden mt-4">{mixedNote}</div>}
            {!vintage && sel && <PiecePanel key={sel.item.id} piece={sel} p={{ ...p, onRestore: restore }} onClose={() => setSelId(null)} />}
            {totals}
            <div className="lg:hidden">{saveAsk("card")}</div>
            {concierge}
          </div>

          {/* Right: the pieces */}
          <div className="flex-1 min-w-0 mt-8 lg:mt-0">
            {vintage ? (
              <section aria-label="Pre-loved">
                <p className="px-4 py-3 text-[14px] font-semibold leading-relaxed" style={{ background: V2.okBg, color: V2.okText }}>
                  {usedLoading ? "Looking for secondhand and vintage pieces close to yours…"
                    : usedFound ? "Real secondhand and vintage pieces close to the ones in your photo. Most are one of a kind, so they can sell at any time. Shipping is extra, and so are duties from overseas."
                    : "Look for each piece secondhand. These links open a search on Poshmark, Depop, ThredUp or Vestiaire."}
                </p>
                {p.items.map((item, i) => (
                  <div key={item.id} className="py-4 border-b" style={{ borderColor: V2.line }}>
                    <p className={label} style={{ color: V2.muted }}>{i + 1} · {item.category}</p>
                    <p className="text-[15px] font-bold leading-snug mt-0.5">{item.description}</p>
                    {p.secondhand?.[item.id]?.status === "loading" ? (
                      <p className="mt-2 text-[14px] flex items-center gap-2" style={{ color: V2.muted }}><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />Looking…</p>
                    ) : usedOf(item.id).length ? (
                      <div className="mt-3 grid gap-5 xl:grid-cols-2">
                        {usedOf(item.id).map((x) => (
                          <UsedCard key={x.key} product={x} note={p.sizeNoteFor(x, item)} on={p.mixedPieces?.find((m) => m.item.id === item.id)?.product?.key === x.key}
                            onUse={() => { p.onUse(item.id, x, "mixed"); setToast({ text: "Added to your Mixed look", undo: null }); }} />
                        ))}
                      </div>
                    ) : usedFound > 0 && <p className="mt-2 text-[14px]" style={{ color: V2.muted }}>Nothing close enough right now, so we left it out.</p>}
                    <p className="mt-2 flex flex-wrap items-center gap-x-4 text-[14px]" style={{ color: V2.muted }}>
                      {usedOf(item.id).length ? "More on" : "Look for it on"}
                      {p.vintagePlatforms.map((pl) => (
                        <a key={pl.name} href={pl.url(encodeURIComponent(item.description))} target="_blank" rel="noopener noreferrer"
                          className="min-h-[44px] inline-flex items-center gap-1 font-bold underline underline-offset-4" style={{ color: V2.vintage }}>
                          {pl.name}<ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ))}
                    </p>
                  </div>
                ))}
              </section>
            ) : (
              <section aria-label="Pieces in this look" className="border-t" style={{ borderColor: V2.ink }}>
                {mixedNote && <div className="hidden lg:block">{mixedNote}</div>}
                <div className="flex justify-between items-baseline pt-4">
                  <h2 className="text-[22px] uppercase" style={display}>The pieces</h2>
                  <span className="text-[13px]" style={{ color: V2.muted }}>{bought.length} pieces · {p.running(p.tier)}</span>
                </div>
                {all.map((x) => <PieceRow key={x.item.id} piece={x} p={p} owner={ownerOf} tier={showTier && !x.product?.secondhand ? (current === "mixed" ? "New" : tierName(x)) : null} was={current === "mixed" && x.product?.secondhand ? midOf(x.item.id) : null} onPick={() => pick(x.item.id, true)} />)}
              </section>
            )}
            <p className="mt-4 text-[12px] leading-relaxed" style={{ color: V2.muted }}>
              Fit notes compare each brand's size chart with your size. Prices and stock checked when you matched. We may earn a commission when you shop through these links. It never changes the price you pay.
            </p>
            <div className="mt-8">{p.footer}</div>
          </div>
        </div>

        <div className="hidden lg:block">{saveAsk("band")}</div>

        {!vintage && <CompleteTheLook p={p} />}

        {!vintage && all.length > 0 && <AllOptions pieces={all} p={p} owner={ownerOf} onSwap={swapWithUndo} />}
      </div>

      {/* Desktop: the total and Shop stay pinned to the bottom of the screen while you browse options. */}
      {!vintage && (
        <div className="hidden lg:block sticky bottom-0 z-30 border-t" style={{ background: V2.card, borderColor: V2.ink, boxShadow: "0 -6px 20px rgba(74,46,29,0.08)" }}>
          <div className="max-w-[1900px] mx-auto px-10 2xl:px-14 py-3.5 flex items-center justify-between gap-6">
            <div className="min-w-0">
              <p className={label} style={{ color: V2.muted }}>{lookName} · {bought.length} {bought.length === 1 ? "piece" : "pieces"}{bought.length ? ` · ${mixLine}` : ""}</p>
              <p className="text-[24px] leading-tight" style={{ ...display, fontStretch: "115%" }}>{p.running(p.tier)}</p>
            </div>
            <div className="flex gap-2.5 flex-shrink-0">
              <button onClick={p.onCard} disabled={!bought.length} className="min-h-[52px] px-5 border-[1.5px] text-[13px] font-bold uppercase tracking-[0.1em] disabled:opacity-50" style={{ borderColor: V2.ink }}>Look card</button>
              <button onClick={p.onShop} disabled={!bought.length} className="min-h-[52px] px-7 text-white text-[13px] font-bold uppercase tracking-[0.12em] disabled:opacity-50" style={{ background: V2.fill }}>{shopLabel}</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className="fixed z-50 right-4 lg:right-10 bottom-[148px] md:bottom-[96px] lg:bottom-[104px] flex items-center gap-4 px-4 py-3 text-[14px] max-w-[calc(100vw-32px)]"
          style={{ background: V2.fill, color: V2.paper, boxShadow: "0 6px 20px rgba(74,46,29,0.25)" }}>
          <span className="truncate">{toast.text}</span>
          {toast.undo && (
            <button onClick={() => { toast.undo?.(); setToast(null); }} className="min-h-[40px] px-3 border text-[12px] font-bold uppercase tracking-[0.1em] flex-shrink-0" style={{ borderColor: V2.paper }}>Undo</button>
          )}
        </div>
      )}

      {/* Phone: the shop bar sits on top of the site's tab bar (64px). Tablets have no tab bar, so it sits at the bottom. */}
      {!vintage && (
        <div className="lg:hidden fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-30 border-t px-4 py-2 md:pb-[max(8px,env(safe-area-inset-bottom))] grid grid-cols-[48px_1fr] gap-2" style={{ background: V2.card, borderColor: V2.line }}>
          <button onClick={p.onCard} disabled={!bought.length} aria-label="Look card" className="h-[48px] border-[1.5px] flex items-center justify-center disabled:opacity-50" style={{ borderColor: V2.ink }}>
            <Bookmark className="w-5 h-5" aria-hidden="true" />
          </button>
          <button onClick={p.onShop} disabled={!bought.length} className="h-[48px] text-white text-[13px] font-bold uppercase tracking-[0.1em] disabled:opacity-50" style={{ background: V2.fill }}>
            {shopLabel} · {p.running(p.tier)}
          </button>
        </div>
      )}
    </div>
  );
}

/** Pieces the photo didn't have (shoes, a bag, earrings), one real product each. Add makes it part of the look. */
function CompleteTheLook({ p }: { p: LookStudioProps }) {
  const list = (p.suggestions ?? []).filter((s) => s.status === "loading" || s.product);
  if (!list.length || !p.onAddExtra) return null;
  return (
    <section aria-labelledby="complete-look" className="mt-14 lg:mt-20 border-t pt-5" style={{ borderColor: V2.ink }}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="complete-look" className="text-[24px] lg:text-[28px] uppercase leading-none" style={{ ...display, fontStretch: "115%" }}>Complete the look</h2>
        <p className="text-[17px] italic" style={{ color: V2.muted, fontFamily: V2.serif }}>{p.fromLook ? "Not in this look." : "Not in your photo."} Add any of them to your version.</p>
      </div>
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-7">
        {list.map((s) => {
          const added = !!p.addedExtras?.includes(s.item.id);
          if (!s.product) {
            return (
              <div key={s.kind} aria-label={`Finding ${s.item.category.toLowerCase()}`} className="flex flex-col">
                <div className="aspect-[4/5] w-full animate-pulse" style={{ background: V2.sand }} />
                <div className="mt-2 h-3 w-2/3 animate-pulse" style={{ background: V2.sand }} />
              </div>
            );
          }
          const x = s.product;
          return (
            <div key={s.kind} className="flex flex-col min-w-0">
              <div className="relative aspect-[4/5] w-full bg-white" style={{ border: added ? `2px solid ${V2.ink}` : `1px solid ${V2.line}` }}>
                <img src={x.imageUrl} alt="" className="w-full h-full object-contain" loading="lazy" />
                <span className="absolute left-2 top-2 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em]"
                  style={added ? { background: V2.fill, color: V2.paper } : { background: V2.card, color: V2.ink, border: `1px solid ${V2.line}` }}>
                  {added ? `Added · ${s.item.category}` : s.item.category}
                </span>
              </div>
              <span className="block h-[18px] text-[11px] font-bold uppercase tracking-[0.1em] mt-2 truncate" style={{ color: V2.muted }}>{x.merchantName ?? ""}</span>
              <span className="block h-[2.75em] text-[14px] font-bold leading-[1.375] mt-0.5 line-clamp-2">{x.title}</span>
              <span className="block text-[14px] mt-0.5">{formatPrice(x.price)}</span>
              <div className="mt-2.5 grid grid-cols-[1fr_auto] gap-1.5">
                <button onClick={() => (added ? p.onRemoveExtra?.(s.item.id) : p.onAddExtra!(s.item, x))} aria-pressed={added}
                  aria-label={added ? `Take ${x.title} off your look` : `Add ${x.title} to your look`}
                  className="min-h-[44px] text-[12px] font-bold uppercase tracking-[0.1em] border-[1.5px]"
                  style={added ? { background: V2.card, color: V2.ink, borderColor: V2.ink } : { background: V2.fill, color: V2.paper, borderColor: V2.fill }}>
                  {added ? "Remove" : "Add"}
                </button>
                <a href={x.productUrl} target="_blank" rel="noopener noreferrer" aria-label={`Shop ${x.title}`}
                  className="min-h-[44px] px-3 border-[1.5px] text-[12px] font-bold uppercase tracking-[0.1em] inline-flex items-center" style={{ borderColor: V2.ink, color: V2.ink }}>
                  Shop
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Desktop and phone: one row per piece. Your pick leads (Shop, I own it), then its other options to swap in,
 * every price range together, cheapest first. Same products and the same onUse as the picked-piece panel;
 * nothing new is fetched unless you tap More options. */
function AllOptions({ pieces, p, owner, onSwap }: { pieces: StudioPiece[]; p: LookStudioProps; owner: Owner; onSwap: (piece: StudioPiece, product: CatalogProduct) => void }) {
  const [only, setOnly] = useState<string | null>(null);
  const rows = pieces.filter((x) => x.status !== "loading" || x.product);
  if (!rows.length) return null;
  const visible = only ? rows.filter((x) => x.item.id === only) : rows;
  const chip = (on: boolean) => (on ? { background: V2.fill, color: V2.paper, borderColor: V2.fill } : { background: V2.card, color: V2.ink, borderColor: V2.ink });
  return (
    <section aria-labelledby="all-options" className="mt-14 lg:mt-20 border-t pt-5" style={{ borderColor: V2.ink }}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id="all-options" className="text-[24px] lg:text-[28px] uppercase leading-none" style={{ ...display, fontStretch: "115%" }}>Swap any piece</h2>
          <p className="mt-2 text-[17px] italic" style={{ color: V2.muted, fontFamily: V2.serif }}>
            Your pick comes first. Tap Swap in on any option to put it in your look. Green means it costs less.
          </p>
        </div>
        <div role="group" aria-label="Show options for" className="flex flex-wrap gap-2">
          <button onClick={() => setOnly(null)} aria-pressed={!only} className="min-h-[44px] px-4 border text-[13px] font-bold" style={chip(!only)}>All pieces</button>
          {rows.map((x) => (
            <button key={x.item.id} onClick={() => setOnly(x.item.id)} aria-pressed={only === x.item.id} className="min-h-[44px] px-4 border text-[13px] font-bold" style={chip(only === x.item.id)}>
              {x.item.category}
            </button>
          ))}
        </div>
      </div>

      {visible.map((x) => {
        const current = x.removed ? null : x.product;
        const options = optionPool(x, p).filter((o) => o.key !== current?.key);
        const extra = p.more[x.item.id];
        const mine = x.removed && owner.owned.includes(x.item.id);
        return (
          <div key={x.item.id} className="mt-9 pt-5 border-t grid gap-5 sm:grid-cols-[200px_1fr] lg:grid-cols-[230px_1fr] lg:gap-8" style={{ borderColor: V2.line }}>
            <div className="flex flex-col min-w-0">
              <h3 className="text-[13px] font-extrabold uppercase tracking-[0.12em] mb-2.5">{x.item.category}</h3>
              <div className="relative aspect-[3/4] w-full max-w-[260px] bg-white" style={{ border: `2px ${x.removed ? "dashed" : "solid"} ${V2.ink}` }}>
                {current ? <img src={current.imageUrl} alt="" className="w-full h-full object-contain" loading="lazy" /> : <span className="absolute inset-0" style={{ background: V2.sand, opacity: 0.6 }} />}
                <span className="absolute left-2 top-2 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em]" style={{ background: V2.fill, color: V2.paper }}>
                  {mine ? "You own it" : x.removed ? "Off your look" : current?.secondhand ? `Your pick · ${usedTag(current)}` : "Your pick"}
                </span>
              </div>
              {current ? (
                <>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.1em] mt-2 truncate" style={{ color: V2.muted }}>{current.merchantName ?? ""}</span>
                  <span className="block text-[14px] font-bold leading-snug mt-0.5 line-clamp-2">{current.title}</span>
                  <span className="block text-[14px] mt-0.5">{formatPrice(current.price)}</span>
                  <div className="mt-2.5 grid grid-cols-[1fr_auto] gap-1.5 max-w-[260px]">
                    <a href={current.productUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${current.title} at the store`}
                      className="min-h-[44px] text-[12px] font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center" style={{ background: V2.fill, color: V2.paper }}>
                      Shop
                    </a>
                    {isExtraId(x.item.id) ? (
                      <button onClick={() => p.onRemoveExtra?.(x.item.id)} className="min-h-[44px] px-3 border-[1.5px] text-[12px] font-bold" style={{ borderColor: V2.ink }}>Remove</button>
                    ) : (
                      <button onClick={() => owner.own(x.item.id)} aria-label={`I own the ${x.item.category.toLowerCase()}`} className="min-h-[44px] px-3 border-[1.5px] text-[12px] font-bold" style={{ borderColor: V2.ink }}>I own it</button>
                    )}
                  </div>
                </>
              ) : x.removed ? (
                <button onClick={() => owner.restore(x.item.id)} className="mt-2.5 self-start min-h-[44px] px-3 border-[1.5px] text-[12px] font-bold inline-flex items-center gap-1.5" style={{ borderColor: V2.ink }}>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />Add back
                </button>
              ) : (
                <p className="mt-2 text-[13px]" style={{ color: V2.muted }}>No verified match yet.</p>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3 sm:mt-[30px]">
                <p className="text-[13px]" style={{ color: V2.muted }}>{options.length} other {options.length === 1 ? "option" : "options"}</p>
                {extra?.status !== "done" && (
                  <button onClick={() => p.onMore(x.item, [current?.key ?? "", ...options.map((o) => o.key)].filter(Boolean))} disabled={extra?.status === "loading"} aria-label={`More ${x.item.category.toLowerCase()} options`}
                    className="min-h-[44px] text-[13px] font-bold underline underline-offset-4 inline-flex items-center gap-1.5 disabled:opacity-60" style={{ color: V2.ink }}>
                    {extra?.status === "loading" ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />Finding more</> : "More options"}
                  </button>
                )}
              </div>
              {extra?.status === "error" && <p role="alert" className="mt-1 text-[13px]" style={{ color: V2.redInk }}>Couldn't load more. Try again.</p>}
              {options.length ? (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7 items-stretch">
                  {options.map((o) => (
                    <OptionTile key={o.key} piece={x} product={o} current={current} p={p} onUse={() => onSwap(x, o)} />
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[14px]" style={{ color: V2.muted }}>No other matches in your size yet. Try More options or the concierge.</p>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** A product tile in the options grid: tier, store, name, price, the difference from your pick, fit note. */
function OptionTile({ piece, product, current, p, onUse }: { piece: StudioPiece; product: CatalogProduct; current: CatalogProduct | null; p: LookStudioProps; onUse: () => void }) {
  const on = current?.key === product.key;
  const tier = productTier(p, piece.item.id, product);
  const tierText = product.secondhand ? usedTag(product) : tier ? TIER_NAMES[tier] : "More options";
  const diff = current && !on ? majorAmount(product.price) - majorAmount(current.price) : 0;
  const diffText = diff ? `${diff < 0 ? "−" : "+"}${usd(Math.abs(diff))}` : "";
  const note = p.sizeNoteFor(product, piece.item);
  return (
    <div className="flex flex-col min-w-0 h-full">
      <div className="relative aspect-[4/5] w-full bg-white" style={{ border: on ? `2px solid ${V2.ink}` : `1px solid ${V2.line}` }}>
        <img src={product.imageUrl} alt="" className="w-full h-full object-contain" loading="lazy" />
        <span className="absolute left-2 top-2 max-w-[calc(100%-16px)] truncate px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em]"
          style={on ? { background: V2.fill, color: V2.paper } : { background: V2.card, color: V2.ink, border: `1px solid ${V2.line}` }}>
          {on ? `In your look · ${tierText}` : tierText}
        </span>
      </div>
      {/* Fixed-height text lines (empty ones keep their space) so every tile and button lines up in a row. */}
      <span className="block h-[18px] text-[11px] font-bold uppercase tracking-[0.1em] mt-2 truncate" style={{ color: V2.muted }}>{product.merchantName ?? ""}</span>
      <span className="block h-[2.75em] text-[14px] font-bold leading-[1.375] mt-0.5 line-clamp-2">{product.title}</span>
      <span className="block h-[21px] text-[14px] mt-0.5 truncate">
        {formatPrice(product.price)}
        {diffText && <span className="ml-1.5 font-bold" style={{ color: diff < 0 ? V2.vintage : V2.ink }}>{diffText}</span>}
      </span>
      <span className="block h-[18px] text-[12px] mt-0.5 truncate" style={{ color: V2.muted }}>{note ?? ""}</span>
      {on ? (
        <a href={product.productUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${product.title} at the store`}
          className="min-h-[44px] border-[1.5px] text-[12px] font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center" style={{ borderColor: V2.ink, color: V2.ink, marginTop: 10 }}>
          Shop
        </a>
      ) : (
        <button onClick={onUse} aria-label={`Swap in ${product.title} for the ${piece.item.category.toLowerCase()}`}
          className="min-h-[44px] border-[1.5px] text-[12px] font-bold uppercase tracking-[0.1em]" style={{ borderColor: V2.ink, color: V2.ink, background: V2.card, marginTop: 10 }}>
          Swap in
        </button>
      )}
    </div>
  );
}

/** One row of options for a piece, not split by price range: what's in the look first, then the best matches
 * from every range (and any More options results), cheapest first. Only products the catalog returned. */
function optionPool(piece: StudioPiece, p: LookStudioProps): CatalogProduct[] {
  const matches = p.liveState[piece.item.id]?.matches;
  const extra = p.more[piece.item.id];
  const pool: CatalogProduct[] = [];
  const seen = new Set<string>();
  const add = (x: CatalogProduct | null | undefined) => { if (x && !seen.has(x.key)) { seen.add(x.key); pool.push(x); } };
  add(piece.product);
  const others: CatalogProduct[] = [
    ...SHOP_TIERS.flatMap((t) => (matches?.[t] ?? []).slice(0, 2)),
    ...(p.secondhand?.[piece.item.id]?.products ?? []).slice(0, 1),
    ...(extra?.status === "done" ? extra.products : []),
  ].sort((a, b) => majorAmount(a.price) - majorAmount(b.price));
  others.forEach(add);
  return pool.slice(0, extra?.status === "done" ? 12 : p.secondhand?.[piece.item.id]?.products.length ? 8 : 6);
}

/** Which price range a product came from for this piece; null when it came from More options. */
function productTier(p: LookStudioProps, itemId: string, product: CatalogProduct): ShopTier | null {
  const m = p.liveState[itemId]?.matches;
  return SHOP_TIERS.find((t) => m?.[t]?.some((k) => k.key === product.key)) ?? null;
}

/** The picked piece: pick your price, more options, remove / add back. */
function PiecePanel({ piece, p, onClose }: { piece: StudioPiece; p: LookStudioProps; onClose: () => void }) {
  const { item, product, removed, status } = piece;
  const extra = p.more[item.id];
  const options = optionPool(piece, p);
  const shownKeys = options.map((x) => x.key);
  const note = product ? p.sizeNoteFor(product, item) : null;
  const loadMore = () => p.onMore(item, shownKeys);
  const textBtn = "min-h-[44px] text-[13px] font-bold uppercase tracking-[0.06em] underline underline-offset-4 inline-flex items-center gap-1.5";

  return (
    <section id="piece-panel" aria-label={`${item.category} options`} className="mt-3 border-[1.5px] p-4 scroll-mt-24" style={{ borderColor: V2.ink, background: V2.card }}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="text-[16px] font-bold truncate">{item.category}</h2>
          {note && !removed && <span className="hidden sm:inline text-[12px] truncate" style={{ color: V2.muted }}>· {note}</span>}
        </div>
        <button onClick={onClose} aria-label="Close" className="w-11 h-11 -mr-2 flex items-center justify-center flex-shrink-0" style={{ color: V2.ink }}>
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {removed ? (
        <div className="mt-1">
          <p className="text-[14px]" style={{ color: V2.muted }}>Off your look and out of your total.</p>
          <button onClick={() => p.onRestore(item.id)} className="mt-2 min-h-[44px] px-4 border text-[13px] font-bold inline-flex items-center gap-1.5" style={{ borderColor: V2.ink }}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />Add back to look
          </button>
        </div>
      ) : status === "loading" ? (
        <p className="mt-2 text-[14px] flex items-center gap-2" style={{ color: V2.muted }}><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />Finding matches in your size…</p>
      ) : (
        <>
          <p className={`${label} mt-3 mb-2`} style={{ color: V2.accent }}>Options</p>
          {options.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-5">
              {options.map((x) => (
                <OptionCard key={x.key} product={x} on={x.key === product?.key} onUse={() => p.onUse(item.id, x)} />
              ))}
            </div>
          ) : (
            <p className="text-[14px]" style={{ color: V2.muted }}>No matches in your size yet. Try More options or the concierge.</p>
          )}

          <p className="mt-3 flex flex-wrap items-center gap-x-3 text-[13px]">
            <span className="font-bold uppercase tracking-[0.06em] text-[11px]" style={{ color: V2.vintage }}>Search secondhand</span>
            {p.vintagePlatforms.map((pl) => (
              <a key={pl.name} href={pl.url(encodeURIComponent(item.description))} target="_blank" rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1 font-semibold underline underline-offset-4" style={{ color: V2.vintage }}>
                {pl.name}<ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            ))}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 mt-1 pt-2 border-t" style={{ borderColor: V2.line }}>
            {extra?.status !== "done" && (
              <button onClick={loadMore} disabled={extra?.status === "loading"} className={`${textBtn} disabled:opacity-60`} style={{ color: V2.ink }}>
                {extra?.status === "loading" ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />Finding more</> : "More options"}
              </button>
            )}
            {extra?.status === "error" && <span role="alert" className="min-h-[44px] inline-flex items-center text-[13px]" style={{ color: V2.redInk }}>Couldn't load more. Try again.</span>}
            <button onClick={() => p.onHandoff(`a different ${item.category.toLowerCase()} for this look`)} className={textBtn} style={{ color: V2.ink }}>
              Ask the concierge<ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button onClick={() => p.onRemove(item.id)} className={`${textBtn} sm:ml-auto`} style={{ color: V2.muted }}>Remove from look</button>
          </div>
        </>
      )}
    </section>
  );
}

/** One row in the piece list: what's in the look, its price and a direct Shop link. */
type Owner = { owned: string[]; own: (id: string) => void; restore: (id: string) => void };

function PieceRow({ piece, p, owner, tier, was, onPick }: { piece: StudioPiece; p: LookStudioProps; owner: Owner; tier: string | null; was: CatalogProduct | null; onPick: () => void }) {
  const { item, product, status, removed } = piece;
  const mine = removed && owner.owned.includes(item.id);
  const extra = isExtraId(item.id);
  const note = product ? p.sizeNoteFor(product, item) : null;
  return (
    <div id={`layer-${item.id}`} className="py-3.5 border-b flex gap-3 items-center scroll-mt-24" style={{ borderColor: V2.line }}>
      {product && !removed ? (
        <img src={product.imageUrl} alt="" className="w-14 h-14 lg:w-20 lg:h-20 object-contain bg-white border flex-shrink-0" style={{ borderColor: V2.line }} loading="lazy" />
      ) : (
        <span className={`w-14 h-14 lg:w-20 lg:h-20 flex-shrink-0 ${status === "loading" && !removed ? "animate-pulse" : ""}`} style={{ background: V2.sand, opacity: removed ? 0.5 : 1 }} />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em]" style={{ color: V2.muted }}>
          {item.category}{tier && !removed && product && <span className="ml-1.5 px-1 py-px" style={tier === "New" ? { background: V2.sand, color: V2.ink } : { background: V2.fill, color: V2.paper }}>{tier}</span>}
          {product?.secondhand && !removed && <span className="ml-1.5"><UsedTag product={product} small /></span>}
        </p>
        {removed ? (
          <p className="text-[14px]" style={{ color: V2.muted }}>{mine ? "You own it, so it's out of your total" : "Removed from the look"}</p>
        ) : status === "loading" ? (
          <p className="text-[13px]" style={{ color: V2.muted }}>Finding matches…</p>
        ) : product ? (
          <>
            <p className="text-[14px] font-bold leading-snug truncate">{product.title}</p>
            <p className={`text-[13px] ${product.secondhand ? "" : "truncate"}`} style={{ color: V2.muted }}>
              <span className="font-bold" style={{ color: V2.ink }}>{formatPrice(product.price)}</span>
              {product.secondhand ? ` ${shipText(product)}` : ""}{product.merchantName ? ` · ${product.merchantName}` : ""}{note ? ` · ${note}` : ""}
            </p>
            {was && (
              <p className="text-[13px] flex flex-wrap items-center gap-x-2" style={{ color: V2.muted }}>
                <span>Instead of {formatPrice(was.price)} new</span>
                <button onClick={() => p.onUse(item.id, was)} aria-label={`Switch the ${item.category.toLowerCase()} back to the new one`} className="min-h-[44px] -my-2 font-bold underline underline-offset-4" style={{ color: V2.ink }}>Switch back</button>
              </p>
            )}
          </>
        ) : (
          <p className="text-[13px] truncate" style={{ color: V2.muted }}>No verified match yet</p>
        )}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {removed ? (
          <button onClick={() => owner.restore(item.id)} className="min-h-[44px] px-3 border text-[12px] font-bold inline-flex items-center gap-1.5" style={{ borderColor: V2.ink }}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />Add back
          </button>
        ) : status === "loading" ? null : product ? (
          <>
            <button onClick={onPick} aria-label={`Change ${item.category}`} className="min-h-[44px] px-2 text-[12px] font-bold uppercase tracking-[0.06em] underline underline-offset-4" style={{ color: V2.ink }}>Change</button>
            {extra ? (
              <button onClick={() => p.onRemoveExtra?.(item.id)} aria-label={`Take the ${item.category.toLowerCase()} off your look`} className="min-h-[44px] px-2 text-[12px] font-bold uppercase tracking-[0.06em] underline underline-offset-4" style={{ color: V2.muted }}>Remove</button>
            ) : (
              <button onClick={() => owner.own(item.id)} aria-label={`I own the ${item.category.toLowerCase()}`} className="min-h-[44px] px-2 text-[12px] font-bold uppercase tracking-[0.06em] underline underline-offset-4" style={{ color: V2.ink }}>I own it</button>
            )}
            <a href={product.productUrl} target="_blank" rel="noopener noreferrer" aria-label={`Shop ${product.title}`}
              className="min-h-[44px] px-4 text-[12px] font-bold uppercase tracking-[0.08em] inline-flex items-center" style={{ background: V2.fill, color: V2.paper }}>
              Shop
            </a>
          </>
        ) : (
          <a href={`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(item.description)}`} target="_blank" rel="noopener noreferrer"
            className="min-h-[44px] px-3 border text-[12px] font-bold inline-flex items-center gap-1" style={{ borderColor: V2.ink }}>
            <Search className="w-3.5 h-3.5" aria-hidden="true" />Search
          </a>
        )}
      </div>
    </div>
  );
}

/** "Vintage" only when the shop's own title says so; everything else is plain secondhand. */
const usedTag = (x: CatalogProduct) => (x.secondhand?.vintage ? "Vintage" : "Secondhand");
const shipText = (x: CatalogProduct) => {
  const s = x.secondhand;
  if (!s || s.shipping === null) return "+ shipping";
  return s.shipping === 0 ? "free shipping" : `+ ${formatPrice({ amount: Math.round(s.shipping * 100), currency: "USD" })} shipping`;
};
function UsedTag({ product, small }: { product: CatalogProduct; small?: boolean }) {
  const v = product.secondhand?.vintage;
  return <span className={`inline-block font-bold normal-case tracking-normal ${small ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-[12px]"}`} style={v ? { background: V2.vintage, color: "#FFFFFF" } : { background: V2.okBg, color: V2.okText }}>{usedTag(product)}</span>;
}

/** A real secondhand piece on the Pre-loved tab. */
function UsedCard({ product, note, on, onUse }: { product: CatalogProduct; note: string | null; on: boolean; onUse: () => void }) {
  return (
    <article className="flex gap-3.5 min-w-0">
      <img src={product.imageUrl} alt="" className="w-28 h-36 lg:w-32 lg:h-40 object-contain bg-white border flex-shrink-0" style={{ borderColor: V2.line }} loading="lazy" />
      <div className="flex-1 min-w-0 flex flex-col items-start">
        <UsedTag product={product} />
        <h3 className="mt-1.5 text-[15px] font-bold leading-snug line-clamp-2">{product.title}</h3>
        <p className="mt-0.5 text-[14px] leading-snug" style={{ color: V2.muted }}>
          {product.merchantName}{note && <><br />{note}</>}{product.secondhand?.overseas && <><br />Ships from overseas</>}
        </p>
        <p className="mt-1.5 text-[14px]"><b className="text-[16px]">{formatPrice(product.price)}</b> <span style={{ color: V2.muted }}>{shipText(product)}</span></p>
        <div className="mt-2 flex items-center gap-4">
          <button onClick={() => !on && onUse()} aria-pressed={on} aria-label={on ? `${product.title}, in your Mixed look` : `Add ${product.title} to your look`}
            className="min-h-[44px] px-4 text-[13px] font-bold border" style={on ? { background: V2.fill, color: V2.paper, borderColor: V2.fill } : { background: V2.card, color: V2.ink, borderColor: V2.ink }}>
            {on ? "✓ In your look" : "Add to look"}
          </button>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer" aria-label={`Shop ${product.title}`} className="min-h-[44px] inline-flex items-center text-[14px] font-bold underline underline-offset-4" style={{ color: V2.ink }}>Shop</a>
        </div>
      </div>
    </article>
  );
}

/** One option for a piece, like a product tile: photo, brand, name, price, and add / in your look. */
function OptionCard({ product, on, onUse }: { product: CatalogProduct; on: boolean; onUse: () => void }) {
  return (
    <div className="flex flex-col">
      <img src={product.imageUrl} alt="" className="w-full aspect-[4/5] object-cover bg-white border" style={{ borderColor: on ? V2.ink : V2.line, borderWidth: on ? 2 : 1 }} loading="lazy" />
      {product.secondhand && <span className="mt-2"><UsedTag product={product} small /></span>}
      {product.merchantName && <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] mt-2 truncate" style={{ color: V2.muted }}>{product.merchantName}</span>}
      <span className="block text-[13px] leading-snug mt-0.5 line-clamp-2">{product.title}</span>
      <span className="block text-[14px] font-bold mt-0.5">{formatPrice(product.price)}</span>
      <button onClick={() => !on && onUse()} aria-pressed={on} aria-label={on ? `${product.title}, in your look` : `Use ${product.title}`}
        className="mt-2 self-start min-h-[44px] px-4 text-[12px] font-bold border"
        style={on ? { background: V2.fill, color: V2.paper, borderColor: V2.fill } : { background: V2.card, color: V2.ink, borderColor: V2.ink }}>
        {on ? "✓ In your look" : "Add to look"}
      </button>
    </div>
  );
}
