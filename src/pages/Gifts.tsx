// Gift guide (/gifts, Dec 9, 2026): three cards of real gifts by budget. Each gift links to its shop; there is no
// "whole look" total because nobody buys every gift. Crawler HTML is built by content/gifts/staticHtml.ts.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { ED, loadHomeSerif } from "@/components/home/v2/editorial";
import PhotoCta from "@/components/looks/PhotoCta";
import { GIFTS_META, gifts, giftImg, giftRange, type GiftGuide } from "@/content/gifts";
import { giftsJsonLd } from "@/content/gifts/staticHtml";
import { longDate, money, SHIPPING_NOTE, type LookPiece } from "@/content/looks/types";

const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;
const btn = "min-h-[44px] px-4 inline-flex items-center text-[14px] font-semibold border whitespace-nowrap";

function Gift({ g, p }: { g: GiftGuide; p: LookPiece }) {
  return (
    <li className="flex gap-4 py-4 border-t" style={{ borderColor: ED.hair }}>
      <img src={giftImg(g, `${p.img}.webp`)} alt={p.name} width={360} height={420} loading="lazy" className="w-[84px] h-[98px] object-cover flex-shrink-0" style={{ background: ED.stone }} />
      <div className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex-[1_1_180px] min-w-0">
          <h3 className="m-0 text-[17px] leading-snug font-semibold">{p.name}</h3>
          <p className="m-0 mt-0.5 text-[14px]" style={{ color: ED.body }}>
            {[p.shop, p.size].filter(Boolean).join(" · ")} · <span style={p.vintage ? { color: ED.accent, fontWeight: 600 } : undefined}>{p.vintage ? "Vintage" : "New"}</span>
          </p>
          {p.details && <p className="m-0 mt-0.5 text-[13px]" style={{ color: ED.body }}>{p.details}</p>}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[16px] font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>{money(p.price)}</span>
          <a href={p.url} target="_blank" rel="noopener nofollow sponsored" aria-label={`Shop ${p.name} at ${p.shop}, opens in a new tab`} className={btn} style={{ borderColor: ED.ink, color: ED.ink }}>Shop</a>
        </div>
      </div>
    </li>
  );
}

export default function Gifts() {
  useEffect(loadHomeSerif, []);
  const og = `https://matchmystyle.app/images/gifts/og.jpg`;
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <Helmet>
        <meta property="og:image" content={og} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(giftsJsonLd())}</script>
      </Helmet>
      <TopNav active="looks" bg={ED.page} />
      <main>
        <div className="max-w-[1200px] mx-auto px-5 lg:px-8 pt-6 lg:pt-10">
          <nav aria-label="Breadcrumb" className="mb-4 text-[13px]" style={{ color: ED.body }}>
            <Link to="/" style={{ color: ED.body }}>Home</Link> / <Link to="/looks" style={{ color: ED.body }}>Looks</Link>
          </nav>
          <p className="m-0 mb-2 text-[12px] uppercase tracking-[0.14em] font-semibold" style={{ color: ED.accent }}>{GIFTS_META.eyebrow}</p>
          <h1 className="m-0 [text-wrap:balance] text-[44px] lg:text-[68px] leading-[1.02]" style={serif}>{GIFTS_META.heading}</h1>
          <p className="mt-3 mb-0 text-[17px] max-w-[620px] leading-relaxed" style={{ color: ED.body }}>{GIFTS_META.intro}</p>
          <nav aria-label="Budgets" className="mt-5 flex flex-wrap gap-2">
            {gifts.map((g) => <a key={g.id} href={`#${g.id}`} className="min-h-[44px] px-4 inline-flex items-center text-[14px] font-semibold border no-underline" style={{ borderColor: ED.ink, color: ED.ink }}>{g.title.split(",")[0].replace("Gifts under $40", "Under $40").replace("One good thing", "Under $100").replace("Stocking stuffers", "Under $15")}</a>)}
          </nav>
          {gifts.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="mt-12 lg:mt-16 pt-6 border-t scroll-mt-6" style={{ borderColor: ED.ink }}>
              <div className="grid gap-8 lg:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start">
                <img src={giftImg(g, "cover.webp")} alt={g.coverAlt} width={1080} height={1440} loading="lazy" className="w-full h-auto block lg:sticky lg:top-6" style={{ background: ED.stone }} />
                <div>
                  <h2 id={`${g.id}-h`} className="m-0 text-[34px] lg:text-[46px] leading-[1.05]" style={serif}>{g.title}</h2>
                  <p className="mt-3 mb-0 text-[17px] leading-relaxed" style={{ color: ED.body }}>{g.intro}</p>
                  <p className="mt-3 mb-4 text-[16px] font-semibold">{giftRange(g)}</p>
                  <ul className="m-0 p-0 list-none">{g.gifts.map((p) => <Gift key={p.url} g={g} p={p} />)}</ul>
                </div>
              </div>
            </section>
          ))}
          <p className="mt-10 mb-0 text-[13px] leading-relaxed max-w-[720px]" style={{ color: ED.body }}>
            Most vintage pieces are one of a kind, so when one sells it's gone. {SHIPPING_NOTE} Prices checked <time dateTime={GIFTS_META.checked}>{longDate(GIFTS_META.checked)}</time> and can change.
          </p>
        </div>
        <PhotoCta />
      </main>
      <SiteFooter />
      <TabBar active="looks" />
    </div>
  );
}
