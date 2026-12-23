// The launch looks (Dec 8, 2026). Dated editorial snapshots of real products: prices, sizes, measurements and flaws
// come from each shop's own page on the `checked` date. Never feed these into Results, the Concierge or MCP tools.
import type { ShopLook } from "./types";

const DAY = { published: "2026-12-08", modified: "2026-12-08", checked: "2026-12-08" };
const MH = "https://messinahembry.com/products/";

export const leftBank: ShopLook = {
  ...DAY, modified: "2026-12-22", checked: "2026-12-22",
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
    { img: "slingbacks", name: "Pearla suede slingbacks", shop: "Nine West", size: "US 5 to 11", price: 54.5, url: "https://ninewest.com/products/pearla-slingback-pumps-in-dark-red-suede-fnw-n-pearla-dre01" },
    { img: "bag", name: "Croc-embossed shoulder bag", shop: "Fashion Nova", price: 26.99, url: "https://www.fashionnova.com/products/had-a-feeling-embossed-croc-faux-leather-shoulder-bag-fncolorname-burgundy" },
    { img: "earrings", name: "Lydia pearl drop earrings", shop: "Canvas Style", price: 28, url: "https://canvasstyle.com/products/lydia-baroque-pearl-drop-earrings-in-ivory" },
  ],
  scene: {
    sky: "#CF8F92", ink: "#4A2E1D",
    alt: "A giant clothing rail over a street, London brick terraces on the left and Paris apartment buildings on the right, under a dusty rose sky. A brown leather coat, geometric turtleneck, patchwork skirt and pearl earrings hang from it, with a dark red slingback and burgundy croc bag beside a green and cream bus",
    spots: {
      coat: { box: [8, 17, 30, 35], tag: [25, 48] },
      turtleneck: { box: [38, 17, 27, 22.5], tag: [52.5, 36] },
      skirt: { box: [65.5, 17, 19, 27], tag: [75, 40.5] },
      earrings: { box: [85, 14, 14, 17], tag: [89, 28.5] },
      slingbacks: { box: [3, 71, 38, 25], tag: [22, 92.5] },
      bag: { box: [66, 66, 29, 30], tag: [80, 92.5] },
    },
  },
};

export const brownAndBlue: ShopLook = {
  ...DAY, modified: "2026-12-22", checked: "2026-12-22",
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
    { img: "sneakers", name: "Adidas Tokyo, brown and blue", shop: "Shoebacca", size: "US 5 to 12", price: 79.95, url: "https://www.shoebacca.com/products/tokyo-shoes-sb1158-ih3992" },
    { img: "bag", name: "Reece bag, brown", shop: "Steve Madden", price: 69.99, url: "https://www.stevemadden.com/products/dt628315-brown" },
    { img: "earrings", name: "Silver drop earrings", shop: "Orelia", price: 14, details: "Ships from London.", url: "https://orelia.com/products/polished-statement-mix-drop-earrings-silver" },
  ],
  scene: {
    sky: "#A34826", ink: "#FFFFFF", flat: "cover-clean.webp",
    alt: "A giant clothing rail over a street, Brooklyn brownstones on the left and Lagos balconies on the right, under a rust sky. A camel coat, cobalt shirt, brown barrel pants and silver earrings hang from it, with a brown sneaker and brown bag as big as the yellow bus in the road",
    spots: {
      coat: { box: [6.5, 17, 29, 32.5], tag: [24.5, 46] },
      blouse: { box: [36, 17, 33, 22.5], tag: [52.5, 36] },
      pants: { box: [69, 17, 16, 33.5], tag: [74.5, 47.5] },
      sneakers: { box: [2, 78, 39, 18], tag: [22, 92.5] },
      bag: { box: [65, 71, 29, 25], tag: [79.5, 92.5] },
      earrings: { box: [85, 14, 14, 17], tag: [89, 28] },
    },
  },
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
  ...DAY, modified: "2026-12-22", checked: "2026-12-22",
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
    { img: "bag", name: "Lucia top handle bag, green croc", shop: "JW Pei", price: 119, url: "https://www.jwpei.com/products/lucia-classic-top-handbag-green-croc" },
    { img: "earrings", name: "Resin flower hoops", shop: "Perimade & Co.", price: 14.95, url: "https://www.perimade.com/products/e1477" },
  ],
  scene: {
    sky: "#CCD478", ink: "#4A2E1D",
    alt: "A giant clothing rail over a street, Paris apartment buildings on the left and Accra verandas with a red and white lighthouse on the right, under a lime sky. A black striped blazer, red lace-yoke shirt, floral pleated skirt and lime flower hoops hang from it, with a black bootie and green croc bag beside a taxi",
    spots: {
      blazer: { box: [5.5, 17, 30.5, 29.5], tag: [23, 43] },
      shirt: { box: [36.5, 17, 24, 26], tag: [50.5, 38.5] },
      skirt: { box: [61, 16, 22.5, 28], tag: [73.5, 40.5] },
      earrings: { box: [84, 14, 14, 13], tag: [88.5, 23.5] },
      booties: { box: [6, 71, 28, 25], tag: [20, 92.5] },
      bag: { box: [64, 66.5, 31.5, 29.5], tag: [80, 92.5] },
    },
  },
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

// Release 1 looks (Dec 17, 2026): built from the Make It Mine mockups, re-sourced the same day because most of the
// first vintage picks had sold. Messina Hembry pieces ship from the UK.
const DEC17 = { published: "2026-12-17", modified: "2026-12-17", checked: "2026-12-17" };
const SM = "https://www.stevemadden.com/products/";

export const velvetAfterDark: ShopLook = {
  ...DEC17,
  slug: "velvet-slip-dress-shearling-outfit", title: "Velvet, after dark",
  seoTitle: "Velvet slip dress with a shearling jacket | MatchMyStyle",
  description: "A velvet slip dress for winter nights: a vintage shearling jacket, a lace-trim velvet midi, suede knee boots and a 90s burgundy bag. Every piece linked.",
  sizes: "About US 8, dress XS to L",
  coverAlt: "Flat lay of a brown shearling jacket, a dark brown velvet slip midi with black lace, tan suede knee boots, a burgundy leather shoulder bag and gold teardrop earrings",
  intro: "A slip dress you can wear in December. A vintage brown shearling goes over a dark brown velvet slip with black lace, with tan suede knee boots. A 90s burgundy leather bag and chunky gold earrings finish it.",
  how: { heading: "How to wear a slip dress in winter", tips: [
    "Put something heavy over something light. Shearling over velvet keeps it warm and a little undone.",
    "Cover your legs with boots, not tights. Knee boots meet the hem so almost no leg shows.",
    "Add one warm metal. Gold earrings pick up the light the way the velvet does.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The shearling is a UK 12, about a US 8, with a 40 inch chest. The dress comes in XS to L and the boots in US 5 to 12." }],
  prompt: "Build me a winter night out look: vintage brown shearling jacket over a dark brown velvet slip midi dress with lace, tan suede knee boots, a small burgundy leather shoulder bag, chunky gold earrings",
  keywords: ["velvet slip dress outfit", "shearling jacket outfit", "winter night out outfit", "knee boots outfit"],
  pieces: [
    { img: "shearling", name: "Brown shearling jacket", shop: "Messina Hembry", size: "UK 12, about US 8", price: 51, vintage: "UK", details: "Chest 40\", length 31\". Open front. Good used condition.", url: "https://messinahembry.com/products/vintage-womens-open-shearling-jacket-uk-12-medium-brown" },
    { img: "bag", name: "Adrienne Vittadini leather bag", shop: "Aurora's Treasure Chest", price: 30, vintage: "US", details: "Late 90s, burgundy with gold embossing. 9.5\" wide. Light wear and creasing.", url: "https://aurorastreasurechest.com/products/adrienne-vittadini-burgundy-leather-shoulder-bag-floral-palm-tree-embossed" },
    { img: "dress", name: "Lace-trim velvet slip midi", shop: "Seashellly", size: "XS to L", price: 49.99, url: "https://www.seashellly.com/products/dark-brown-lace-trim-velvet-slip-midi-dress" },
    { img: "boots", name: "Skyline suede knee boots", shop: "Steve Madden", size: "US 5 to 12", price: 79.99, url: `${SM}skyline-taupe-suede` },
    { img: "earrings", name: "Chunky teardrop earrings, gold", shop: "Olivia Jewelry", price: 27, url: "https://www.oliviajewelry.com/products/chunky-teardrop-earrings" },
  ],
};

export const leopardPlaid: ShopLook = {
  ...DEC17,
  slug: "leopard-coat-plaid-shirt-outfit", title: "Leopard, meet plaid",
  seoTitle: "Leopard coat with a plaid shirt: how to mix them | MatchMyStyle",
  description: "Leopard and plaid in one outfit: a vintage faux fur leopard jacket, a red plaid flannel, vintage Levi's, lug loafers and a tan bag. Every piece linked.",
  sizes: "About US 8 to 10, jeans W25",
  coverAlt: "Flat lay of a belted leopard faux fur jacket, a red and green plaid flannel shirt, blue Levi's straight jeans, a tan shoulder bag and black lug-sole loafers",
  intro: "Two prints that shouldn't work, and do. A belted vintage leopard faux fur jacket goes over a red plaid flannel and straight vintage Levi's. Black lug loafers and a small tobacco bag keep it grounded.",
  how: { heading: "How to wear leopard and plaid together", tips: [
    "Let one print be the big one. The leopard is the jacket, the plaid is just the shirt.",
    "Keep the rest plain. Blue denim and black loafers give both prints room.",
    "Find a shared color. The brown in the leopard and the tan bag tie it together.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The leopard jacket is a UK 14, about a US 10, with a 46 inch chest. The flannel is a UK 12, about a US 8. The Levi's are a W25 L28, so they run small. The loafers come in US 5 to 12." }],
  prompt: "Build me a look that mixes leopard and plaid: belted leopard faux fur jacket, red plaid flannel shirt, straight blue jeans, black lug sole loafers, small tan shoulder bag",
  keywords: ["leopard and plaid outfit", "leopard coat outfit", "flannel shirt outfit", "print mixing"],
  pieces: [
    { img: "bomber", name: "Tanya leopard faux fur jacket", shop: "Messina Hembry", size: "UK 14, about US 10", price: 32, vintage: "UK", details: "Chest 46\", length 30\". Belted. Made in England.", url: "https://messinahembry.com/products/tanya-womens-faux-fur-jacket-uk-14-large-brown-animal-print-modacryl" },
    { img: "flannel", name: "Plaid flannel shirt", shop: "Messina Hembry", size: "UK 12, about US 8", price: 16, vintage: "UK", details: "Chest 40\", length 27\". Cotton. Some bobbling.", url: "https://messinahembry.com/products/vintage-womens-flannel-shirt-uk-12-medium-khaki-check-cotton" },
    { img: "jeans", name: "Levi's straight jeans", shop: "Messina Hembry", size: "W25 L28", price: 21, vintage: "UK", details: "Cotton. Fading on the knee and wear on the front.", url: "https://messinahembry.com/products/levis-womens-straight-jeans-w25-l28-blue-cotton-1" },
    { img: "bag", name: "Tanzie bag, tobacco", shop: "Steve Madden", price: 39.99, url: `${SM}btanziew-tobacco` },
    { img: "loafers", name: "Lando lug loafers", shop: "Steve Madden", size: "US 5 to 12", price: 79.95, url: `${SM}lando-black-leather` },
  ],
  scene: {
    sky: "#D8A352", ink: "#4A2E1D", flat: "cover-clean.webp",
    alt: "A giant clothing rail over a street, Lagos balconies on the left and London brick terraces on the right, under a gold sky. A leopard jacket, red plaid flannel and blue jeans hang from it, with a black loafer and tan shoulder bag beside a red double-decker bus",
    spots: {
      bomber: { box: [7, 17, 31, 29], tag: [25, 42] },
      flannel: { box: [38.5, 16.5, 30, 27.5], tag: [53.5, 41.5] },
      jeans: { box: [69, 16.5, 19, 36], tag: [78, 49.5] },
      loafers: { box: [1, 75.5, 43, 20], tag: [22, 92.5] },
      bag: { box: [67, 64.5, 26, 31], tag: [80, 92.5] },
    },
  },
};

export const furFlared: ShopLook = {
  ...DEC17,
  slug: "tapestry-jacket-flared-cords-outfit", title: "Fur trim, flared",
  seoTitle: "Tapestry jacket with flared cords: a 70s winter look | MatchMyStyle",
  description: "A 70s winter outfit: a tapestry jacket with a faux fur collar, a vintage cable turtleneck, flared Benetton cords and suede boots. Every piece linked.",
  sizes: "XS to Small",
  coverAlt: "Flat lay of a cropped floral tapestry jacket with a black faux fur collar, an off white cable turtleneck, caramel flared corduroy pants, a chocolate bag and tan suede ankle boots",
  intro: "A little 70s, a little now. A cropped floral tapestry jacket with a faux fur collar goes over an off white cable turtleneck and caramel flared cords. A chocolate bag and suede ankle boots keep it soft.",
  how: { heading: "How to wear a tapestry jacket", tips: [
    "Keep the jacket cropped and the pants flared. The short top and long leg make the shape.",
    "Put a plain knit under it. Cream lets the flowers do the talking.",
    "Repeat a color. The brown in the jacket, the cords and the bag make the look feel planned.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The turtleneck is a UK 8, about a US 4, with a 32 inch chest. The cords are a W24 L31, so they run small. The tapestry jacket comes in S to L and the boots in US 5 to 12." }],
  prompt: "Build me a 70s winter look: cropped floral tapestry jacket with a faux fur collar, off white cable turtleneck, caramel flared corduroy pants, chocolate shoulder bag, tan suede ankle boots",
  keywords: ["tapestry jacket outfit", "flared cords outfit", "70s winter outfit", "fur collar jacket"],
  pieces: [
    { img: "turtleneck", name: "Cable knit turtleneck, off white", shop: "Messina Hembry", size: "UK 8, about US 4", price: 14, vintage: "UK", details: "Chest 32\", length 23\". Wool blend. Made in Italy.", url: "https://messinahembry.com/products/vintage-womens-turtle-neck-jumper-sweater-uk-8-small-off-white" },
    { img: "cords", name: "Benetton flared cords", shop: "Messina Hembry", size: "W24 L31", price: 16, vintage: "UK", details: "Benetton, IT 38. Good used condition.", url: "https://messinahembry.com/products/benetton-womens-flare-corduroy-trousers-it-38-xs-w24-l31-brown-cotton" },
    { img: "jacket", name: "Tapestry jacket, faux fur collar", shop: "Athlesa", size: "S to L", price: 61, url: "https://athlesa.com/products/floral-tapestry-cropped-jacket-with-faux-fur-collar" },
    { img: "bag", name: "Valeria bag, chocolate", shop: "Steve Madden", price: 59.99, url: `${SM}bvaleria-chocolate` },
    { img: "boots", name: "Diablo suede ankle boots", shop: "Steve Madden", size: "US 5 to 12", price: 49.99, url: `${SM}diablo-taupe-suede` },
  ],
};

export const longBlackCoat: ShopLook = {
  ...DEC17,
  slug: "long-black-coat-navy-cardigan-outfit", title: "Long black coat, a little blue",
  seoTitle: "Long black coat outfit with a navy cardigan | MatchMyStyle",
  description: "A long black coat that isn't all black: a vintage wool coat, a navy mohair cardigan, Max & Co. wide-leg trousers and red Mary Janes. Every piece linked.",
  sizes: "About US 6 to 8",
  coverAlt: "Flat lay of a long black double-breasted coat, a navy mohair cardigan, grey wide-leg trousers, a dark red shoulder bag and red Mary Janes",
  intro: "The long black coat, with a little color under it. A vintage double-breasted wool coat goes over a navy mohair cardigan and grey Max & Co. wide-leg trousers. Red Mary Janes and a dark red bag add the surprise.",
  how: { heading: "How to wear a long black coat without looking plain", tips: [
    "Put a color under it. Navy reads softer than black and still looks sharp.",
    "Choose a wide leg. It balances a long coat better than skinny pants.",
    "Let the shoes be the loud part. Red Mary Janes peek out under the hem.",
  ] },
  faq: [{ q: "What size are the clothes in this look?", a: "The coat is a UK 12, about a US 8, with a 40 inch chest and a 48 inch length. The cardigan and the trousers are a UK 10, about a US 6. The Mary Janes come in US 6 to 10." }],
  prompt: "Build me a winter look: long black double-breasted wool coat, navy mohair cardigan, grey wide-leg trousers, red Mary Janes, small dark red shoulder bag",
  keywords: ["long black coat outfit", "navy cardigan outfit", "wide leg trousers outfit", "red mary janes outfit"],
  pieces: [
    { img: "coat", name: "Long double-breasted coat, black", shop: "Messina Hembry", size: "UK 12, about US 8", price: 36, vintage: "UK", details: "Chest 40\", length 48\". Wool blend. Made in Italy.", url: "https://messinahembry.com/products/vintage-womens-double-breasted-coat-uk-12-medium-black-3" },
    { img: "cardigan", name: "Mohair cardigan, navy", shop: "Messina Hembry", size: "UK 10, about US 6", price: 23, vintage: "UK", details: "Chest 34\". Mohair. Slight bobbling.", url: "https://messinahembry.com/products/vintage-womens-cardigan-sweater-uk-10-small-navy-blue-mohair" },
    { img: "trousers", name: "Max & Co. wide-leg trousers, grey", shop: "Messina Hembry", size: "UK 10, W27 L31", price: 16, vintage: "UK", details: "Grey chevron. Pulls in the fabric front and back.", url: "https://messinahembry.com/products/max-co-womens-wide-leg-suit-trousers-uk-10-small-w27-l31-grey-chevron" },
    { img: "bag", name: "Sayler bag, dark red", shop: "Steve Madden", price: 88, url: `${SM}dt628275-dark-red` },
    { img: "shoes", name: "Mural Mary Janes, red", shop: "Steve Madden", size: "US 6 to 10", price: 49.99, url: `${SM}mural-red` },
  ],
};
