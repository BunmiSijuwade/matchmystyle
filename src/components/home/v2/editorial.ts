// Home page look (Nov 17, 2026): white page, brown ink, square corners, Newsreader serif headlines,
// green buttons and accents, sage panels and one caramel band (colors changed Dec 8, 2026, matches src/lib/redesign.ts). Body text stays in the site's Manrope.
// The serif loads only on Home.

const FONT_ID = "mms-home-serif";

export function loadHomeSerif() {
  if (typeof document === "undefined" || document.getElementById(FONT_ID)) return;
  const link = document.createElement("link");
  link.id = FONT_ID;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400;1,6..72,500&display=swap";
  document.head.appendChild(link);
}

/** Text pairs pass WCAG AA on white: ink 16.9:1, muted/body 7.3:1, accent 5.8:1, error 5.4:1. */
export const ED = {
  page: "#FFFFFF",
  band: "#D5E0CC",
  ink: "#4A2E1D",
  muted: "#654C3A",
  body: "#654C3A",
  hair: "#D3CDBD",
  fill: "#1C4A36",
  accent: "#1C4A36",
  /** The caramel band. White text only (5.4:1). */
  caramel: "#8F5F3C",
  /** Neutral behind product pictures, the same stone as the Look covers. */
  stone: "#EFECE6",
  error: "#D11A2E",
  serif: 'Newsreader, Georgia, serif',
} as const;

export const caps = "uppercase tracking-[0.14em]";
