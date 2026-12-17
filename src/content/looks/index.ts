// Every shoppable look, newest first. Routes, page tags, /looks, the Home section and the static HTML all read this
// list, so adding a look means adding it here (plus images, public/sitemap.xml and public/llms.txt).
// Relative imports only: vite.config.ts loads this at build time.
import { allBlack, atEase, brocadeChristmas, brownAndBlue, fairIsleLarge, furFlared, leftBank, leopardPlaid, littleOffLook, longBlackCoat, midnightVelvet, stripesFlowers, velvetAfterDark } from "./data";
import type { ShopLook } from "./types";

export const looks: ShopLook[] = [velvetAfterDark, leopardPlaid, furFlared, longBlackCoat, brocadeChristmas, midnightVelvet, brownAndBlue, fairIsleLarge, leftBank, allBlack, atEase, stripesFlowers, littleOffLook];

/** /looks shows the 12 newest: 3 up top, then up to 9. Older looks leave the page but keep their own address. */
export const newest = looks.slice(0, 3);
export const recent = looks.slice(3, 12);

/** Home's clothing rail: up to five pieces per set from the newest looks, coats and jackets in set 1. A piece marked sold drops off by itself. */
export const railPieces = (from: ShopLook[] = looks, set: 1 | 2 = 1) => from.flatMap((look) => look.pieces.filter((p) => p.rail && (p.rail.set ?? 1) === set && !p.sold).map((piece) => ({ look, piece }))).slice(0, 5);

/** The next three looks in the list, wrapping round, so every look is always linked from another one. */
export const moreLooks = (slug: string) => {
  const i = looks.findIndex((l) => l.slug === slug);
  return [...looks.slice(i + 1), ...looks.slice(0, i)].slice(0, 3);
};

export const LOOKS_META = {
  title: "Vintage and new outfits to shop | MatchMyStyle",
  description: "A little vintage, a little new: full outfits that mix one-of-a-kind vintage with pieces you can buy new. Every shop, size and price listed, plus size too.",
  eyebrow: "Looks",
  heading: "A little vintage, a little new",
  intro: "Every look mixes one-of-a-kind vintage with pieces you can buy new. Shop it piece by piece, with every shop, size and price, and what the whole look costs.",
};
