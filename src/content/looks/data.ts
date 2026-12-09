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
  ...DAY, modified: "2026-12-09",
  slug: "brown-and-blue-outfit", title: "Brown and blue, obviously",
  seoTitle: "Brown and blue outfit: how to wear it | MatchMyStyle",
  description: "A brown and blue outfit that works: camel vintage wool coat, oversized cobalt shirt, brown barrel pants and brown and blue Adidas. Every piece linked.",
  sizes: "Medium, about US 10",
  coverAlt: "Flat lay of a camel double-breasted wool coat, oversized cobalt shirt, dark brown barrel pants, brown and blue Adidas Tokyo sneakers, brown bag and silver drop earrings",
  intro: "Yes, brown and blue go together. Here an oversized cobalt vintage shirt sits between a camel wool coat and dark brown barrel pants, and brown Adidas with pale blue stripes tie the two colors together.",
  how: { heading: "How to wear brown and blue together", tips: [
    "Let one color lead. Brown does most of the work here and blue gets one big piece.",
    "Go bright with the blue. A strong blue looks chosen next to brown.",
    "Repeat both colors once more, low down. The sneakers do that.",
  ] },
  faq: [{ q: "What shoes go with a brown and blue outfit?", a: "Brown shoes are the easy answer. Brown sneakers with a blue stripe, like the Adidas Tokyo here, pick up both colors and keep the shiny shirt and wool from feeling too dressed up." }],
  prompt: "Build me a brown and blue look: camel double-breasted wool coat, oversized cobalt shirt, dark brown barrel pants, brown and blue retro sneakers, brown leather bag, silver drop earrings",
  keywords: ["brown and blue outfit", "camel coat outfit", "barrel pants outfit", "cobalt blue shirt"],
  pieces: [
    { img: "coat", rail: { cm: 92, w: 560, h: 614 }, name: "Double-breasted wool coat", shop: "Messina Hembry", size: "About US 10", price: 46, vintage: "UK", details: "Chest 42\", length 36\".", url: `${MH}vintage-womens-double-breasted-coat-uk-14-medium-beige-wool` },
    { img: "blouse", rail: { cm: 66, w: 560, h: 459, set: 2 }, name: "Oversized cobalt shirt", shop: "Messina Hembry", size: "Labeled UK 14, worn oversized", price: 16, vintage: "UK", details: "Chest 56\", length 26\". Made in Italy.", url: `${MH}vintage-womens-oversized-shirt-blouse-uk-14-large-blue-floral-polyester` },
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

// Holiday looks (Dec 8, 2026). Same rules as above: dated snapshots, checked on the shops' own pages that day.
export const brocadeChristmas: ShopLook = {
  ...DAY, modified: "2026-12-09",
  slug: "brocade-blazer-christmas-outfit-plus-size", title: "Brocade for dinner, satin for after",
  seoTitle: "Plus size Christmas party outfit: brocade and satin | MatchMyStyle",
  description: "A plus size Christmas party outfit: a vintage gold lace blazer, embroidered black top and emerald satin pants, with a vintage gold mesh bag. Every piece linked.",
  sizes: "Plus, 2XL", plus: true,
  coverAlt: "Flat lay of a gold and black lace peplum blazer, black embroidered top, emerald satin wide-leg pants, gold mesh evening bag, black strappy heels and emerald drop earrings",
  intro: "A plus size Christmas party outfit with a little vintage and a little new. A gold lace peplum blazer and an embroidered black top from the UK go over emerald satin wide-leg pants. A vintage gold mesh evening bag, black wide-width heels and emerald earrings finish it.",
  how: { heading: "How to dress up green satin pants", tips: [
    "Keep the top plain and dark. Black lets the satin and the brocade both shine.",
    "Bring the gold up top. The blazer and the bag repeat it, so it looks planned.",
    "Match one small thing to the pants. Emerald earrings tie the green in.",
  ] },
  faq: [
    { q: "What size are the clothes in this look?", a: "The top is sold as UK 20, about a US 16, and measures 52 inches at the chest. The blazer is labeled UK 18 XL but measures 50 inches at the chest, so it fits like a 2XL. The pants run XXS to XXL and the heels come in wide width. Go by the measurements, not the label." },
    { q: "Will the vintage pieces arrive before Christmas?", a: "The blazer and top ship from the UK in 7 to 12 working days, with duties extra, so order them soon. The mesh bag ships from the US." },
  ],
  prompt: "Build me a plus size 2XL Christmas party look: gold lace or brocade blazer, black embroidered top, emerald satin wide-leg pants, gold evening bag, black wide-width strappy heels, emerald drop earrings",
  keywords: ["plus size christmas party outfit", "brocade blazer outfit", "green satin pants outfit", "holiday party outfit plus size"],
  pieces: [
    { img: "blazer", rail: { cm: 89, w: 560, h: 636 }, name: "Gold lace peplum blazer", shop: "Messina Hembry", size: "Fits 2XL, labeled XL", price: 37, vintage: "UK", details: "Chest 50\", length 35\".", url: `${MH}vintage-womens-2-button-blazer-jacket-uk-18-xl-black-floral-1` },
    { img: "top", name: "Embroidered black top", shop: "Messina Hembry", size: "2XL, about US 16", price: 17, vintage: "UK", details: "Chest 52\", length 24\".", url: `${MH}marks-spencer-womens-blouse-top-uk-20-2xl-black` },
    { img: "bag", name: "Gold mesh evening bag", shop: "Hoosier Collectibles", price: 20, vintage: "US", details: "Apri Nights. 7\" by 5.75\", with a detachable 22\" chain strap. Light wear under the clasp tab.", url: "https://hoosiercollectibles.shop/products/apri-nights-gold-tone-metal-mesh-small-evening-bag-purse" },
    { img: "pants", name: "Green satin wide-leg pants", shop: "Micas", size: "XXS to XXL", price: 20, url: "https://shopmicas.com/products/mcwbp2301050007" },
    { img: "heels", name: "Mylee wide-width heels", shop: "Dolce Vita", size: "US 5W to 11W", price: 69.9, url: "https://www.dolcevita.com/products/mylee-wide-heels-black-leather" },
    { img: "earrings", name: "Emerald crystal earrings", shop: "LBD by Design", price: 38, url: "https://lbdbydesign.com/products/emerald-green-crystal-statement-earrings" },
  ],
};

export const midnightVelvet: ShopLook = {
  ...DAY,
  slug: "velvet-blazer-new-years-eve-outfit", title: "Midnight, in velvet",
  seoTitle: "New Year's Eve outfit: velvet blazer and gold sequins | MatchMyStyle",
  description: "A New Year's Eve outfit: a vintage black velvet blazer, a gold sequin top and a tiered lace skirt, with a gold beaded bag and gold pumps. Every piece linked.",
  sizes: "Medium, about US 8",
  coverAlt: "Flat lay of a black velvet blazer, black and gold sequin top, black tiered lace skirt, gold beaded clutch, gold pointed pumps and a rhinestone bow clip",
  intro: "A New Year's Eve outfit that's mostly vintage. A black velvet blazer with jeweled buttons goes over a gold sequin top and a black tiered lace skirt, all from the UK. A gold beaded bag, gold pumps and a rhinestone bow add the sparkle.",
  how: { heading: "How to wear sequins without overdoing it", tips: [
    "Pick one shiny piece. The sequin top does the talking, everything else is black.",
    "Add texture, not more shine. Velvet and lace feel rich without competing.",
    "Repeat the gold twice, low and high: the pumps and the bag.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The blazer is a UK 12, about a US 8, and measures 38 inches at the chest. The sequin top is a Medium and measures 40 inches at the chest. The skirt has a 28 inch waist and is 25 inches long." }],
  prompt: "Build me a New Year's Eve look: black velvet blazer, black and gold sequin top, black tiered lace skirt, gold beaded clutch, gold pointed pumps, rhinestone bow hair clip",
  keywords: ["new years eve outfit", "velvet blazer outfit", "sequin top outfit", "vintage party outfit"],
  pieces: [
    { img: "blazer", rail: { cm: 64, w: 560, h: 536 }, name: "Black velvet blazer", shop: "Messina Hembry", size: "About US 8", price: 39, vintage: "UK", details: "Chest 38\", length 25\".", url: `${MH}stefanel-womens-3-button-velvet-blazer-jacket-uk-12-medium-black` },
    { img: "top", name: "Gold sequin top", shop: "Messina Hembry", size: "Medium", price: 13, vintage: "UK", details: "Chest 40\", length 26\".", url: `${MH}vintage-womens-sequin-blouse-top-it-42-medium-black-geometric-polyester` },
    { img: "skirt", name: "Tiered black lace skirt", shop: "Messina Hembry", size: "Medium", price: 10, vintage: "UK", details: "Waist 28\", length 25\". Lined.", url: `${MH}vintage-womens-see-through-tiered-skirt-w28-medium-black` },
    { img: "bag", name: "Gold beaded clutch", shop: "Veil & Vintage", price: 59.99, vintage: "US", details: "9\" by 4\", with a beaded strap.", url: "https://www.veilandvintage.com/products/la-regale-gold-beaded-clutch-crossbody-handbag" },
    { img: "pumps", name: "Noir pumps, gold", shop: "Steve Madden", size: "US 5 to 13", price: 59.99, url: "https://www.stevemadden.com/products/noir-gold-leather" },
    { img: "bow", name: "Rhinestone bow clip", shop: "Waverly Scarlet", price: 10, url: "https://waverlyscarlet.com/products/5-rhinestone-bow" },
  ],
};

// Large look (Dec 9, 2026): all US shops.
export const fairIsleLarge: ShopLook = {
  ...DAY, published: "2026-12-09", modified: "2026-12-09", checked: "2026-12-09",
  slug: "fair-isle-sweater-velvet-skirt-outfit", title: "Fair Isle, dressed up",
  seoTitle: "Fair Isle sweater outfit, size Large: velvet and red | MatchMyStyle",
  description: "A size Large winter outfit: a 90s Eddie Bauer Fair Isle sweater over a white shirt, a velvet midi skirt, a red box bag and Mary Janes. Every piece linked.",
  sizes: "Large, about US 12 to 14",
  coverAlt: "Flat lay of a blue Fair Isle sweater, white button-down shirt, dark velvet midi skirt, red patent box bag, black patent Mary Janes and silver hoops",
  intro: "A size Large winter look with a little vintage and a little new, all from US shops. A 90s Eddie Bauer Fair Isle sweater goes over a white Ralph Lauren shirt and a velvet midi skirt. A red patent box bag, black Mary Janes and silver hoops dress it up.",
  how: { heading: "How to dress up a Fair Isle sweater", tips: [
    "Let a crisp collar peek out. A white shirt under the sweater makes it look sharper.",
    "Pair the knit with something smooth. Velvet or satin keeps it from looking like weekend wear.",
    "Pick one color that isn't in the sweater. A red bag pops without matching.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The sweater measures 23 inches pit to pit, about 46 around, and fits a Large. The shirt is a men's Large, worn a little oversized. The skirt is a Large with an elastic waist. The Mary Janes come in wide width." }],
  prompt: "Build me a size Large winter look: blue Fair Isle sweater, white button-down shirt underneath, dark velvet midi skirt, red patent mini bag, black patent Mary Janes, silver hoops",
  keywords: ["fair isle sweater outfit", "velvet skirt outfit", "size large winter outfit", "mary janes outfit"],
  pieces: [
    { img: "sweater", rail: { cm: 66, w: 560, h: 421 }, name: "Eddie Bauer Fair Isle sweater", shop: "CobbleStore Vintage", size: "Fits Large", price: 47.95, vintage: "US", details: "Pit to pit 23\", length 26\". Made in the USA.", url: "https://cobblestore.com/products/vintage-90s-eddie-bauer-blue-fair-isle-chunky-knit-sweater" },
    { img: "shirt", name: "Ralph Lauren white shirt", shop: "Thrifted.com", size: "Men's Large", price: 21, vintage: "US", details: "Cotton. Minor mark on the back.", url: "https://www.thrifted.com/products/ralph-lauren-shirt-mens-white-large-25367-usa" },
    { img: "skirt", name: "Velvet midi skirt", shop: "The Revolving Closet", size: "Large", price: 20, vintage: "US", details: "Elastic waist.", url: "https://www.revolvingclosetcc.com/products/large-cm-shapes-black-velvet-skirt-8ec86" },
    { img: "bag", name: "Mini box bag, red", shop: "Atorie", price: 85, url: "https://atorie.com/products/mini-box-chain-bag" },
    { img: "maryjanes", name: "Okenna Mary Janes, wide", shop: "Journee", size: "US 6W to 12W", price: 59.99, url: "https://journeecollection.com/products/okenna-wd-black" },
    { img: "hoops", name: "Mini chunky hoops, silver", shop: "Melody Ehsani", price: 25, url: "https://melodyehsani.com/products/silver-mini-chunky-hoops" },
  ],
};

// College look (Dec 9, 2026): the all-black uniform students already wear, made interesting with texture. US shops.
export const allBlack: ShopLook = {
  published: "2026-12-09", modified: "2026-12-09", checked: "2026-12-09",
  slug: "all-black-outfit-not-basic", title: "All black, not basic",
  seoTitle: "All black outfit that isn't basic: leather and lace | MatchMyStyle",
  description: "An all black college outfit with more going on: vintage leather jacket, lace top, vintage Levi's, lace flats and a chocolate chain bag. Every piece linked.",
  sizes: "Small to Medium",
  coverAlt: "Flat lay of a black leather jacket, black lace bell-sleeve top, black vintage Levi's, chocolate suede bag with a gold chain, black lace ballet flats and a silver cuff",
  intro: "The all black outfit, without the basic. A vintage Wilsons leather jacket and 80s to 90s black Levi's go with a lace top with bell sleeves and lace ballet flats. A chocolate suede chain bag and a silver cuff break up the black.",
  how: { heading: "How to make all black look interesting", tips: [
    "Mix textures, not colors. Leather, lace, denim and mesh make one color look rich.",
    "Add one warm color. A chocolate bag reads softer than another black one.",
    "Finish with metal. A chunky silver cuff and a gold chain catch the light.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The leather jacket and the Levi's are both a women's Medium. The lace top comes in S, M and 1X. The flats come in regular US sizes." }],
  prompt: "Build me an all black outfit that isn't basic: vintage black leather jacket, black lace top with bell sleeves, vintage black Levi's, black lace ballet flats, chocolate suede bag with a gold chain, chunky silver cuff",
  keywords: ["all black outfit", "college outfit", "leather jacket outfit", "lace top outfit"],
  pieces: [
    { img: "jacket", name: "Wilsons leather jacket", shop: "Thrift Heaven Vintage", size: "Women's Medium", price: 24.99, vintage: "US", url: "https://thriftheavenvintage.com/products/womens-m-vintage-wilsons-leather-pelle-studio-button-up-jacket-womens-m-black-coat" },
    { img: "top", name: "Suki lace top, bell sleeves", shop: "Finesse", size: "S, M, 1X", price: 29, url: "https://finesse.us/products/suki-black-lace-long-sleeve-top" },
    { img: "jeans", name: "80s to 90s Levi's black jeans", shop: "Colectic", size: "Women's Medium", price: 35, vintage: "US", details: "Slim, tapered leg. Rips and frayed hems.", url: "https://colecticshop.com/products/levi-strauss-vintage-black-jeans-womens-medium" },
    { img: "bag", name: "9-to-9 chain bag, chocolate", shop: "ALDO", price: 54.98, url: "https://www.aldoshoes.com/products/the-9-to-9-bag-brown" },
    { img: "flats", name: "Sierra lace ballet flats", shop: "Fabco Shoes", price: 16.99, url: "https://fabcoshoes.com/products/women-s-black-sierra-flat" },
    { img: "cuff", name: "Hammered silver cuff", shop: "Kabbuh", price: 15, url: "https://www.kabbuhworld.com/products/hammered-statement-cuff-bracelet" },
  ],
};
