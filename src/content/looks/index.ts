// Every shoppable look, newest first. Routes, page tags, /looks, the Home section and the static HTML all read this
// list, so adding a look means adding it here (plus images, public/sitemap.xml and public/llms.txt).
// Relative imports only: vite.config.ts loads this at build time.
import { atEase, brownAndBlue, leftBank, littleOffLook, stripesFlowers } from "./data";
import type { ShopLook } from "./types";

export const looks: ShopLook[] = [leftBank, brownAndBlue, atEase, stripesFlowers, littleOffLook];

/** /looks shows the 12 newest: 3 up top, then up to 9. Older looks leave the page but keep their own address. */
export const newest = looks.slice(0, 3);
export const recent = looks.slice(3, 12);

/** The next three looks in the list, wrapping round, so every look is always linked from another one. */
export const moreLooks = (slug: string) => {
  const i = looks.findIndex((l) => l.slug === slug);
  return [...looks.slice(i + 1), ...looks.slice(0, i)].slice(0, 3);
};

export const LOOKS_META = {
  title: "Outfit ideas to shop, new and vintage | MatchMyStyle",
  description: "Full outfits you can shop piece by piece, mixing vintage finds with new. Every look lists the shops, sizes, prices and the total, plus size included.",
  heading: "Looks",
  intro: "Full outfits to shop piece by piece, vintage mixed with new. Each one lists every shop, size and price, and what the whole look costs.",
};
