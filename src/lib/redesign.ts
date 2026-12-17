// Redesign switch. The redesign is the default for everyone (Nov 10, 2026). ?redesign=0 switches back to the
// previous design (remembered in this browser) and ?redesign=1 returns to the redesign. Remove this file, the
// old screens and the checks that call it once nobody needs the way back.

const KEY = "mms_redesign";
const FONT_ID = "mms-redesign-font";

export function isRedesign(search: string = typeof window !== "undefined" ? window.location.search : ""): boolean {
  try {
    const flag = new URLSearchParams(search).get("redesign");
    if (flag === "1") localStorage.removeItem(KEY);
    if (flag === "0") localStorage.setItem(KEY, "0");
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

/** Loads the redesign's fonts (Archivo for headlines, Newsreader for serif accents) once, only for people who have the redesign on. */
export function loadRedesignFont() {
  if (typeof document === "undefined" || document.getElementById(FONT_ID)) return;
  const link = document.createElement("link");
  link.id = FONT_ID;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap";
  document.head.appendChild(link);
}

/** Redesign colors (Dec 8, 2026, "Green and caramel"): brown text on white, bottle green buttons and accents, sage
 * panels, and caramel for the one dark band on a page. Red is a small accent only, never a surface for text.
 * Text pairs pass WCAG AA; see the numbers in src/test/theme-contrast.test.ts. Headlines use Archivo at an extended
 * width (font-stretch in index.css), standing in for Akzidenz-Grotesk Extended. */
export const V2 = {
  paper: "#FFFFFF",
  card: "#FFFFFF",
  ink: "#4A2E1D",
  muted: "#654C3A",
  line: "#D3CDBD",
  sand: "#D5E0CC",
  fill: "#1C4A36",
  accent: "#1C4A36",
  caramel: "#8F5F3C",
  onCaramel: "#FBF3E8",
  gold: "#8F5F3C",
  red: "#FA283C",
  redInk: "#D11A2E",
  blush: "#E8EDF2",
  /** The playful accent: the price sticker on the look board. White text on it passes AA. */
  cobalt: "#2E4FA3",
  vintage: "#157A3B",
  okBg: "#E4ECDD",
  okText: "#0F5E2C",
  warnText: "#4A2E1D",
  display: 'Archivo, Manrope, sans-serif',
  serif: 'Newsreader, Georgia, serif',
} as const;
