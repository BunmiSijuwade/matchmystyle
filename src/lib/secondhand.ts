import type { DetectedItem } from "@/contexts/AnalysisContext";
import { majorAmount, type CatalogProduct } from "@/lib/shopCatalog";
import { rankMatches, scoreMatch } from "@/lib/rankMatches";

// Plain word rules for real secondhand matches (Dec 8, 2026). No AI call. They read what a shop wrote, so they're
// strict: a piece that can't be checked is left out, and the resale search links stay for anything with no match.
// Background: the project doc claude/vintage-matches-research.md.

/** Dearer secondhand pieces are mostly designer resale we can't vouch for. */
export const SECONDHAND_MAX = 500;
/** Lowest rankMatches score shown: about "right kind of item, right color". */
const MIN_SCORE = 6;
const PER_PIECE = 3;
/** A secondhand piece may score this much below the new one and still be swapped in. */
const SWAP_TOLERANCE = 2;
export const MAX_SWAPS = 2;

/** Labels that get faked, from shops we can't check. */
const LUXURY = /\b(chanel|louis vuitton|lv|gucci|herm[eè]s|prada|dior|burberry|fendi|balenciaga|c[eé]line|saint laurent|ysl|givenchy|versace|bottega|goyard|valentino|miu miu|loewe|cartier|rolex|tiffany|van cleef|bvlgari|alexander mcqueen|balmain|off-white|moncler|canada goose|christian louboutin|louboutin|jimmy choo|manolo blahnik|chrome hearts|double g)\b/i;
const NOT_WOMENS = /\b(men'?s|mens|boys?|boy's|girls?|girl's|kids?|toddlers?|baby|youth|doll)\b/i;
const FAULTY = /\b(open[- ]box|broken|damaged?|for parts|as[- ]is|peeling|stained|ripped|missing|replica|inspired|dupe|look-?alike)\b/i;
const FAULTY_TEXT = /\b(bundle|wholesale|grade:? ?[cd]\b|poor condition|significant signs? of wear|for parts|replica)/i;
const VINTAGE = /\b(vintage|antique|deadstock|y2k|19[2-9]\d('?s)?|['’]?[2-9]0['’]?s)\b/i;

type Band = number;
const LETTERS: Record<string, Band> = { xxs: 0, xs: 1, s: 2, m: 3, l: 4, xl: 5, "1x": 5.5, "1xl": 5.5, xxl: 6, "2x": 6, "2xl": 6, xxxl: 7, "3x": 7, "3xl": 7, "4x": 8, "4xl": 8 };
const LETTER_NAMES = ["XXS", "XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];
/** US women's number to a letter: 4-6 is S, 8-10 is M, 12-14 is L, 16 is XL, 18-20 is 2XL. */
const band = (us: number): Band => (us < 0 ? 0 : us <= 2 ? 1 : us <= 6 ? 2 : us <= 10 ? 3 : us <= 14 ? 4 : us <= 16 ? 5 : us <= 20 ? 6 : us <= 24 ? 7 : 8);
const WORDS: [RegExp, string][] = [
  [/\b(xx-?large|double extra large)\b/i, "2xl"], [/\b(x-?large|extra large)\b/i, "xl"], [/\b(x-?small|extra small)\b/i, "xs"],
  [/\bsmall\b/i, "s"], [/\bmedium\b/i, "m"], [/\blarge\b/i, "l"],
];
const LETTER = "xxxl|xxl|xxs|xs|xl|[1-4]xl?|s|m|l";

type ReadSize = { value: number; label: string };

/** Clothing size written in some text, as a letter band. UK sizes become US. Waist alone is never read as a size. */
function clothingSize(t: string): ReadSize | null {
  let m = t.match(/\bUK\s?(\d{1,2})\b/i);
  if (m) { const us = Number(m[1]) - 4; return us >= -4 ? { value: band(us), label: `${LETTER_NAMES[Math.floor(band(us))]}, about US ${Math.max(us, 0)}` } : null; }
  m = t.match(/\bUS\s?(?:size\s?)?(\d{1,2})\b/i);
  if (m) return { value: band(Number(m[1])), label: `US ${m[1]}` };
  for (const [re, k] of WORDS) if (re.test(t)) return { value: LETTERS[k], label: k.toUpperCase() };
  m = t.match(new RegExp(`\\b(?:size|sz\\.?|fits(?: like)?|tagged)\\W{0,3}(?:women'?s\\W{0,2})?(${LETTER})\\b(?!['’])`, "i"))
    ?? t.match(new RegExp(`(?:women'?s|womens|[,|(/-])\\s*(${LETTER})\\)?\\s*$`, "i"));
  if (m) return { value: LETTERS[m[1].toLowerCase()], label: m[1].toUpperCase() };
  return null;
}

/** A number size with no country on it ("Size 14") could be UK or US, so it's shown but never called a fit. */
const bareNumber = (t: string) => t.match(/\b(?:size|sz\.?)\W{0,3}(\d{1,2})\b/i)?.[1] ?? null;

function shoeSize(t: string): ReadSize | null {
  let m = t.match(/\b(?:eu|eur|it|fr)\s?(3[4-9]|4[0-3])(\.5)?\b/i) ?? t.match(/\b(?:size|sz\.?)\W{0,3}(3[4-9]|4[0-3])(\.5)?\b/i);
  if (m) { const us = Number(m[1]) + (m[2] ? 0.5 : 0) - 30.5; return { value: us, label: `EU ${m[1]}${m[2] ?? ""}, about US ${us}` }; }
  m = t.match(/\bUK\s?(\d{1,2}(?:\.5)?)\b/i);
  if (m) return { value: Number(m[1]) + 2, label: `About US ${Number(m[1]) + 2}` };
  m = t.match(/\b(?:size|sz\.?|shoes?|us|women'?s)\W{0,3}(\d{1,2}(?:\.5)?)\s?[a-d]?\b/i);
  return m && Number(m[1]) >= 4 && Number(m[1]) <= 14 ? { value: Number(m[1]), label: `US ${m[1]}` } : null;
}

export type SizeKind = "shoes" | "clothes" | null;

/** The size a listing gives: its size option first, then the title, then the description. */
export function readSize(p: CatalogProduct, kind: SizeKind): ReadSize | { value: null; label: string | null } {
  if (!kind) return { value: null, label: null };
  const option = p.match?.sizes?.length === 1 ? p.match.sizes[0] : "";
  const texts = [option && `size ${option}`, p.title, p.match?.text ?? ""].filter(Boolean);
  for (const t of texts) {
    const got = kind === "shoes" ? shoeSize(t) : clothingSize(t);
    if (got) return got;
  }
  const n = kind === "clothes" ? texts.map(bareNumber).find(Boolean) : null;
  return { value: null, label: n ? `Tagged ${n}` : null };
}

/** true / false when the listing's size can be compared with the shopper's, null when it can't. */
export function secondhandFits(p: CatalogProduct, kind: SizeKind, want: string | null): boolean | null {
  if (!kind) return true;
  const { value: got, label } = readSize(p, kind);
  if (!want) return null;
  const w = want.trim().toLowerCase();
  if (kind === "shoes") return got !== null && /^\d/.test(w) ? Math.abs(Number(w) - got) < 0.01 : null;
  const wanted = LETTERS[w === "xl+" ? "xl" : w] ?? (/^\d{1,2}$/.test(w) ? band(Number(w)) : null);
  if (got === null) {
    // A plain number that's wrong read as US and as UK is a wrong size. Otherwise it stays unknown.
    const n = label ? Number(label.replace("Tagged ", "")) : NaN;
    return wanted !== null && n <= 24 && ![n, n - 4].some((us) => Math.abs(band(us) - wanted) < 0.6) ? false : null;
  }
  return wanted === null ? null : Math.abs(wanted - got) < 0.6;
}

/** Why a listing is left out, or null when it's fine. */
export function rejectSecondhand(p: CatalogProduct): string | null {
  // The search asked for secondhand, but only trust a listing that says so itself: an older copy of the search
  // function ignores the filter and would send new products.
  if (!p.match?.condition?.includes("secondhand")) return "not marked secondhand";
  if ((p.match.sizes?.length ?? 0) > 1) return "several sizes, so not one of a kind";
  if (LUXURY.test(`${p.title} ${p.merchantName ?? ""}`)) return "luxury label we can't verify";
  if (NOT_WOMENS.test(p.title.replace(/\bwomen'?s\b/gi, ""))) return "not women's";
  if (FAULTY.test(p.title) || FAULTY_TEXT.test(p.match.text ?? "")) return "faulty, a copy or a bundle";
  if (majorAmount(p.price) > SECONDHAND_MAX) return "over the price limit";
  return null;
}

/** Best secondhand matches for a piece, right size first. Wrong sizes are dropped; unknown sizes are kept but marked. */
export function pickSecondhand(item: DetectedItem, products: CatalogProduct[], kind: SizeKind, size: string | null): CatalogProduct[] {
  const seen = new Set<string>();
  const ok = products.flatMap((p) => {
    if (seen.has(p.productUrl) || seen.has(p.imageUrl)) return [];
    seen.add(p.productUrl); seen.add(p.imageUrl);
    if (rejectSecondhand(p)) return [];
    const fits = secondhandFits(p, kind, size);
    const score = scoreMatch(item, p, null);
    if (fits === false || score === null || score < MIN_SCORE) return [];
    return [{ ...p, score, secondhand: { vintage: VINTAGE.test(p.title), size: readSize(p, kind).label, fits: fits === true, shipping: p.match?.shipping?.amount ?? null, overseas: !!p.match?.shipping?.overseas } }];
  });
  const best = (list: CatalogProduct[]) => rankMatches(item, list, null, PER_PIECE);
  return [...best(ok.filter((p) => p.secondhand.fits)), ...best(ok.filter((p) => !p.secondhand.fits))]
    .slice(0, PER_PIECE).map(({ match: _match, ...p }) => p);
}

/** Price plus the shipping the shop quotes. Unknown shipping counts as nothing. */
export const landed = (p: CatalogProduct) => majorAmount(p.price) + (p.secondhand?.shipping ?? 0);

/** "A little vintage, a little new": which pieces to swap for a secondhand one, at most two. Only a piece in the
 *  right size, with a shipping quote, that costs no more than the new one once shipped, and isn't clearly a worse match. */
export function chooseSwaps(pieces: { id: string; fresh: CatalogProduct | null; secondhand: CatalogProduct[] }[]): Record<string, CatalogProduct> {
  const swaps = pieces.flatMap(({ id, fresh, secondhand }) => {
    const p = secondhand.find((x) => x.secondhand?.fits && x.secondhand.shipping !== null && (!fresh || landed(x) <= majorAmount(fresh.price)));
    if (!p) return [];
    const gain = (p.score ?? 0) - (fresh?.score ?? 0);
    return fresh && gain < -SWAP_TOLERANCE ? [] : [{ id, p, gain }];
  });
  return Object.fromEntries(swaps.sort((a, b) => b.gain - a.gain).slice(0, MAX_SWAPS).map((s) => [s.id, s.p]));
}
