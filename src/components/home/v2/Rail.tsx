// Home's clothing rail (Dec 8, 2026): coats and jackets from the newest looks at true relative scale, each linked to its
// look, plus an empty hanger that leads to the photo upload. Pieces come from src/content/looks (dated snapshots).
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ED } from "@/components/home/v2/editorial";
import { railPieces } from "@/content/looks";
import { lookImg, lookPath, money } from "@/content/looks/types";

/** The empty hanger's width, in the same cm units as the garments. */
const HANGER = 75;

const Hook = () => (
  <svg aria-hidden="true" width="28" height="34" viewBox="0 0 28 34" className="block mx-auto -mt-1.5 -mb-[5px]">
    <path d="M14 33V17c5-1 8-4 8-8a8 8 0 0 0-16 0" fill="none" stroke={ED.ink} strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export default function Rail() {
  const items = railPieces().map(({ look, piece }) => ({ look, piece, width: (piece.rail!.cm * piece.rail!.w) / piece.rail!.h }));
  const units = items.reduce((n, i) => n + i.width, HANGER);
  // --k is px per cm: the rail fills wide screens, and side-scrolls once it would get too small to see.
  const style = { "--k": `clamp(2.3px, calc((100vw - 130px) / ${units.toFixed(1)}), 3.8px)`, borderColor: ED.ink } as CSSProperties;
  return (
    <div className="mt-6 lg:mt-9 border-t-[5px] overflow-x-auto overflow-y-hidden" style={style}>
      <ul aria-label="On the rail" className="list-none m-0 mx-auto w-max flex items-start gap-3.5 lg:gap-2.5 px-5 pt-1 pb-8">
        {items.map(({ look, piece, width }, i) => (
          <li key={piece.url} className="flex-none" style={{ width: `calc(var(--k) * ${width.toFixed(1)})`, order: i ? i + 2 : 0 }}>
            <Link to={lookPath(look)} className="group block no-underline text-center" style={{ color: ED.ink }}>
              <Hook />
              <img src={lookImg(look, `${piece.img}-rail.webp`)} alt="" width={piece.rail!.w} height={piece.rail!.h}
                className="block w-full h-auto" style={{ filter: "drop-shadow(0 10px 14px rgba(30,25,20,0.2))" }} />
              <span className="block mt-3 text-[14px] leading-snug">
                <b className="group-hover:underline underline-offset-4">{piece.name}{look.plus && piece.size ? `, ${piece.size.split(",")[0]}` : ""}</b><br />
                {piece.vintage ? "Vintage" : "New"}, {money(piece.price)}
              </span>
            </Link>
          </li>
        ))}
        {/* Second on phones, so it shows without scrolling; last on wider screens. */}
        <li className="flex-none order-1 lg:order-[99] w-[158px] lg:w-[max(176px,calc(var(--k)*75))]">
          <Link to="/analyzer" className="group block no-underline text-center" style={{ color: ED.ink }}>
            <Hook />
            <svg aria-hidden="true" viewBox="0 0 196 62" className="block w-full h-auto">
              <path d="M98 4 190 50a5 5 0 0 1-2 9H8a5 5 0 0 1-2-9Z" fill="none" stroke={ED.ink} strokeWidth="3.5" strokeLinejoin="round" />
            </svg>
            <span className="block mx-2.5 mt-2.5 px-3 py-4 lg:py-5 border-2 border-dashed bg-white" style={{ borderColor: ED.ink }}>
              <span className="block text-[23px] lg:text-[27px] leading-[1.05]" style={{ fontFamily: ED.serif }}>Your outfit here</span>
              <span className="block mt-2 mb-2.5 text-[14px] leading-snug" style={{ color: ED.body }}>Got a photo? We find similar pieces.</span>
              <span className="text-[14px] font-bold underline underline-offset-4">Upload it</span>
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
