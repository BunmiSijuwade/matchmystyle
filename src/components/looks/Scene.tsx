// "Out on the Rail" scenes (Dec 22, 2026): a look's own pieces, building-sized, on a clothing rail over a street.
// The picture is a finished image with a see-through sky; the sky color, tags and prices are drawn on top from the
// look's data, so a price change or a sold piece never needs a new picture. No AI call, no product lookup.
import { ED } from "@/components/home/v2/editorial";
import { V2 } from "@/lib/redesign";
import { lookImg, pieceTag, type ShopLook } from "@/content/looks/types";

type Props = {
  look: ShopLook;
  /** Leave the file out until the slide is needed. */
  load?: boolean;
  eager?: boolean;
  /** Tappable pieces (look page). Left out on Home, where the whole scene links to the look. */
  picked?: string;
  onPick?: (img: string) => void;
};

export default function Scene({ look, load = true, eager = false, picked, onPick }: Props) {
  const scene = look.scene!;
  return (
    <div className="relative w-full aspect-[4/5] overflow-hidden" style={{ background: scene.sky }}>
      {load && (
        <img src={lookImg(look, "scene.webp")} srcSet={`${lookImg(look, "scene-720.webp")} 720w, ${lookImg(look, "scene.webp")} 1200w`} sizes="(min-width: 1024px) 560px, 100vw"
          alt={scene.alt} width={1200} height={1500} loading={eager ? "eager" : "lazy"} className="absolute inset-0 w-full h-full block" />
      )}
      {onPick && <p className="absolute left-[5%] top-[4%] m-0 text-[14px] lg:text-[16px] font-semibold" style={{ color: scene.ink }}>Tap a piece to shop it</p>}
      {look.pieces.map((p) => {
        const spot = scene.spots[p.img];
        if (!spot) return null;
        const [x, y, w, h] = spot.box, on = picked === p.img;
        return (
          <div key={p.img}>
            {onPick && (
              <button type="button" onClick={() => onPick(p.img)} aria-pressed={on} aria-label={`${p.name}, ${pieceTag(p)}`}
                className="absolute focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2"
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, outlineColor: V2.cobalt }} />
            )}
            <span aria-hidden={onPick ? true : undefined} className="absolute -translate-x-1/2 whitespace-nowrap px-2 py-[3px] text-[11px] lg:text-[13px] font-semibold leading-snug pointer-events-none"
              style={{ left: `${spot.tag[0]}%`, top: `${spot.tag[1]}%`, ...(on ? { background: V2.cobalt, color: "#FFFFFF" } : p.vintage && !p.sold ? { background: ED.fill, color: "#FFFFFF" } : { background: "#FFFFFF", color: ED.ink }) }}>
              {pieceTag(p)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
