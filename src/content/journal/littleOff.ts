// "A Little Off, On Purpose" (Dec 5, 2026): the first Journal article. Pure data, no imports, so both the React
// page (src/pages/JournalArticle.tsx) and the build-time static HTML (staticHtml.ts, run from vite.config.ts)
// render the same words. Products, prices and links are a dated snapshot from the Shopify catalog on Dec 5, 2026,
// shown as-is; they are editorial picks, not live catalog results. Recheck before republishing.

export type Placed = { img: string; alt: string; left: number; top: number; width: number; rot?: number };
export type Pick = { role: string; brand: string; name: string; price: string; url: string; label: string; left: number; top: number; disruptor?: boolean };
export type Tile = { role: string; brand: string; name: string; note: string; price: string; url: string; img: string };
export type Look = {
  id: string; kicker: string; title: string; total: string; bg: string; palette: string[];
  /** Optional "Make it yours" request; opens the Concierge at /concierge?q= (one AI plan per click). Max 300 chars. */
  prompt?: string;
  placed: Placed[]; picks: Pick[]; tiers?: { label: string; total: string; note: string; tiles: Tile[] }[];
};
export type Section = { id: string; heading?: string; paragraphs: string[]; look?: string };

const IMG = "/images/journal/a-little-off-on-purpose";

export const article = {
  slug: "a-little-off-on-purpose",
  path: "/journal/a-little-off-on-purpose",
  title: "A Little Off, On Purpose",
  seoTitle: "How to Clash Clothes On Purpose: 3 Looks | MatchMyStyle",
  description:
    "Off-kilter style, explained: a muddy base, one menswear piece, one delicate piece and one color that shouldn't work. Three shoppable looks.",
  dek: "Why the outfits that shouldn't work are the ones you remember.",
  kicker: "Journal · Style profile: Off-Kilter",
  author: "Bunmi Sijuwade",
  published: "2026-12-05",
  modified: "2026-12-05",
  dateLabel: "December 5, 2026",
  readTime: "4 min read",
  hero: { src: `${IMG}/hero.jpg`, alt: "Close-up study: brown corduroy, leopard print, a red mesh kitten heel and a block of cobalt blue" },
  ogImage: `${IMG}/og.jpg`,
  pricesChecked: "Prices were checked on December 5, 2026 and can change.",
  takeaways: [
    "Keep most of the outfit in a muddy base: brown, olive, rust, charcoal.",
    "Add one disruptor, a saturated color or a loud print. Sometimes two, never three.",
    "Pair one borrowed menswear piece with one delicate piece, and wear it on an ordinary day.",
  ],
  rules: [
    { name: "Anchor", text: "One masculine piece sets the shape: a boxy blazer, men's trousers, a work jacket." },
    { name: "Counterweight", text: "One delicate piece adds tension: a slip skirt, lace, a kitten heel, a Mary Jane." },
    { name: "Disruptor", text: "One color or print that \"shouldn't\" be there. Exactly one, sometimes two. Never zero." },
  ],
  rulesNote: "Everything else lives in a muddy base: brown, olive, rust, oxblood, charcoal. Texture over polish. Proportions slightly off. No occasion required.",
  pullQuote: "The interesting part of an outfit is the part that's a little off.",
  aesthetic: { name: "Broadway Maximalist", href: "/aesthetics#broadway-maximalist" },
  references: "Art-school dressing, vintage maximalism, British eccentricity and Black street style.",
  sections: [
    { id: "opening", paragraphs: [
      "Somewhere along the way, getting dressed turned into getting it right. The blazer matches the trousers, the bag matches the shoes, and the whole thing looks like it came off the same mannequin. It's fine. It's also forgettable.",
      "The outfits that stop you on the street usually have something wrong with them. A men's blazer that's a size too big. A leopard skirt with it anyway. Tights in a blue nobody planned for. Each piece makes sense alone, and together they shouldn't work. They do.",
      "That's the idea here: the interesting part of an outfit is the part that's a little off. Not costume, not chaos. Just one choice a stylist would push back on, made on purpose.",
    ] },
    { id: "clash", heading: "The beautiful clash", look: "look-1", paragraphs: [
      "Most of an outfit like this lives in colors that don't ask for attention: brown, olive, rust, charcoal, khaki. Call it the muddy base. These are the colors of old wool coats and worn leather, and they do something useful. They calm everything down so one loud thing can land.",
      "That loud thing is the disruptor. It can be a color, like cobalt tights or a chartreuse knit, or a print, like leopard or plaid. The rule is simple: one, sometimes two, never zero. With zero, you have a nice neutral outfit. With three, it stops looking intentional and starts looking like you got dressed in the dark.",
      "Look 1 is the clearest version. A brown corduroy blazer and a leopard skirt keep everything warm and earthy. Then cobalt tights come in and break it. On paper, cobalt has nothing to do with brown. In person, the brown makes the blue look brighter, and the blue makes the brown look richer.",
      "If you're not sure where to start, start with your legs or your feet. Tights and shoes are the easiest place to try a saturated color, because it's a small amount of it in a spot people expect to be quiet.",
    ] },
    { id: "borrowed", heading: "Borrowed from the boys, worn like a girl", look: "look-2", paragraphs: [
      "The second move is tension. Take something cut for a man's body, like a boxy blazer, a chore jacket or pleated trousers, and pair it with something delicate: a lace cami, a slip skirt, a kitten heel.",
      "Each half fixes the other. The tailoring keeps the delicate piece from looking precious. The delicate piece keeps the tailoring from looking like a uniform. Head-to-toe menswear can read as costume, and head-to-toe soft pieces can read as trying. Half and half reads as a person with opinions.",
      "Look 2 pushes it. An olive chore jacket, the kind built for actual work, over a gray cami with black lace. Camo cargos below. Then red kitten heels, which have no business being anywhere near camo, and that's the point. They're the only red in the outfit, so your eye goes straight to them.",
      "Fit matters more here than anywhere else. Borrowed pieces should look borrowed: a little long in the sleeve, a little wide in the leg. If the jacket fits perfectly, the tension disappears.",
    ] },
    { id: "occasion", heading: "Getting dressed without an occasion", look: "look-3", paragraphs: [
      "A lot of us own a piece or two like this and save it for something. A dinner, a trip, a version of our life that hasn't shown up yet. Meanwhile the everyday outfit stays safe.",
      "This only works if you wear it on a regular day. The test is simple: would you wear it to get coffee on a Tuesday? If the answer is no, it's an event outfit, and that's a different thing.",
      "Look 3 is built for that Tuesday. Charcoal pleated trousers and suede slingback flats are about as calm as it gets. The chartreuse knit does all the work, and a soft tartan scarf adds a second, quieter pattern. It's a sweater and trousers. It just isn't a boring sweater and trousers.",
      "Expressive clothes don't need a reason. A normal day is the reason.",
    ] },
    { id: "start", heading: "Start with what you own", paragraphs: [
      "You probably own most of this already. Pull the most serious piece in your closet, the blazer or trousers you wear when you need to look put together. Then pull the piece you never know what to do with, the print or color that felt like a mistake. Wear them together, keep everything else muddy, and see how it feels.",
      "If you're missing a piece, that's what MatchMyStyle is for. Upload a look you saved and we'll find pieces like it in your size, or ask the Concierge for the one thing that's missing, like cobalt tights or a men's blazer.",
    ] },
  ] as Section[],
  faq: [
    { q: "What is off-kilter style?", a: "A way of dressing where one or two pieces look \"wrong\" on purpose: menswear with something delicate, or a muddy base with one loud color or print. Each piece works on its own. The tension between them is the point." },
    { q: "How do you wear clashing colors without looking random?", a: "Keep most of the outfit in muted colors and let only one or two pieces carry the color or print. If everything is loud, nothing stands out. Repeating one color, like the brown in a blazer and in a leopard print, also ties it together." },
    { q: "What goes with cobalt tights?", a: "Warm, muddy colors make cobalt look brightest: brown, camel, olive, rust. A brown blazer with a leopard skirt is an easy pairing. Avoid adding a second saturated color, like red shoes, or the two will compete." },
    { q: "How do you style a men's blazer as a woman?", a: "Wear it a little big on purpose and pair it with something soft: a slip or midi skirt, a lace top, Mary Janes or a kitten heel. The contrast is what makes it look intentional." },
    { q: "Do I need to buy new clothes to dress like this?", a: "Usually not. Pair your most serious piece with the one you never know how to wear, and keep everything else neutral. If one piece is missing, MatchMyStyle can find it in your size." },
  ],
};

export const looks: Look[] = [
  {
    id: "look-1", kicker: "Look 1 · As styled", title: "Cord, leopard, cobalt", total: "$363.95",
    prompt: "Build me an off-kilter look around a brown corduroy blazer and a leopard midi skirt, with cobalt blue tights. Show me other shoes and tops that keep the clash.", bg: "#E9E4DB",
    palette: ["#A86A35", "#C9A06A", "#1A1A1A", "#1F3FD8"],
    placed: [
      { img: `${IMG}/l1-tights.webp`, alt: "Royal blue opaque tights", left: 46, top: 7, width: 25, rot: -9 },
      { img: `${IMG}/l1-skirt.webp`, alt: "Leopard print satin midi skirt", left: 30, top: 20, width: 22, rot: 4 },
      { img: `${IMG}/l1-blazer.webp`, alt: "Men's brown corduroy blazer", left: 6, top: 5, width: 30, rot: -3 },
      { img: `${IMG}/l1-shoes.webp`, alt: "Black leather Mary Jane flats", left: 78, top: 47, width: 13, rot: 10 },
    ],
    picks: [
      { role: "Anchor", brand: "Kensington Luxe", name: "Men's corduroy blazer", price: "$49.95", label: "Men's corduroy blazer · $49.95", left: 8, top: 74, url: "https://kensington-luxe.com/products/mens-suede-blazer-jacket-tailored-fit?variant=45825034354711" },
      { role: "Counterweight", brand: "Olive & Bette's", name: "Leopard midi skirt", price: "$128", label: "Olive & Bette's leopard midi · $128", left: 33, top: 87, url: "https://oliveandbettes.com/products/olive-and-bettes-animal-printed-midi-skirt-leopard?variant=42389535850614" },
      { role: "Disruptor", brand: "Splash Colors", name: "Royal blue tights", price: "$21", label: "Royal blue tights · $21", left: 57, top: 72, disruptor: true, url: "https://splashcolors.com/products/microfiber-tights-80-denier-royal?variant=46037372600477" },
      { role: "Counterweight", brand: "Atorie", name: "Mary Jane flats", price: "$165", label: "Atorie Mary Janes · $165", left: 78, top: 89, url: "https://atorie.com/products/black-mary-jane-flats" },
    ],
    tiers: [
      { label: "Budget", total: "$128.93", note: "Inclusive sizing on skirt (XS to 3X) and tights (up to 5X/8X)", tiles: [
        { role: "Anchor", brand: "Denise Moses", name: "Isabella Brown Velvet Blazer", note: "Loose fit, S to 3XL", price: "$63.95", img: `${IMG}/t-budget-blazer.webp`, url: "https://denisemoses.com/products/brown-velvet-colour-block-striped-blazer-with-pockets?variant=44763619065907" },
        { role: "Counterweight", brand: "Fashion Nova", name: "Micah Satin Leopard Midi Skirt", note: "XS to 3X", price: "$20.99", img: `${IMG}/t-budget-skirt.webp`, url: "https://www.fashionnova.com/products/micah-satin-leopard-print-midi-skirt-fncolorname-leopard" },
        { role: "Disruptor", brand: "Splash Colors", name: "80 Denier Microfiber Tights, Royal Blue", note: "Matte, up to 5X/8X", price: "$21.00", img: `${IMG}/t-budget-tights.webp`, url: "https://splashcolors.com/products/microfiber-tights-80-denier-royal?variant=46037372600477" },
        { role: "Counterweight", brand: "Fashion Nova", name: "Cutesy Mary Jane Loafers, Black", note: "US 6 to 11", price: "$22.99", img: `${IMG}/t-budget-shoes.webp`, url: "https://www.fashionnova.com/products/cutesy-mary-jane-loafers-fncolorname-black" },
      ] },
      { label: "Mid", total: "$199.99", note: "Closest to the rules: muddy leopard, matte cobalt", tiles: [
        { role: "Anchor", brand: "Smashed Lemon", name: "Retro Chic Brown Blazer", note: "Long, loose, XS to 4XL", price: "$67.00", img: `${IMG}/t-mid-blazer.webp`, url: "https://www.smashed-lemon.com/products/25649-retro-chic-bruine-blazer-brown?variant=53136568058188" },
        { role: "Counterweight", brand: "Emprada", name: "Zofia Leopard Print Midi Skirt, Brown", note: "S and M only", price: "$59.99", img: `${IMG}/t-mid-skirt.webp`, url: "https://www.emprada.com/products/zofia-leopard-print-midi-skirt-brown?variant=41054004740229" },
        { role: "Disruptor", brand: "Oroblù via Aura Lea", name: "All Colors 50 Opaque Tights, Cobalt", note: "Matte, S/M to Maxi", price: "$25.00", img: `${IMG}/t-tights-oroblu.webp`, url: "https://auralea.online/products/all-colors-50-opaque-tights-cobalt-obh003300000000001817?variant=50792578547769" },
        { role: "Counterweight", brand: "Linzi", name: "Rogue Black Eyelet Mary Janes", note: "UK 3 to 8", price: "$48.00", img: `${IMG}/t-mid-shoes.webp`, url: "https://www.linzi.com/products/rogue-black?variant=56508333719929" },
      ] },
      { label: "Splurge", total: "$412.99", note: "Handmade leather shoes, satin bias-cut skirt", tiles: [
        { role: "Anchor", brand: "Junie&Co", name: "Velvara Velvet Blazer, Coffee", note: "S to XXL", price: "$94.99", img: `${IMG}/t-splurge-blazer.webp`, url: "https://junieandco.com/products/velvara-contrast-trim-velvet-blazer?variant=50507348312233" },
        { role: "Counterweight", brand: "Olive & Bette's", name: "Leopard Printed Midi Skirt", note: "Satin, S to XL", price: "$128.00", img: `${IMG}/t-splurge-skirt.webp`, url: "https://oliveandbettes.com/products/olive-and-bettes-animal-printed-midi-skirt-leopard?variant=42389535850614" },
        { role: "Disruptor", brand: "Oroblù via Aura Lea", name: "All Colors 50 Opaque Tights, Cobalt", note: "Matte, S/M to Maxi", price: "$25.00", img: `${IMG}/t-tights-oroblu.webp`, url: "https://auralea.online/products/all-colors-50-opaque-tights-cobalt-obh003300000000001817?variant=50792578547769" },
        { role: "Counterweight", brand: "Atorie", name: "Black Mary Jane Flats", note: "Handmade leather, EU 35 to 39", price: "$165.00", img: `${IMG}/t-splurge-shoes.webp`, url: "https://atorie.com/products/black-mary-jane-flats" },
      ] },
    ],
  },
  {
    id: "look-2", kicker: "Look 2 · As styled", title: "Olive, camo, red", total: "$270.98", bg: "#E4E1D6",
    palette: ["#4A4A2E", "#6B6B4A", "#8E8E8E", "#E3262E"],
    placed: [
      { img: `${IMG}/l2-cargos.webp`, alt: "Camo wide-leg cargo pants", left: 42, top: 9, width: 20, rot: 2 },
      { img: `${IMG}/l2-jacket.webp`, alt: "Dark olive chore jacket", left: 3, top: 6, width: 30, rot: -4 },
      { img: `${IMG}/l2-cami.webp`, alt: "Gray camisole with black lace trim", left: 25, top: 12, width: 17, rot: 5 },
      { img: `${IMG}/l2-heels.webp`, alt: "Red mesh kitten heel slingback", left: 46, top: 72, width: 22, rot: -6 },
    ],
    picks: [
      { role: "Anchor", brand: "Kansū Works", name: "Chore jacket", price: "$87", label: "Kansū Works chore jacket · $87", left: 4, top: 68, url: "https://kansuworks.com/products/french-chore-jacket-dark-olive?variant=51600835871062" },
      { role: "Counterweight", brand: "Atorie", name: "Lace-trim cami", price: "$79", label: "Atorie lace-trim cami · $79", left: 24, top: 80, url: "https://atorie.com/products/lace-trim-camisole-8" },
      { role: "Anchor", brand: "Timber Studios", name: "Harlow camo cargos", price: "$54.99", label: "Harlow camo cargos · $54.99", left: 65, top: 50, url: "https://www.timber-studios.com/products/harlow-camo-cargo-wide-leg-pants?variant=56145046995017" },
      { role: "Disruptor", brand: "Steve Madden", name: "Red kitten heels", price: "$49.99", label: "Steve Madden red kitten heels · $49.99", left: 72, top: 82, disruptor: true, url: "https://www.stevemadden.com/products/xtra-red?variant=41453152370821" },
    ],
  },
  {
    id: "look-3", kicker: "Look 3 · As styled", title: "Chartreuse, charcoal, check", total: "$274", bg: "#ECE7DF",
    palette: ["#C2A81E", "#4A4F4C", "#C9B49B", "#3B2620"],
    placed: [
      { img: `${IMG}/l3-trousers.webp`, alt: "Charcoal pleated wool trousers", left: 30, top: 9, width: 15, rot: -2 },
      { img: `${IMG}/l3-knit.webp`, alt: "Chartreuse mock neck cotton knit sweater", left: 6, top: 6, width: 23, rot: -5 },
      { img: `${IMG}/l3-scarf.webp`, alt: "Beige and brown tartan wool scarf", left: 23, top: 3, width: 15, rot: 9 },
      { img: `${IMG}/l3-flats.webp`, alt: "Dark brown suede slingback flats", left: 42, top: 78, width: 22, rot: -4 },
    ],
    picks: [
      { role: "Disruptor", brand: "Fiddle Haus", name: "Chartreuse knit", price: "$128", label: "Fiddle Haus chartreuse knit · $128", left: 5, top: 78, disruptor: true, url: "https://www.shopfiddlehaus.com/products/chartreuse-mock-neck-cotton-knit-sweater?variant=54000118792555" },
      { role: "Finish", brand: "Heritage Traditions", name: "Pure wool tartan scarf", price: "$31", label: "Pure wool tartan scarf · $31", left: 47, top: 12, url: "https://www.heritage-traditions.com/products/pure-wool-tartan-check-scarf?variant=39548818522300" },
      { role: "Anchor", brand: "Atorie", name: "Pleated wool trousers", price: "$85", label: "Atorie pleated wool trousers · $85", left: 47, top: 46, url: "https://atorie.com/products/pleated-wool-trousers-1" },
      { role: "Counterweight", brand: "Billini", name: "Suede slingback flats", price: "$30", label: "Billini suede slingback flats · $30", left: 68, top: 82, url: "https://us-billini.com/products/morwenna-dark-cacao-suede?variant=46380592070794" },
    ],
  },
];

/** Concierge link that starts a plan from a look's prompt. */
export const conciergeHref = (prompt: string) => `/concierge?q=${encodeURIComponent(prompt)}`;

export const lookById = (id?: string) => looks.find((l) => l.id === id);
