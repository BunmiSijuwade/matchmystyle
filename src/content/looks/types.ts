// Shapes and small helpers for the Looks pages. No "@/" imports: vite.config.ts loads this at build time.
import { conciergeHref } from "../journal/types";

export type LookPiece = {
  /** Image name in public/images/looks/<slug>/<img>.webp */
  img: string;
  name: string; shop: string; price: number; url: string;
  /** Shown as is, in US sizes. Left out for bags and jewelry. */
  size?: string;
  /** Measurements and flaws from the shop's own listing. */
  details?: string;
  /** Secondhand, one of a kind, and where it ships from. */
  vintage?: "UK" | "Canada" | "US";
  /** Puts the piece on the Home rail: garment length in cm for scale, and the size of <img>-rail.webp (a cutout).
   *  set 1 (default) is the coats and jackets everyone sees; set 2 slides in after them on desktop. */
  rail?: { cm: number; w: number; h: number; set?: 2 };
  /** Set when a piece sells: strikes the price and offers "Find similar". */
  sold?: boolean;
};

/** An "Out on the Rail" picture: public/images/looks/<slug>/scene.webp (1200x1500, see-through sky), scene-720.webp and og-scene.jpg. */
export type LookScene = {
  /** Sky color, taken from a color in the outfit, and the text color that reads on it. */
  sky: string; ink: string;
  alt: string;
  /** Flat lay shown under the piece list. Defaults to cover.webp. */
  flat?: string;
  /** By piece image name, in percent of the picture: the tap area (left, top, width, height) and the tag (center, top). */
  spots: Record<string, { box: [number, number, number, number]; tag: [number, number] }>;
};

export type ShopLook = {
  slug: string; title: string; seoTitle: string; description: string;
  /** Short label for cards, e.g. "Plus, 2XL" or "US 8 to 10". */
  sizes: string; plus?: boolean;
  published: string; modified: string;
  /** Date every price and link was last checked (ISO). */
  checked: string;
  coverAlt: string;
  /** The answer first: what the outfit is, in one short paragraph. */
  intro: string;
  how: { heading: string; tips: string[] };
  faq: { q: string; a: string }[];
  /** Concierge request for "Restyle it". Max 300 chars. One AI plan per click, under the existing limits. */
  prompt: string;
  related?: { href: string; label: string };
  keywords: string[];
  pieces: LookPiece[];
  /** Looks with a scene rotate on Home and get a tappable picture on their page. */
  scene?: LookScene;
};

export const SHIPPING_NOTE = "Shipping and import duties aren't included.";

export const lookPath = (l: ShopLook) => `/looks/${l.slug}`;
export const lookImg = (l: ShopLook, name: string) => `/images/looks/${l.slug}/${name}`;
export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
/** Short tag on a scene: "Vintage, $46", "New, $76" or "Sold". */
export const pieceTag = (p: LookPiece) => p.sold ? "Sold" : `${p.vintage ? "Vintage" : "New"}, ${money(p.price)}`;
/** The picture used in link previews. */
export const lookOg = (l: ShopLook) => lookImg(l, l.scene ? "og-scene.jpg" : "og.jpg");
const sum = (ps: LookPiece[]) => money(Math.round(ps.reduce((n, p) => n + p.price * 100, 0)) / 100);
export const lookTotal = (l: ShopLook) => sum(l.pieces);
/** Every look is a little vintage, a little new: the two groups its page lists, each with its own subtotal. */
export const lookGroups = (l: ShopLook) => [
  { title: "A little vintage", pieces: l.pieces.filter((p) => p.vintage) },
  { title: "A little new", pieces: l.pieces.filter((p) => !p.vintage) },
].map((g) => ({ ...g, total: sum(g.pieces) }));
/** "3 vintage, 3 new" */
export const lookMix = (l: ShopLook) => { const v = l.pieces.filter((p) => p.vintage).length; return `${v} vintage, ${l.pieces.length - v} new`; };
export const similarHref = (p: LookPiece) => conciergeHref(`Find me something like this: ${p.name}${p.size ? `, ${p.size}` : ""}`);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "2026-12-08" to "December 8, 2026", with no time zone to shift the day. */
export const longDate = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };

const list = (xs: string[]) => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

/** The look's own questions plus cost and shipping, worked out from the pieces so they can't drift from the prices. */
export function lookFaq(l: ShopLook) {
  const vintage = l.pieces.filter((p) => p.vintage);
  const sold = l.pieces.filter((p) => p.sold);
  const places = [...new Set(vintage.map((p) => ({ UK: "the UK", Canada: "Canada", US: "the US" } as const)[p.vintage!]))];
  return [
    { q: "How much does this outfit cost?", a: `${lookTotal(l)} for all ${l.pieces.length} pieces, at the prices we checked on ${longDate(l.checked)}. ${SHIPPING_NOTE}${sold.length ? ` Since then, ${sold.length === 1 ? "one piece has" : `${sold.length} pieces have`} sold.` : ""}` },
    ...l.faq,
    ...(vintage.length ? [{ q: "Which pieces are vintage, and do they ship to the US?", a: `${list(vintage.map((p) => `${p.name} (${p.shop})`))}. ${vintage.length === 1 ? "It ships" : "They ship"} from ${list(places)}, so check shipping and duties at checkout. Vintage is one of a kind: when it sells, it's gone. Check the measurements on the shop's page before you buy.` }] : []),
  ];
}
