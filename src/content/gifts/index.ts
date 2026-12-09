// Gift guide (/gifts, Dec 9, 2026): three cards of real gifts, a little vintage and a little new. A dated editorial
// snapshot like the Looks (not a live product source). No AI calls. Crawler HTML is built by ./staticHtml.ts.
import type { LookPiece } from "../looks/types";

export type GiftGuide = {
  /** Anchor on /gifts and the image folder in public/images/gifts/<id>/ */
  id: string;
  title: string;
  intro: string;
  coverAlt: string;
  gifts: LookPiece[];
};

export const GIFTS_META = {
  path: "/gifts",
  eyebrow: "Gift guide",
  heading: "Gifts, a little vintage",
  intro: "Real gifts at three budgets, a little vintage and a little new. Every shop, price and link is listed, and every piece ships from the US.",
  title: "Vintage and new gifts under $15, $40 and $100 | MatchMyStyle",
  description: "Holiday gifts at three budgets: stocking stuffers under $15, gifts under $40 and one good vintage thing under $100. Every piece linked.",
  published: "2026-12-09", modified: "2026-12-09", checked: "2026-12-09",
};

export const gifts: GiftGuide[] = [
  {
    id: "stocking-stuffers-under-15", title: "Stocking stuffers, all under $15",
    intro: "Small things that still feel special: cashmere-blend socks, a velvet bow, silk scrunchies and two little vintage finds.",
    coverAlt: "Flat lay of snowflake socks, a charcoal velvet bow, three silk scrunchies, a blue flower brooch, a gold safety pin and pearl drop earrings",
    gifts: [
      { img: "socks", name: "Snowflake Fair Isle cashmere-blend socks", shop: "MeMoi", price: 14, url: "https://memoi.com/products/flake-fairisle-cashmere-crew" },
      { img: "bow", name: "Velvet bow barrette, charcoal", shop: "SWANS", price: 8.63, url: "https://swansmartshop.com/products/large-velvet-bow-hair-barrette-clips-girls-teens-women" },
      { img: "scrunchies", name: "Silk scrunchie set, three tinies", shop: "HoneyLux", price: 13.97, url: "https://honeylux.co/products/tinies-silk-scrunchie-set-black-champagne-pink" },
      { img: "brooch", name: "Avon flower cluster brooch", shop: "Oddly Darling Vintage", price: 8, vintage: "US", details: "Blue enamel flowers with rhinestones.", url: "https://www.oddlydarlingvintage.com/products/avon-vintage-floral-cluster-brooch-pin" },
      { img: "pin", name: "Czech gold safety pin, 3.25\"", shop: "Mood Fabrics", price: 2.74, vintage: "US", details: "For a scarf, a kilt or a cardigan.", url: "https://www.moodfabrics.com/products/vintage-czech-gold-large-decorative-safety-pin-3-25-421442" },
      { img: "earrings", name: "Pearl drop earrings, gold", shop: "Fashion Nova", price: 5.99, url: "https://www.fashionnova.com/products/closer-to-you-pearl-drop-earrings-fncolorname-gold" },
    ],
  },
  {
    id: "gifts-under-40", title: "Gifts under $40, a little vintage",
    intro: "Accessories that make any outfit look finished. Five of the eight are under $20.",
    coverAlt: "Flat lay of a yellow Givenchy silk scarf, camel leather gloves, a black beret, a gold bow brooch, a leather card holder, a tortoise claw clip, silver hoops and a silver cuff",
    gifts: [
      { img: "scarf", name: "Givenchy silk scarf, yellow", shop: "Nostalgia 2 Now", price: 15, vintage: "US", url: "https://nostalgia2now.com/products/givenchy-yellow-black-white-scarf" },
      { img: "brooch", name: "1960s BSK gold bow brooch", shop: "The Repeat Boutique", price: 30, vintage: "US", details: "Signed, with rhinestones.", url: "https://therepeatboutique.myshopify.com/products/vtg-bsk-signed-gold-tone-asymmetrical-bow-brooch-rhinestone-ribbon-pin-1960s" },
      { img: "gloves", name: "Cashmere-lined leather gloves, camel", shop: "Phenix via ShopSimon", price: 38.99, url: "https://shop.simon.com/products/phenix-bow-cashmere-lined-leather-gloves-3" },
      { img: "beret", name: "Wool beret, black", shop: "Village Hat Shop", price: 14.95, url: "https://www.villagehatshop.com/products/wool-fashion-beret" },
      { img: "cardholder", name: "Leather card holder, cinnamon", shop: "PEGAI", price: 17.58, url: "https://www.tannerleatherstein.com/products/leather-card-holder-cinnamon-seline" },
      { img: "clip", name: "Tortoise claw clip, large", shop: "Teleties", price: 14.99, url: "https://www.teleties.com/products/tortoise-large-clip" },
      { img: "hoops", name: "Mini chunky hoops, silver", shop: "Melody Ehsani", price: 25, url: "https://melodyehsani.com/products/silver-mini-chunky-hoops" },
      { img: "cuff", name: "Hammered silver cuff", shop: "Kabbuh", price: 15, url: "https://www.kabbuhworld.com/products/hammered-statement-cuff-bracelet" },
    ],
  },
  {
    id: "one-good-thing-under-100", title: "One good thing, under $100",
    intro: "For when you'd rather give one great piece. All three are vintage, so each one is the only one.",
    coverAlt: "Flat lay of a pink cashmere sweater, a winter white cashmere cardigan with gold buttons and a tan leather Coach bag",
    gifts: [
      { img: "cashmere", name: "Queen of Scots cashmere sweater, pink", shop: "MST Goods", size: "L/XL", price: 95, vintage: "US", details: "100% cashmere. Listed in excellent condition.", url: "https://mstgoods.com/products/vintage-top-new-queen-of-scots-100-cashmere-pullover-sweater-pink-l-xl" },
      { img: "cardigan", name: "80s Burberrys cashmere cardigan", shop: "Rusty Zipper", price: 78, vintage: "US", details: "Winter white, gold buttons. Made by Ballantyne.", url: "https://www.rustyzipper.com/products/319629" },
      { img: "bag", name: "Coach tan leather bag", shop: "Holy Thrift", price: 78, vintage: "US", details: "Crossbody or shoulder. 9\" by 13\".", url: "https://holythrift.com/products/coach-tan-leather-convertible-crossbody-shoulder-bag" },
    ],
  },
];

export const giftImg = (g: GiftGuide, file: string) => `/images/gifts/${g.id}/${file}`;
/** "6 gifts from $2.74 to $14" */
export const giftRange = (g: GiftGuide) => {
  const p = g.gifts.map((x) => x.price);
  const m = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
  return `${g.gifts.length} gifts from ${m(Math.min(...p))} to ${m(Math.max(...p))}`;
};
