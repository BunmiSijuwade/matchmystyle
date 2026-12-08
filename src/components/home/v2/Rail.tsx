// Home's clothing rail (Dec 8, 2026): pieces from the newest looks at true relative scale, each linked to its look, plus
// an empty hanger that leads to the photo upload. Pieces come from src/content/looks (dated snapshots).
// On desktop the rail slides between two sets and the clothes swing as it stops. It waits while someone hovers, tabs
// through it or pauses it. Phones, tablets and people who ask for less motion get one still set.
import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ED } from "@/components/home/v2/editorial";
import { railPieces } from "@/content/looks";
import { lookImg, lookPath, money } from "@/content/looks/types";

/** The empty hanger's width, in the same cm units as the garments. */
const HANGER = 75;
/** How long each set stays, including the slide. The slide and swing themselves are in index.css (.rail-track, .rail-swing). */
export const HOLD_MS = 9000;
const MOVES = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const canMove = () => typeof window !== "undefined" && !!window.matchMedia?.(MOVES).matches;

type Item = ReturnType<typeof railPieces>[number] & { width: number };
const load = (set: 1 | 2): Item[] => railPieces(undefined, set).map((x) => ({ ...x, width: (x.piece.rail!.cm * x.piece.rail!.w) / x.piece.rail!.h }));
const total = (items: Item[]) => items.reduce((n, i) => n + i.width, 0);

const Hook = () => (
  <svg aria-hidden="true" width="28" height="34" viewBox="0 0 28 34" className="block mx-auto -mt-1.5 -mb-[5px]">
    <path d="M14 33V17c5-1 8-4 8-8a8 8 0 0 0-16 0" fill="none" stroke={ED.ink} strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

function Piece({ item: { look, piece, width }, order, swing = "" }: { item: Item; order?: number; swing?: string }) {
  return (
    <li className="flex-none" style={{ width: `calc(var(--k) * ${width.toFixed(1)})`, order }}>
      <Link to={lookPath(look)} className="group block no-underline text-center" style={{ color: ED.ink }}>
        <span className={`block ${swing}`}>
          <Hook />
          <img src={lookImg(look, `${piece.img}-rail.webp`)} alt="" width={piece.rail!.w} height={piece.rail!.h}
            className="block w-full h-auto" style={{ filter: "drop-shadow(0 10px 14px rgba(30,25,20,0.2))" }} />
        </span>
        <span className="block mt-3 text-[14px] leading-snug">
          <b className="group-hover:underline underline-offset-4">{piece.name}{look.plus && piece.size ? `, ${piece.size.split(",")[0]}` : ""}</b><br />
          {piece.vintage ? "Vintage" : "New"}, {money(piece.price)}
        </span>
      </Link>
    </li>
  );
}

const YourOutfit = () => (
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
);

// --k is px per cm: the rail fills wide screens, and the still one side-scrolls once it would get too small to see.
const scale = (units: number, min = 2.3) => ({ "--k": `clamp(${min}px, calc((100vw - 130px) / ${units.toFixed(1)}), 3.8px)`, borderColor: ED.ink }) as CSSProperties;

export default function Rail() {
  const [first] = useState(() => load(1));
  const [second] = useState(() => load(2));
  const [moves, setMoves] = useState(canMove);
  useEffect(() => {
    const q = window.matchMedia?.(MOVES);
    if (!q?.addEventListener) return;
    const on = () => setMoves(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  // With sold pieces gone, a thin second set isn't worth sliding to.
  return moves && first.length > 2 && second.length > 2 ? <MovingRail first={first} second={second} /> : <StillRail items={first} />;
}

function StillRail({ items }: { items: Item[] }) {
  return (
    <div className="mt-6 lg:mt-9 border-t-[5px] overflow-x-auto overflow-y-hidden" style={scale(total(items) + HANGER)}>
      <ul aria-label="On the rail" className="list-none m-0 mx-auto w-max flex items-start gap-3.5 lg:gap-2.5 px-5 pt-1 pb-8">
        {items.map((item, i) => <Piece key={item.piece.url} item={item} order={i ? i + 2 : 0} />)}
        {/* Second on phones, so it shows without scrolling; last on wider screens. */}
        <li className="flex-none order-1 lg:order-[99] w-[158px] lg:w-[max(176px,calc(var(--k)*75))]"><YourOutfit /></li>
      </ul>
    </div>
  );
}

function MovingRail({ first, second }: { first: Item[]; second: Item[] }) {
  const [at, setAt] = useState<0 | 1 | null>(null); // null: first set, hasn't moved yet
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const hold = paused || hover || focus;
  useEffect(() => {
    if (hold) return;
    const t = setInterval(() => { if (!document.hidden) setAt((x) => (x === 1 ? 0 : 1)); }, HOLD_MS);
    return () => clearInterval(t);
  }, [hold]);
  const units = Math.max(total(first), total(second));
  const swing = at === null ? "" : at === 1 ? "rail-swing-left" : "rail-swing-right";
  return (
    <div className="relative mt-9 border-t-[5px]" style={scale(units + HANGER + 14, 1.8)}>
      <div className="flex items-start justify-center pb-11" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onFocus={() => setFocus(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false); }}>
        <div className="rail-window flex-none" style={{ width: `calc(var(--k) * ${(units + 14).toFixed(1)} + 40px)` }}>
          <div className="rail-track flex w-[200%]" style={{ transform: `translateX(${at === 1 ? "-50%" : "0"})` }}>
            {[first, second].map((items, n) => (
              // The set that's off the rail can't be tabbed to or read out. React 18 passes inert through as a plain attribute.
              <ul key={n} aria-label={n ? "More on the rail" : "On the rail"} {...((at ?? 0) !== n ? { inert: "" } : {})}
                className="list-none m-0 w-1/2 flex items-start justify-between pl-3 pr-6 pt-1 pb-6">
                {items.map((item) => <Piece key={item.piece.url} item={item} swing={swing} />)}
              </ul>
            ))}
          </div>
        </div>
        <div className="flex-none pt-1 w-[max(176px,calc(var(--k)*75))]"><YourOutfit /></div>
      </div>
      <button type="button" onClick={() => setPaused((x) => !x)} aria-label={paused ? "Play the moving rail" : "Pause the moving rail"}
        className="absolute right-10 2xl:right-14 bottom-1 min-h-[44px] px-2 text-[14px] font-bold" style={{ color: ED.ink }}>{paused ? "Play" : "Pause"}</button>
    </div>
  );
}
