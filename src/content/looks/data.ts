// The launch looks (Dec 8, 2026). Dated editorial snapshots of real products: prices, sizes, measurements and flaws
// come from each shop's own page on the `checked` date. Never feed these into Results, the Concierge or MCP tools.
import type { ShopLook } from "./types";

const DAY = { published: "2026-12-08", modified: "2026-12-08", checked: "2026-12-08" };
const MH = "https://messinahembry.com/products/";

export const leftBank: ShopLook = {
  ...DAY,
  slug: "left-bank-louder", title: "Left Bank, louder",
  seoTitle: "French girl outfit with prints and vintage leather | MatchMyStyle",
  description: "French girl style minus the beige: a vintage leather coat, a geometric turtleneck and a patchwork skirt. Every piece linked, with prices and sizes.",
  sizes: "About US 8 to 10",
  coverAlt: "Flat lay of a brown leather coat, geometric turtleneck, brown patchwork pleated skirt, burgundy croc bag, dark red slingbacks and pearl drop earrings",
  intro: "French girl style, minus the beige. A long brown vintage leather coat goes over two prints: a geometric turtleneck and a patchwork pleated skirt. Dark red slingbacks, a burgundy bag and pearl earrings finish it.",
  how: { heading: "How to wear two prints together", tips: [
    "Keep them in one color family. Here both prints are built on brown.",
    "Mix the shapes. The sweater is a neat grid, the skirt is loose and busy.",
    "Put something plain on top. The leather coat gives your eye a place to rest.",
  ] },
  faq: [{ q: "How do you do French girl style without neutrals?", a: "Keep the easy shapes (a long coat, a fitted knit, a midi skirt, low-key jewelry) and swap the beige for print and deep color. Brown and burgundy do the job black and cream usually do." }],
  prompt: "Build me a French girl look with prints: long brown leather coat, geometric turtleneck, brown patchwork pleated midi skirt, dark red suede slingbacks, burgundy shoulder bag, pearl drop earrings",
  keywords: ["french girl style", "print mixing", "vintage leather coat outfit", "patchwork skirt outfit"],
  pieces: [
    { img: "coat", rail: { cm: 102, w: 551, h: 720 }, name: "Brown leather coat", shop: "Messina Hembry", size: "About US 10", price: 49, vintage: "UK", details: "Chest 40\", length 40\". Fair used condition, with a small damaged area on the front.", url: `${MH}vintage-womens-leather-coat-uk-14-medium-brown-11` },
    { img: "turtleneck", name: "Geometric turtleneck", shop: "Messina Hembry", size: "About US 8", price: 19, vintage: "UK", details: "Chest 36\", length 23\".", url: `${MH}vintage-womens-turtle-neck-jumper-sweater-uk-12-medium-brown-geometric` },
    { img: "skirt", name: "Brown patchwork skirt", shop: "Messina Hembry", size: "Medium", price: 7, vintage: "UK", details: "Waist 30\", length 29\".", url: `${MH}vintage-womens-pleated-skirt-medium-w30-brown-patchwork-cotton` },
    { img: "slingbacks", name: "Pearla suede slingbacks", shop: "Nine West", size: "US 5 to 12", price: 59.99, url: "https://ninewest.com/products/pearla-slingback-pumps-in-dark-red-suede-fnw-n-pearla-dre01" },
    { img: "bag", name: "Croc-embossed shoulder bag", shop: "Fashion Nova", price: 22.99, url: "https://www.fashionnova.com/products/had-a-feeling-embossed-croc-faux-leather-shoulder-bag-fncolorname-burgundy" },
    { img: "earrings", name: "Lydia pearl drop earrings", shop: "Canvas Style", price: 28, url: "https://canvasstyle.com/products/lydia-baroque-pearl-drop-earrings-in-ivory" },
  ],
};

export const brownAndBlue: ShopLook = {
  ...DAY,
  slug: "brown-and-blue-outfit", title: "Brown and blue, obviously",
  seoTitle: "Brown and blue outfit: how to wear it | MatchMyStyle",
  description: "A brown and blue outfit that works: camel vintage wool coat, bright blue silk blouse, brown barrel pants and brown and blue Adidas. Every piece linked.",
  sizes: "Medium, about US 10",
  coverAlt: "Flat lay of a camel double-breasted wool coat, bright blue draped silk blouse, dark brown barrel pants, brown and blue Adidas Tokyo sneakers, brown bag and silver drop earrings",
  intro: "Yes, brown and blue go together. Here a bright blue vintage silk blouse sits between a camel wool coat and dark brown barrel pants, and brown Adidas with pale blue stripes tie the two colors together.",
  how: { heading: "How to wear brown and blue together", tips: [
    "Let one color lead. Brown does most of the work here and blue gets one big piece.",
    "Go bright with the blue. A strong blue looks chosen next to brown.",
    "Repeat both colors once more, low down. The sneakers do that.",
  ] },
  faq: [{ q: "What shoes go with a brown and blue outfit?", a: "Brown shoes are the easy answer. Brown sneakers with a blue stripe, like the Adidas Tokyo here, pick up both colors and keep the silk and wool from feeling too dressed up." }],
  prompt: "Build me a brown and blue look: camel double-breasted wool coat, bright blue silk blouse, dark brown barrel pants, brown and blue retro sneakers, brown leather bag, silver drop earrings",
  keywords: ["brown and blue outfit", "camel coat outfit", "barrel pants outfit", "blue silk blouse"],
  pieces: [
    { img: "coat", rail: { cm: 92, w: 560, h: 614 }, name: "Double-breasted wool coat", shop: "Messina Hembry", size: "About US 10", price: 46, vintage: "UK", details: "Chest 42\", length 36\".", url: `${MH}vintage-womens-double-breasted-coat-uk-14-medium-beige-wool` },
    { img: "blouse", rail: { cm: 64, w: 560, h: 444, set: 2 }, name: "Draped silk blouse", shop: "Messina Hembry", size: "Medium", price: 16, vintage: "UK", details: "Oversized: chest 46\", length 23\". Mark on the front.", url: `${MH}vintage-womens-long-sleeve-oversized-blouse-top-it-42-medium-blue-silk` },
    { img: "pants", name: "Brown barrel pants, unisex", shop: "Rovaday", size: "M to XXL", price: 76, url: "https://rovaday.com/products/wide-leg-barrel-pants-brown-pants-for-women-men" },
    { img: "sneakers", name: "Adidas Tokyo, brown and blue", shop: "Shoebacca", size: "US 5 to 12", price: 74.95, url: "https://www.shoebacca.com/products/tokyo-shoes-sb1158-ih3992" },
    { img: "bag", name: "Reece bag, brown", shop: "Steve Madden", price: 69.99, url: "https://www.stevemadden.com/products/dt628315-brown" },
    { img: "earrings", name: "Silver drop earrings", shop: "Orelia", price: 14, details: "Ships from London.", url: "https://orelia.com/products/polished-statement-mix-drop-earrings-silver" },
  ],
};

export const atEase: ShopLook = {
  ...DAY,
  slug: "napoleon-jacket-outfit", title: "At ease. Sort of.",
  seoTitle: "Napoleon jacket outfit with a denim maxi skirt | MatchMyStyle",
  description: "How to wear a Napoleon jacket without the costume: a yellow cable knit, a 90s denim maxi skirt and lace-up boots. Every piece linked, with prices and sizes.",
  sizes: "Small to Medium",
  coverAlt: "Flat lay of a brown Napoleon jacket with gold buttons, yellow cable knit turtleneck, denim maxi skirt, black lace-up heeled boots, mustard bag and wide brown belt",
  intro: "A Napoleon jacket is a short, military-style jacket with braid and rows of metal buttons. To keep it from looking like a costume, this one goes over a slouchy yellow cable knit and a 90s denim maxi skirt, with lace-up boots and a big-buckle belt.",
  how: { heading: "How to wear a Napoleon jacket", tips: [
    "Make it the only strict thing in the outfit. Everything else can slouch.",
    "Wear it open over something soft. The yellow knit takes the parade out of it.",
    "Go long on the bottom. A maxi skirt balances a short jacket.",
  ] },
  faq: [{ q: "What do you wear under a Napoleon jacket?", a: "Something soft and plain in shape, like a cable knit or a tee. The jacket already has the buttons and braid. A color that's nowhere near uniform, like this yellow, makes it feel like yours." }],
  prompt: "Build me a look around a brown Napoleon military jacket: yellow cable knit turtleneck, denim maxi skirt, black lace-up heeled boots, mustard bag, wide brown belt with a big gold buckle",
  keywords: ["napoleon jacket outfit", "military jacket outfit", "denim maxi skirt outfit", "yellow sweater outfit"],
  pieces: [
    { img: "jacket", rail: { cm: 62, w: 560, h: 517 }, name: "Napoleon jacket", shop: "Asertiva Boutique", size: "S to L", price: 69.99, url: "https://asertivaboutique.com/products/napoleon-jacket" },
    { img: "turtleneck", rail: { cm: 60, w: 560, h: 507, set: 2 }, name: "Yellow cable turtleneck", shop: "Proper Vintage", size: "Fits like a Small", price: 68, vintage: "Canada", details: "Tagged Medium. Pit to pit 17\", length 22\".", url: "https://propervintagecanada.com/products/vintage-1990s-wainscot-cable-knit-turtleneck-sweater-womens-s" },
    { img: "skirt", rail: { cm: 92, w: 420, h: 728, set: 2 }, name: "90s denim maxi skirt", shop: "Rokit", size: "Medium", price: 67, vintage: "UK", details: "Waist 32\", length 36\". Slight wear.", url: "https://www.rokit.co.uk/products/vintage-1990s-faded-glory-made-in-usa-denim-maxi-skirt-m" },
    { img: "boots", name: "Ashton lace-up boots", shop: "Fashion Nova", size: "US 5.5 to 11", price: 41.99, url: "https://www.fashionnova.com/products/ashton-lace-up-boots-fncolorname-black" },
    { img: "bag", name: "Cierra bag, mustard", shop: "Steve Madden", price: 99.99, url: "https://www.stevemadden.com/products/bcierra-mustard" },
    { img: "belt", name: "Wide belt, big buckle", shop: "Jasgood", size: "Waist 23\" to 42\"", price: 26.99, url: "https://www.jasgood.com/products/jasgood-women-wide-belt-for-dresses-thick-leather-belt-with-big-gold-buckle-fashion-women-chunky-belt" },
  ],
};

export const stripesFlowers: ShopLook = {
  ...DAY,
  slug: "stripes-and-florals-plus-size", title: "Stripes, meet flowers",
  seoTitle: "Plus size outfit: stripes with florals, all 2XL | MatchMyStyle",
  description: "A plus size vintage outfit in 2XL: striped blazer, red lace-yoke shirt and floral pleated skirt, each $30 or less, with wide-width boots. Every piece linked.",
  sizes: "Plus, 2XL", plus: true,
  coverAlt: "Flat lay of a black striped blazer, red shirt with a lace yoke, multicolor floral pleated skirt, black booties, green croc top handle bag and lime flower hoop earrings",
  intro: "A plus size outfit where the clothes are all vintage and all sold as 2XL: a black striped blazer, a red shirt with a lace yoke and a floral pleated skirt, each $30 or less. The booties come in wide width.",
  how: { heading: "How to mix stripes and florals", tips: [
    "Put a solid between them. The red shirt keeps the stripes and flowers from arguing.",
    "Pull that solid from the floral. There's red in the skirt already.",
    "Keep one print quiet. Thin stripes on black sit back and let the skirt talk.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "All three are sold as 2XL, but they don't measure the same. The blazer is 52 inches at the chest, the shirt is 42 and the skirt has a 40 inch waist. The blazer and shirt are about a US 16. Go by the measurements, not the size." }],
  prompt: "Build me a plus size 2XL look mixing stripes and florals: black striped blazer, red shirt with lace detail, floral pleated midi skirt, black wide-width ankle boots, green croc top handle bag, fun hoop earrings",
  keywords: ["plus size vintage outfit", "stripes and florals", "plus size blazer outfit", "wide width boots"],
  pieces: [
    { img: "blazer", rail: { cm: 84, w: 560, h: 545 }, name: "Striped blazer", shop: "Messina Hembry", size: "2XL, about US 16", price: 30, vintage: "UK", details: "Chest 52\", length 33\".", url: `${MH}vintage-womens-double-breasted-blazer-jacket-uk-20-2xl-black-striped` },
    { img: "shirt", rail: { cm: 69, w: 560, h: 521, set: 2 }, name: "Red lace-yoke shirt", shop: "Messina Hembry", size: "2XL, about US 16", price: 17, vintage: "UK", details: "Chest 42\", length 27\". Mark on the sleeve.", url: `${MH}vintage-womens-shirt-blouse-uk-20-2xl-red` },
    { img: "skirt", name: "Pleated floral skirt", shop: "Messina Hembry", size: "2XL", price: 13, vintage: "UK", details: "Waist 40\", length 28\".", url: `${MH}vintage-womens-pleated-skirt-2xl-w40-multicoloured-floral-polyester` },
    { img: "booties", name: "Ronda wide-width booties", shop: "FazPaz", size: "US 7 to 11 wide", price: 34.95, url: "https://fazpaz.com/products/peerage-ronda-wide-width-leather-boots" },
    { img: "bag", name: "Lucia top handle bag, green croc", shop: "JW Pei", price: 99, url: "https://www.jwpei.com/products/lucia-classic-top-handbag-green-croc" },
    { img: "earrings", name: "Resin flower hoops", shop: "Perimade & Co.", price: 14.95, url: "https://www.perimade.com/products/e1477" },
  ],
};

export const littleOffLook: ShopLook = {
  ...DAY,
  slug: "pinstripe-shirt-printed-skirt", title: "A little off, on purpose",
  seoTitle: "Pinstripe shirt with a printed skirt: the outfit | MatchMyStyle",
  description: "A pinstripe shirt and a loud printed skirt, a little off on purpose, with a vintage suede jacket and loafers. Every piece linked, with prices and sizes.",
  sizes: "Small",
  coverAlt: "Flat lay of a rust suede jacket, white pinstripe shirt, printed pleated skirt in brown, red and green, burgundy loafers, olive bag and amber resin bracelet",
  intro: "A pinstripe shirt and a loud printed skirt shouldn't match, and that's the idea. A vintage suede jacket and burgundy loafers pull them together, and an olive bag and an amber bracelet pick up the skirt's colors.",
  how: { heading: "How to wear a pinstripe shirt with a printed skirt", tips: [
    "Pick a faint stripe. From a few steps back it reads as white, so the skirt has room.",
    "Take the other colors from the print. Rust, olive and burgundy are all close to the skirt.",
    "Keep the shoes serious. Loafers make the clash look meant.",
  ] },
  faq: [{ q: "Can you wear pinstripes with a print?", a: "Yes. It works best when one is much quieter than the other. Here the stripe is thin and pale and the skirt is big and busy, so they don't compete." }],
  prompt: "Build me a slightly clashing look: rust suede jacket, white pinstripe shirt, loud printed pleated midi skirt, burgundy loafers, olive bag, amber resin bracelet",
  related: { href: "/journal/a-little-off-on-purpose", label: "Read the Journal story: how to clash clothes on purpose" },
  keywords: ["pinstripe shirt outfit", "printed skirt outfit", "suede jacket outfit", "clashing prints"],
  pieces: [
    { img: "jacket", rail: { cm: 66, w: 560, h: 657 }, name: "Suede leather jacket", shop: "Messina Hembry", size: "Small", price: 52, vintage: "UK", details: "Chest 36\", length 19\". Mark on the inside.", url: `${MH}vintage-womens-suede-leather-jacket-uk-36-small-brown` },
    { img: "shirt", rail: { cm: 76, w: 560, h: 589, set: 2 }, name: "Pinstripe shirt", shop: "Rovaday", size: "S to L", price: 53, url: "https://rovaday.com/products/pinstripe-white-long-sleeve-shirt-oversized-button-front" },
    { img: "skirt", name: "Printed pleated skirt", shop: "Messina Hembry", size: "Small", price: 17, vintage: "UK", details: "Waist 26\", length 27\".", url: `${MH}vintage-womens-pleated-skirt-small-w26-multicoloured-floral-2` },
    { img: "loafers", name: "Ronie loafers", shop: "Steve Madden", size: "US 5 to 11", price: 109.95, url: "https://www.stevemadden.com/products/ronie-burgundy-eel" },
    { img: "bag", name: "Candie bag, olive", shop: "Steve Madden", price: 89.99, url: "https://www.stevemadden.com/products/bcandies-olive" },
    { img: "bracelet", name: "Amber resin bracelet", shop: "Steve Madden", price: 25, url: "https://www.stevemadden.com/products/602150-brown" },
  ],
};
