// "See what one photo gets you" (Dec 9, 2026): an accordion under the three cards on Home, showing the one real Analyzer run
// so visitors can see what an upload gives back. Reuses EXAMPLE_RUN and its two images from the Analyzer page. Static, no AI call.
import { Link } from "react-router-dom";
import { ED } from "@/components/home/v2/editorial";
import { EXAMPLE_RUN } from "@/components/analyzer/AnalyzerExample";

const money = (n: number) => `$${Math.round(n)}`;
const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;
const label = "mt-2 text-[12px] font-bold uppercase tracking-[0.12em]";

export default function SeeItWork() {
  return (
    <details className="group mt-3.5 lg:mt-5 bg-white" style={{ color: ED.ink }}>
      <summary className="list-none cursor-pointer min-h-[60px] px-5 sm:px-7 flex items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <span className="text-[22px] lg:text-[26px] leading-tight" style={serif}>See what one photo gets you</span>
        <span className="text-[26px] leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
      </summary>
      <div className="px-5 sm:px-7 pb-7 pt-1 border-t" style={{ borderColor: ED.hair }}>
        <p className="mt-4 mb-6 text-[16px]" style={{ color: ED.body }}>One real photo, and what MatchMyStyle found for it.</p>
        <div className="grid gap-5 lg:gap-8 lg:grid-cols-[1fr_auto_1fr_1fr] items-start">
          <figure className="m-0">
            <img src="/images/analyzer/example-outfit.jpg" width={896} height={1200} loading="lazy" alt="Outfit photo: oversized denim shirt, lilac sherpa vest over the shoulders, white tee, light-wash wide-leg jeans, bag and gold hoops" className="block w-full aspect-[4/5] object-cover" style={{ objectPosition: "center 30%", background: ED.stone }} />
            <figcaption className={label}>1. The photo</figcaption>
          </figure>
          <div className="hidden lg:flex self-center text-[40px]" aria-hidden="true">→</div>
          <figure className="m-0">
            <img src="/images/analyzer/example-look-board.jpg" width={824} height={932} loading="lazy" alt="The look MatchMyStyle built: denim snap shirt, light-wash jeans, white tee, sherpa vest, shoulder bag and gold hoops" className="block w-full aspect-[4/5] object-contain" style={{ background: ED.stone }} />
            <figcaption className={label}>2. The look we found</figcaption>
          </figure>
          <div>
            <p className={`${label} mt-0 mb-3`}>3. Where to buy it</p>
            <ul className="list-none m-0 p-0 border-t" style={{ borderColor: ED.hair }}>
              {EXAMPLE_RUN.pieces.map((p) => (
                <li key={p.piece} className="flex justify-between gap-3 py-2.5 border-b text-[15px]" style={{ borderColor: ED.hair }}>
                  <span><strong>{p.piece}</strong> <span style={{ color: ED.body }}>· {p.store}</span></span>
                  <span>{money(p.price)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 mb-1 text-[15px]"><strong>Budget {money(EXAMPLE_RUN.totals.budget)}</strong> · Mid {money(EXAMPLE_RUN.totals.midRange)}</p>
            <p className="m-0 mb-5 text-[13px]" style={{ color: ED.body }}>Similar pieces, not the exact ones. Prices as of {EXAMPLE_RUN.date}.</p>
            <Link to="/analyzer" className="min-h-[52px] w-full px-6 inline-flex items-center justify-center text-[15px] font-bold text-white no-underline" style={{ background: ED.fill }}>Try it with your photo</Link>
          </div>
        </div>
      </div>
    </details>
  );
}
