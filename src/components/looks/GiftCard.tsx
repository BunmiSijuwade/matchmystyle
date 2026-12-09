// The gift guide as a card, shaped like a LookCard so it sits in the Home row and on /looks.
import { Link } from "react-router-dom";
import { ED } from "@/components/home/v2/editorial";
import { GIFTS_META, gifts, giftImg } from "@/content/gifts";
import { money } from "@/content/looks/types";

export const giftCount = gifts.reduce((n, g) => n + g.gifts.length, 0);
const prices = gifts.flatMap((g) => g.gifts.map((p) => p.price));

export default function GiftCard() {
  const g = gifts.find((x) => x.id === "gifts-under-40") ?? gifts[0];
  return (
    <Link to={GIFTS_META.path} className="group block no-underline" style={{ color: ED.ink }}>
      <div className="relative aspect-[3/4] overflow-hidden" style={{ background: ED.stone }}>
        <img src={giftImg(g, "cover.webp")} alt={g.coverAlt} width={1080} height={1440} loading="lazy" className="w-full h-full object-cover block" />
        <span className="absolute left-0 bottom-0 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white" style={{ background: ED.fill }}>Gift guide</span>
      </div>
      <h3 className="mt-3 mb-0 text-[22px] lg:text-[26px] leading-tight group-hover:underline underline-offset-4" style={{ fontFamily: ED.serif, fontWeight: 400 }}>{GIFTS_META.heading}</h3>
      <p className="mt-1 mb-0 text-[14px]">{giftCount} gifts · {money(Math.min(...prices))} to {money(Math.max(...prices))}</p>
      <p className="mt-0.5 mb-0 text-[14px]" style={{ color: ED.body }}>Under $15, $40 and $100</p>
    </Link>
  );
}
