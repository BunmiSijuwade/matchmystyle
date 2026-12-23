// Home hero (Dec 17, 2026, mockup "Main"; scenes added Dec 22): "Good style is in the mix", with real looks rotating on
// the right as "Out on the Rail" scenes, each with its price tags, total, vintage/new mix and a Shop this look link. Explore the Edit goes to /looks until Collections exist.
// Ask the Concierge opens its start screen (Home's only way in since Three ways was removed). Make It Mine lives on look pages.
// Upload a photo hands a picked or dropped photo to the Analyzer; nothing is sent to AI until it's confirmed there.
// Slides move every HOLD_MS and stop while hovered or focused, when paused, or when someone asks for less motion.
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Pause, Play } from "lucide-react";
import { setPendingPhoto } from "@/lib/pendingPhoto";
import { ED, caps } from "@/components/home/v2/editorial";
import { looks } from "@/content/looks";
import Scene from "@/components/looks/Scene";
import { lookMix, lookPath, lookTotal, type ShopLook } from "@/content/looks/types";
import { V2 } from "@/lib/redesign";

export const HOLD_MS = 6000;
/** In street order: Brooklyn and Lagos, Lagos and London, London and Paris, Paris and Accra. Only looks with a scene. */
export const HERO_SLUGS = ["brown-and-blue-outfit", "leopard-coat-plaid-shirt-outfit", "left-bank-louder", "stripes-and-florals-plus-size"];
export const heroLooks = (): ShopLook[] => HERO_SLUGS.map((s) => looks.find((l) => l.slug === s)).filter((l): l is ShopLook => !!l?.scene && !l.pieces.some((p) => p.sold));

const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;
const btn = `min-h-[52px] px-6 inline-flex items-center justify-center text-[13px] font-bold no-underline ${caps}`;
const calm = () => typeof window === "undefined" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function Hero() {
  const navigate = useNavigate();
  const slides = heroLooks();
  const [at, setAt] = useState(0);
  // The picture on show and the next one; the rest load as they come up, so a phone isn't sent all four at once.
  const [seen, setSeen] = useState<number[]>([0]);
  const [paused, setPaused] = useState(calm);
  const [held, setHeld] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState(false);

  useEffect(() => {
    if (paused || held || slides.length < 2) return;
    const t = window.setTimeout(() => setAt((i) => (i + 1) % slides.length), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [at, paused, held, slides.length]);

  useEffect(() => {
    const t = window.setTimeout(() => setSeen((s) => [...new Set([...s, at, (at + 1) % Math.max(1, slides.length)])]), 1200);
    return () => window.clearTimeout(t);
  }, [at, slides.length]);

  const sendPhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setNote(true); return; }
    setPendingPhoto(file);
    navigate("/analyzer");
  };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); sendPhoto(e.dataTransfer.files[0]); };

  return (
    <section aria-labelledby="home-h" className="max-w-[1440px] mx-auto px-5 lg:px-12 pt-9 pb-14 lg:pt-16 lg:pb-24 grid gap-12 lg:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center">
      <div className="min-w-0">
        <p className={`m-0 mb-4 lg:mb-5 text-[13px] font-bold ${caps}`} style={{ color: ED.accent }}>A little vintage, a little new</p>
        <h1 id="home-h" className="m-0 mb-6 lg:mb-7 text-[clamp(48px,13vw,64px)] lg:text-[clamp(72px,7vw,104px)] leading-[0.96] tracking-[-0.02em]" style={serif}>
          Good style is in the{" "}
          <span className="relative inline-block italic">mix.
            <svg aria-hidden="true" viewBox="0 0 200 24" preserveAspectRatio="none" className="absolute left-[-4%] bottom-[-12px] w-[108%] h-[20px]">
              <path d="M4 14 C 50 4, 120 22, 196 8" fill="none" stroke={V2.cobalt} strokeWidth="5" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p className="m-0 mb-7 lg:mb-8 max-w-[480px] text-[18px] lg:text-[20px] leading-normal" style={{ color: ED.body }}>
          Outfits that mix a little vintage with a little new. Every piece linked, then made yours in your size and budget.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/looks" className={btn} style={{ background: ED.fill, color: "#FFFFFF" }}>Explore the Edit</Link>
          <Link to="/concierge" className={`${btn} border-[1.5px]`} style={{ borderColor: ED.ink, color: ED.ink }}>Ask the Concierge</Link>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" data-testid="home-photo" onChange={(e) => { sendPhoto(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" onClick={() => { setNote(false); fileRef.current?.click(); }}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
          className="mt-7 w-full max-w-[480px] flex gap-4 items-center text-left border-[1.5px] border-dashed p-4 lg:px-5"
          style={{ borderColor: ED.ink, background: over ? ED.band : "#FFFFFF", color: ED.ink }}>
          <span aria-hidden="true" className="flex-none w-[52px] h-[52px] flex items-center justify-center" style={{ background: ED.band }}>
            <Camera className="w-[26px] h-[26px]" strokeWidth={1.8} style={{ color: ED.fill }} />
          </span>
          <span>
            <span className={`block text-[13px] font-bold ${caps}`}>Upload a photo</span>
            <span className="block mt-1 text-[15px]" style={{ color: ED.body }}>A look you love, from anywhere. We'll find it in your size.</span>
          </span>
        </button>
        {note && <p role="alert" className="m-0 mt-2 text-[14px]" style={{ color: ED.error }}>That isn't a photo. Try a JPG, PNG or screenshot.</p>}
      </div>

      {slides.length > 0 && (
        <div className="min-w-0 flex flex-col items-center gap-3 lg:justify-self-end w-full max-w-[560px] mx-auto lg:mx-0" aria-roledescription="carousel" aria-label="Looks"
          onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false); }}>
          <div className="grid w-full max-w-[560px]">
            {slides.map((l, i) => (
              <div key={l.slug} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: ${l.title}`} aria-hidden={i !== at}
                {...(i !== at ? { inert: "" } : {})}
                className="[grid-area:1/1] min-w-0 transition-opacity duration-700 motion-reduce:transition-none" style={{ opacity: i === at ? 1 : 0 }}>
                <Link to={lookPath(l)} tabIndex={-1} className="block no-underline"><Scene look={l} eager={i === 0} load={i === at || seen.includes(i)} /></Link>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="m-0 text-[22px] lg:text-[25px] leading-tight" style={serif}>{l.title}</p>
                    <p className="m-0 mt-1 text-[15px]" style={{ color: ED.body }}>{lookTotal(l)} · {lookMix(l)}{l.plus ? " · Plus" : ""}</p>
                  </div>
                  <Link to={lookPath(l)} tabIndex={i === at ? 0 : -1} aria-label={`Shop this look: ${l.title}`}
                    className="flex-none min-h-[48px] px-5 inline-flex items-center border-[1.5px] text-[15px] font-semibold no-underline whitespace-nowrap" style={{ borderColor: ED.ink, color: ED.ink }}>Shop this look</Link>
                </div>
              </div>
            ))}
          </div>
          {slides.length > 1 && (
            <div className="flex items-center gap-2">
              {slides.map((l, i) => (
                <button key={l.slug} type="button" onClick={() => setAt(i)} aria-label={`Show ${l.title}`} aria-current={i === at}
                  className="h-11 flex items-center"><span className="block w-7 h-1" style={{ background: i === at ? ED.ink : ED.hair }} /></button>
              ))}
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the looks" : "Pause the looks"}
                className="ml-2 w-11 h-11 flex items-center justify-center" style={{ color: ED.ink }}>
                {paused ? <Play className="w-4 h-4" aria-hidden="true" /> : <Pause className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
