// Home's "New looks" row (Dec 8, 2026): the gift guide, then every look, in one row you can swipe on a phone, with arrows on desktop.
// Native scroll with snap points, so swiping, trackpads and keyboards all just work. No backend calls.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LookCard from "@/components/looks/LookCard";
import GiftCard from "@/components/looks/GiftCard";
import UploadCard from "@/components/looks/UploadCard";
import { ED } from "@/components/home/v2/editorial";
import { V2 } from "@/lib/redesign";
import type { ShopLook } from "@/content/looks/types";

const arrow = "w-11 h-11 inline-flex items-center justify-center border bg-white text-[18px] disabled:opacity-30 disabled:cursor-default";

export default function LooksRow({ looks, headingId }: { looks: ShopLook[]; headingId: string }) {
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const items = looks.length + 2;
  const [end, setEnd] = useState(items <= 4);

  const read = () => {
    const el = row.current; if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    const step = first ? first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : el.clientWidth;
    setAt(Math.min(items - 1, Math.round(el.scrollLeft / Math.max(step, 1))));
    setEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { read(); window.addEventListener("resize", read); return () => window.removeEventListener("resize", read); }, []);

  const move = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth, behavior: "smooth" });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 mb-5 lg:mb-6">
        <h2 id={headingId} className="m-0 text-[32px] lg:text-[44px] leading-[1.08]" style={{ fontFamily: ED.serif, fontWeight: 400 }}>New looks, built from the rail</h2>
        <div className="flex items-center gap-4">
          <Link to="/looks" className="min-h-[44px] inline-flex items-center text-[15px] font-bold underline underline-offset-4" style={{ color: ED.ink }}>See all looks</Link>
          <div className="hidden lg:flex gap-2">
            <button type="button" className={arrow} style={{ borderColor: V2.ink, color: V2.ink }} aria-label="Previous looks" disabled={at === 0} onClick={() => move(-1)}>←</button>
            <button type="button" className={arrow} style={{ borderColor: V2.ink, color: V2.ink }} aria-label="More looks" disabled={end} onClick={() => move(1)}>→</button>
          </div>
        </div>
      </div>
      <ul ref={row} onScroll={read} aria-labelledby={headingId}
        className="looks-row list-none m-0 p-0 flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-6 pb-1">
        <li className="snap-start shrink-0 basis-[72%] sm:basis-[44%] lg:basis-[calc((100%-72px)/4)]"><GiftCard /></li>
        {looks.map((l) => <li key={l.slug} className="snap-start shrink-0 basis-[72%] sm:basis-[44%] lg:basis-[calc((100%-72px)/4)]"><LookCard look={l} /></li>)}
        <li className="snap-start shrink-0 basis-[72%] sm:basis-[44%] lg:basis-[calc((100%-72px)/4)]"><UploadCard /></li>
      </ul>
      <p className="lg:hidden m-0 mt-3 text-[14px]" style={{ color: V2.muted }} aria-hidden="true">Swipe for more · {at + 1} of {items}</p>
    </>
  );
}
