// "Covered, Never Quiet" (Dec 7, 2026): modest dressing, three looks. Same rules as littleOff.ts: products, prices and
// links are a dated snapshot from the Shopify catalog on Dec 7, 2026, editorial picks rather than live catalog results.
// Only Look 1 has a head wrap, by choice: the article treats it as optional. Recheck before republishing.
import type { Article, JournalEntry, Look } from "./types";

const IMG = "/images/journal/covered-never-quiet";

const article: Article = {
  slug: "covered-never-quiet",
  path: "/journal/covered-never-quiet",
  title: "Covered, Never Quiet",
  seoTitle: "Modest Outfits With Attitude: 3 Looks | MatchMyStyle",
  description: "Modest outfit ideas that still turn heads: high necks, long lines, then faux fur, leopard or a red heel. Three shoppable looks.",
  dek: "Three modest looks with faux fur, satin and leopard.",
  kicker: "Journal · Style profile: Modesty",
  author: "Bunmi Sijuwade",
  published: "2026-12-07",
  modified: "2026-12-07",
  dateLabel: "December 7, 2026",
  readTime: "3 min read",
  hero: { src: `${IMG}/hero-croc.jpg`, alt: "A dark brown croc-embossed bag over ivory faux fur and navy cloth" },
  ogImage: `${IMG}/og-croc.jpg`,
  pricesChecked: "Prices were checked on December 7, 2026 and can change.",
  keywords: ["modest outfits", "modest fashion", "modest street style", "faux fur jacket outfit", "maxi skirt outfit", "leopard jacket outfit"],
  layout: "stacked",
  takeaways: [
    "Modest outfits stand out through fabric and shape: start with a high neck, long sleeves and a full-length skirt or wide trousers.",
    "Add one statement texture or print, like faux fur, satin or leopard, and keep everything else chocolate, ivory, navy or denim.",
    "A head wrap is optional. Only one of these three looks has one.",
  ],
  rulesTitle: "The three rules",
  rules: [
    { name: "Cover", text: "High necks, long sleeves, long hems. Wrap your hair or don't. That part is yours." },
    { name: "Drape", text: "Wide legs, long lines, a high neck. The clothes move and nothing clings." },
    { name: "Bite", text: "Faux fur, zebra, a red heel. Keep the rest chocolate, ivory and black so they land." },
  ],
  pullQuote: "Everything is covered. Nothing is toned down.",
  quoteAfter: "satin",
  sections: [
    { id: "opening", paragraphs: [
      "Say modest and people picture an outfit that's trying not to be noticed. Then a woman walks past in a chocolate turban, dark glasses and a jacket like a cloud, and the whole street looks up.",
      "Everything is covered. Nothing is toned down. The shape is long and easy, the colors are quiet, and then there's fur, then zebra, then a red shoe.",
    ] },
    { id: "brown", heading: "One long line of brown", look: "look-1", paragraphs: [
      "The turban and the trousers are close to the same brown, so your eye runs from top to bottom in one line. The ivory jacket interrupts it. That's where the drama is, and it's all texture.",
      "Then the small things get loud. Black frames, a zebra bag held like a clutch, and a red heel right under the hem, where nobody expects it.",
    ] },
    { id: "satin", heading: "Shine, but only a little", look: "look-2", paragraphs: [
      "This one is for dinner. The jacket is satin, so it catches the light, and the funnel neck does the covering for you. No scarf to pin, no layer to fuss with.",
      "The skirt is one clean navy line down to the floor. Brown with navy is a pairing people get told to avoid. Wear it anyway. Each one makes the other look richer. The cream heel keeps it fresh, and the gold sits right at the ear. Hair up, hair out or wrapped, it all works with that collar.",
    ] },
    { id: "leopard", heading: "Leopard on a Tuesday", look: "look-3", paragraphs: [
      "Jeans count. Cut them wide and long, put a turtleneck on top, and you have a modest outfit you can run errands in.",
      "Then throw the leopard over it. It works because the rest is so plain: an ivory knit and pale denim. Flats keep it on the ground, and the cat-eyes put the drama back.",
    ] },
    { id: "start", heading: "Start with what you own", paragraphs: [
      "You probably have the base already: a high neck, a wide leg, a long skirt. Add one thing with texture or print and one thing with shine.",
    ] },
  ],
  cta: { label: "Make it yours with the Concierge", prompt: "Build me a modest look with a high neck, long sleeves and a full-length skirt or wide trousers in chocolate and ivory, plus one statement piece in faux fur or animal print." },
  faq: [
    { q: "Is modest dressing only for religious reasons?", a: "No. Some people dress this way for faith, others for comfort, work or taste. The styling ideas here work either way, and how much you cover is up to you." },
    { q: "Do you need a head wrap to dress modestly?", a: "Not always. For some people covering their hair is part of their faith. For others it's a style choice, or not part of it at all. Only Look 1 has a wrap, and you can add or drop one in any of the three." },
    { q: "How do you get the smooth turban in Look 1?", a: "Use stretchy jersey, pull it flat across the hairline and gather it low at the back. The cap shown is sold as a hijab undercap. Wear it alone for the sleek shape, or wrap a scarf over it for more height." },
    { q: "How do you wear animal print without it taking over?", a: "Pick one printed piece and keep the rest plain. Ivory, chocolate, black and denim all calm it down." },
    { q: "How do you keep wide, covered outfits from looking shapeless?", a: "Give the eye one clean line. A high waist, a straight skirt or a sharp collar does it, even when everything else is loose." },
  ],
};

const TURTLENECK = "https://atorie.com/products/classic-cotton-cashmere-turtleneck-sweater";

const looks: Look[] = [
  {
    id: "look-1", kicker: "Look 1 · As styled", title: "Ivory, chocolate, red", total: "$287.98", bg: "#C9BBA9",
    prompt: "Find me a modest look like this: an ivory faux-fur jacket, black turtleneck and wide chocolate trousers, with a zebra bag and red slingback heels.",
    palette: ["#111111", "#4A2F28", "#F1ECE2", "#B8142B"],
    placed: [
      { img: `${IMG}/l1-knit.webp`, alt: "Black fine-knit turtleneck", left: 31, top: 9, width: 18, rot: 5 },
      { img: `${IMG}/l1-trousers.webp`, alt: "Chocolate brown pleated wide trousers", left: 46, top: 6, width: 18.5, rot: 2 },
      { img: `${IMG}/l1-jacket.webp`, alt: "Ivory shaggy faux-fur jacket", left: 8, top: 17, width: 31, rot: -3 },
      { img: `${IMG}/l1-cap.webp`, alt: "Brown jersey turban cap", left: 3, top: 4, width: 16, rot: -5 },
      { img: `${IMG}/l1-sunglasses.webp`, alt: "Black thick-frame sunglasses", left: 68, top: 38, width: 12, rot: -7 },
      { img: `${IMG}/l1-bag.webp`, alt: "Zebra print frame bag with a gold chain", left: 81, top: 52, width: 16.5, rot: 4 },
      { img: `${IMG}/l1-heel.webp`, alt: "Red pointed slingback heel", left: 66, top: 66, width: 17, rot: -4 },
    ],
    picks: [
      { role: "Cover", brand: "Modestique", name: "Jersey cap, brown", price: "$7", label: "Modestique jersey cap · $7", left: 20, top: 7, url: "https://www.shopmodestique.com/products/non-slip-undercaps?variant=46458144129173" },
      { role: "Drape", brand: "Atorie", name: "Cotton-cashmere turtleneck, black", price: "$55", label: "Black turtleneck · $55", left: 35.5, top: 2, url: TURTLENECK },
      { role: "Bite", brand: "By Maara", name: "Shaggy faux-fur jacket", price: "$65", label: "By Maara faux-fur jacket · $65", left: 14, top: 84, url: "https://bymaara.com/products/fashionable-short-faux-fur-coat-for-women?variant=62754526069123" },
      { role: "Drape", brand: "Fashion Nova", name: "Pleated chocolate trousers", price: "$23.99", label: "Pleated chocolate trousers · $23.99", left: 47, top: 89, url: "https://www.fashionnova.com/products/daisie-high-rise-pleated-cropped-trouser-fncolorname-chocolate" },
      { role: "Bite", brand: "WMP", name: "London sunglasses", price: "$49", label: "WMP sunglasses · $49", left: 68, top: 46.5, url: "https://www.punchwatch.co.uk/products/london-womens-cat-eye-sunglasses-retro-thick-frame-black-by-wmp-eyewear?variant=51742032003412" },
      { role: "Bite", brand: "Love, Charisma", name: "Zebra frame bag", price: "$45", label: "Zebra frame bag · $45", left: 84, top: 68, url: "https://lovecharisma.com/products/the-wild-affair-zebra-bag?variant=50639152480511" },
      { role: "Bite", brand: "Miss Lola", name: "Red slingbacks", price: "$42.99", label: "Red slingbacks · $42.99", left: 68, top: 87, url: "https://www.misslola.com/products/valentina-pointed-toe-slingback-pumps-red?variant=44291223453731" },
    ],
  },
  {
    id: "look-2", kicker: "Look 2 · As styled", title: "Satin, navy, croc", total: "$356.94", bg: "#C5CBCF",
    prompt: "Find me a modest dinner look: a chocolate satin jacket with a high neck, a floor-length navy skirt, a croc-embossed bag and cream kitten heels.",
    palette: ["#2E211D", "#141A35", "#F3E6DA", "#C9962B"],
    placed: [
      { img: `${IMG}/l2-skirt.webp`, alt: "Floor-length navy column skirt", left: 46, top: 4, width: 14.5, rot: 2 },
      { img: `${IMG}/l2-jacket.webp`, alt: "Chocolate satin jacket with a funnel neck", left: 6, top: 8, width: 35, rot: -3 },
      { img: `${IMG}/l2-bag.webp`, alt: "Dark brown croc-embossed top handle bag", left: 66, top: 35, width: 13, rot: -3 },
      { img: `${IMG}/l2-studs.webp`, alt: "Round gold button earrings", left: 83, top: 50, width: 8, rot: 4 },
      { img: `${IMG}/l2-heel.webp`, alt: "Cream pointed kitten heel", left: 66, top: 72, width: 18, rot: -4 },
    ],
    picks: [
      { role: "Drape", brand: "Most Wanted", name: "Satin funnel neck jacket", price: "$61", label: "Most Wanted satin jacket · $61", left: 16.5, top: 87, url: "https://most-wanted.com/products/satin-funnel-neck-bomber-jacket-brown?variant=64473553273209" },
      { role: "Drape", brand: "Fashion Nova", name: "Navy column skirt", price: "$20.99", label: "Navy column skirt · $20.99", left: 45, top: 91.5, url: "https://www.fashionnova.com/products/paola-high-rise-maxi-pencil-skirt-fncolorname-navy" },
      { role: "Bite", brand: "JW PEI", name: "Nerina croc-embossed bag", price: "$117", label: "JW PEI croc bag · $117", left: 67, top: 61.5, url: "https://www.jwpei.com/products/nerina-structured-top-handle-bag-dark-brown-croc?variant=47502363361314" },
      { role: "Bite", brand: "Leetie Lovendale", name: "Gold button studs", price: "$4.95", label: "Gold button studs · $4.95", left: 82.5, top: 58, url: "https://leetielovendale.com/products/upholstery-button-deadstock-stud-earrings-final-sale?variant=48770883944749" },
      { role: "Finish", brand: "Siren", name: "Cream kitten heels", price: "$153", label: "Siren cream kitten heels · $153", left: 67, top: 86, url: "https://www.sirenshoes.com.au/products/flynn-point-toe-pumps-cream-white-leather?variant=41302271295621" },
    ],
  },
  {
    id: "look-3", kicker: "Look 3 · As styled", title: "Leopard, denim, bow", total: "$375", bg: "#CBA894",
    prompt: "Find me a modest everyday look: a leopard faux-fur jacket, ivory turtleneck, light wide-leg jeans, cap-toe flats and cat-eye sunglasses.",
    palette: ["#F1EADB", "#6B5C4B", "#B9CBD0", "#E6CF9C"],
    placed: [
      { img: `${IMG}/l3-knit.webp`, alt: "Ivory fine-knit turtleneck", left: 32, top: 9, width: 18, rot: 5 },
      { img: `${IMG}/l3-jeans.webp`, alt: "Light wash wide-leg jeans", left: 46, top: 9, width: 22, rot: 2 },
      { img: `${IMG}/l3-jacket.webp`, alt: "Leopard faux-fur jacket", left: 4, top: 10, width: 34, rot: -3 },
      { img: `${IMG}/l3-sunglasses.webp`, alt: "Black cat-eye sunglasses", left: 71, top: 39, width: 13, rot: -6 },
      { img: `${IMG}/l3-flats.webp`, alt: "Cream ballet flats with a black cap toe and bow", left: 71, top: 62, width: 17, rot: -3 },
    ],
    picks: [
      { role: "Drape", brand: "Atorie", name: "Cotton-cashmere turtleneck, off white", price: "$55", label: "Ivory turtleneck · $55", left: 35.5, top: 2, url: TURTLENECK },
      { role: "Bite", brand: "Atorie", name: "Leopard faux-fur jacket", price: "$139", label: "Atorie leopard jacket · $139", left: 13, top: 83, url: "https://atorie.com/products/leopard-faux-fur-jacket" },
      { role: "Drape", brand: "Lewkin", name: "Light wash wide-leg jeans", price: "$47", label: "Lewkin wide-leg jeans · $47", left: 49, top: 83, url: "https://lewkin.com/products/zion-light-wash-wide-leg-jeans-iy514?variant=51326364385444" },
      { role: "Bite", brand: "Velvet Eyewear", name: "Marilyn sunglasses", price: "$55", label: "Velvet Marilyn sunglasses · $55", left: 71, top: 50, url: "https://velveteyewear.com/products/marilyn-black-sunglass?variant=33103703375958" },
      { role: "Finish", brand: "Dahling & Co", name: "London cap-toe flats", price: "$79", label: "Dahling & Co flats · $79", left: 72, top: 85, url: "https://dahlingandco.com/products/the-london-flat?variant=53012360069418" },
    ],
  },
];

export const coveredNeverQuiet: JournalEntry = { article, looks };
