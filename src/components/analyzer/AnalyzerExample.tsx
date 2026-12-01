import { V2 } from "@/lib/redesign";

// One real analyzer run, shown as-is on the Analyzer page (Nov 15, 2026).
// The photo was made in Adobe Firefly; the board, totals, stores and prices are a screenshot and copy of what
// the live analyzer returned for it. If you change the example, rerun it and replace all of this together.
export const EXAMPLE_RUN = {
  date: "Nov 15, 2026",
  aesthetic: "Off-Duty Muse",
  totals: { budget: 248, midRange: 699 },
  pieces: [
    { piece: "Shirt", store: "Tecovas", price: 95.0 },
    { piece: "Jeans", store: "Freckled Poppy", price: 78.9 },
    { piece: "T-shirt", store: "Rise & Fall", price: 95.0 },
    { piece: "Vest", store: "Evo", price: 119.95 },
    { piece: "Bag", store: "Bealice", price: 225.0 },
    { piece: "Earrings", store: "Ana Luisa", price: 85.0 },
  ],
} as const;

const money = (n: number) => `$${n.toFixed(2)}`;
const display = { fontFamily: V2.display, fontWeight: 800 } as const;

export function SeeItWork() {
  const tile = "w-full aspect-[4/5] lg:aspect-auto lg:h-[min(76vh,760px)] block";
  return (
    <section aria-labelledby="see-it-work" className="space-y-4 min-w-0 border-t pt-5 scroll-mt-6" style={{ borderColor: V2.ink }}>
      <div>
        <h2 id="see-it-work" className="text-2xl lg:text-[28px] tracking-[-0.6px] scroll-mt-6" style={display}>See it work</h2>
        <p className="mt-1 text-[15px] leading-[1.6]" style={{ color: V2.muted }}>One real photo and the look MatchMyStyle built from it.</p>
      </div>
      <div className="grid gap-3.5 lg:gap-8 sm:grid-cols-2 items-start">
        <figure className="m-0">
          <img
            src="/images/analyzer/example-outfit.jpg"
            width={896}
            height={1200}
            loading="lazy"
            alt="Outfit photo in a boutique: oversized denim shirt, lilac sherpa fleece vest draped over the shoulders, white t-shirt, light-wash wide-leg jeans, leopard bag and gold hoops"
            className={`${tile} object-cover`}
            style={{ objectPosition: "center 30%", background: V2.sand }}
          />
          <figcaption className="mt-2 text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: V2.ink }}>The photo</figcaption>
        </figure>
        <figure className="m-0">
          <img
            src="/images/analyzer/example-look-board.jpg"
            width={824}
            height={932}
            loading="lazy"
            alt="The look MatchMyStyle built: denim snap shirt, light-wash jeans, white t-shirt, sherpa vest, leopard shoulder bag and gold hoops, each with a price"
            className={`${tile} object-contain`}
            style={{ background: V2.sand }}
          />
          <figcaption className="mt-2 text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: V2.ink }}>The look we built</figcaption>
        </figure>
      </div>
      <p className="text-[15px]" style={{ color: V2.ink }}>
        <strong>{EXAMPLE_RUN.pieces.length} pieces · Mid {money(EXAMPLE_RUN.totals.midRange).replace(".00", "")}</strong>
        <span style={{ color: V2.muted }}> · {EXAMPLE_RUN.aesthetic}</span>
      </p>
      <p className="text-[13px]" style={{ color: V2.muted }}>Similar pieces, not the exact ones in the photo. Prices and stock as of {EXAMPLE_RUN.date}.</p>
    </section>
  );
}

const EXPECT = [
  {
    title: "Similar, not always exact",
    body: "We match the shape, color and style of each piece. Sometimes that's the exact item, more often it's a close alternative at a few price points.",
  },
  {
    title: "Sizes depend on the store",
    body: "We show pieces stocked in your size when we search. Stores sell out and change sizing, so check the size chart before you buy.",
  },
  {
    title: "Clear photos work best",
    body: "A full outfit in good light gets the best results. Busy backgrounds, heavy filters or cropped shots can mean fewer pieces found.",
  },
];

export function WhatToExpect() {
  return (
    <section aria-labelledby="what-to-expect" className="space-y-5">
      <h2 id="what-to-expect" className="text-2xl tracking-[-0.6px]" style={display}>What to expect</h2>
      <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
        {EXPECT.map((e) => (
          <div key={e.title} className="rounded-2xl border p-5 space-y-2" style={{ background: V2.card, borderColor: V2.line }}>
            <h3 className="text-[17px] font-extrabold" style={{ color: V2.ink }}>{e.title}</h3>
            <p className="text-[15px] leading-[1.6]" style={{ color: V2.muted }}>{e.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
