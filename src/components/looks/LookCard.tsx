// One look as a card: cover, title, sizes and the whole-look total. Used on /looks, look pages and Home.
import { Link } from "react-router-dom";
import { ED } from "@/components/home/v2/editorial";
import { lookImg, lookMix, lookPath, lookTotal, type ShopLook } from "@/content/looks/types";

export default function LookCard({ look, eager }: { look: ShopLook; eager?: boolean }) {
  return (
    <Link to={lookPath(look)} className="group block no-underline" style={{ color: ED.ink }}>
      <div className="relative aspect-[3/4] overflow-hidden" style={{ background: "#EFECE6" }}>
        <img src={lookImg(look, "cover.webp")} alt={look.coverAlt} width={1080} height={1440} loading={eager ? "eager" : "lazy"} className="w-full h-full object-cover block" />
        {look.plus && <span className="absolute left-0 bottom-0 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white" style={{ background: ED.ink }}>Plus</span>}
      </div>
      <h3 className="mt-3 mb-0 text-[22px] lg:text-[26px] leading-tight group-hover:underline underline-offset-4" style={{ fontFamily: ED.serif, fontWeight: 400 }}>{look.title}</h3>
      <p className="mt-1 mb-0 text-[14px]" style={{ color: ED.ink }}>{lookMix(look)} · {lookTotal(look)}</p>
      <p className="mt-0.5 mb-0 text-[14px]" style={{ color: ED.body }}>{look.sizes}</p>
    </Link>
  );
}
