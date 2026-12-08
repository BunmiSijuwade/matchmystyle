// Redesign loading screen while a photo is analyzed (Dec 1, 2026 mockup): the photo on one side, the steps on the
// other. Says it's AI without naming the model, and makes no timing promise.
import { Check } from "lucide-react";
import { V2 } from "@/lib/redesign";

export const ANALYZE_STEPS = ["Reading your photo", "Spotting each piece", "Finding your aesthetic", "Getting your pieces ready to review"];

export default function AnalyzingView({ imageUrl, step }: { imageUrl: string | null; step: number }) {
  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-14 lg:items-center">
      {imageUrl && (
        <figure className="m-0 relative lg:w-[45%] lg:max-w-[760px] flex-shrink-0">
          <img src={imageUrl} alt="Your photo" className="w-full aspect-[4/5] max-h-[720px] object-cover opacity-85"
            style={{ background: V2.sand, objectPosition: "center 30%" }} />
          <span aria-hidden="true" className="absolute inset-x-0 top-[38%] h-[3px] motion-safe:animate-pulse" style={{ background: V2.caramel }} />
        </figure>
      )}
      <div role="status" aria-live="polite" className="flex-1 min-w-0">
        <p className="m-0 flex items-center gap-3">
          <span aria-hidden="true" className="block w-7 h-[3px]" style={{ background: V2.caramel }} />
          <span className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: V2.accent }}>One moment</span>
        </p>
        <h2 className="mt-3 mb-0 text-[34px] lg:text-[48px] leading-none uppercase" style={{ fontFamily: V2.display, fontWeight: 800, fontStretch: "115%" }}>
          Reading your photo…
        </h2>
        <p className="mt-3 mb-0 text-[19px] lg:text-[20px] italic" style={{ fontFamily: V2.serif, color: V2.muted }}>
          Our AI is spotting each piece in your outfit.
        </p>
        <ol className="list-none m-0 mt-8 p-0 border-t" style={{ borderColor: V2.line }}>
          {ANALYZE_STEPS.map((s, i) => {
            const done = i < step;
            const now = i === step;
            return (
              <li key={s} aria-current={now ? "step" : undefined} className="min-h-[60px] flex items-center gap-3.5 border-b text-[17px]"
                style={{ borderColor: V2.line, color: now ? V2.ink : V2.muted, fontWeight: now ? 800 : 500 }}>
                {done ? (
                  <Check className="w-5 h-5 flex-shrink-0" strokeWidth={2.4} style={{ color: V2.accent }} aria-hidden="true" />
                ) : now ? (
                  <span aria-hidden="true" className="w-[18px] h-[18px] rounded-full border-[3px] motion-safe:animate-spin flex-shrink-0" style={{ borderColor: V2.line, borderTopColor: V2.ink }} />
                ) : (
                  <span aria-hidden="true" className="w-[18px] h-[18px] rounded-full border-2 flex-shrink-0" style={{ borderColor: V2.muted }} />
                )}
                {s}{done && <span className="sr-only"> (done)</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
