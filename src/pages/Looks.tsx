// Looks index (/looks, Dec 8, 2026): the 12 newest shoppable looks. Crawler HTML is built by content/looks/staticHtml.ts.
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { ED, loadHomeSerif } from "@/components/home/v2/editorial";
import LookCard from "@/components/looks/LookCard";
import PhotoCta from "@/components/looks/PhotoCta";
import { Link } from "react-router-dom";
import { GIFTS_META, gifts, giftImg } from "@/content/gifts";
import { giftCount } from "@/components/looks/GiftCard";
import { LOOKS_META, looks, newest, recent } from "@/content/looks";
import { lookImg } from "@/content/looks/types";
import { looksJsonLd } from "@/content/looks/staticHtml";

const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;

export default function Looks() {
  useEffect(loadHomeSerif, []);
  const og = `https://matchmystyle.app${lookImg(looks[0], "og.jpg")}`;
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <Helmet>
        <meta property="og:image" content={og} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(looksJsonLd())}</script>
      </Helmet>
      <TopNav active="looks" bg={ED.page} />
      <main>
        <div className="max-w-[1200px] mx-auto px-5 lg:px-8 pt-8 lg:pt-14">
          <p className="m-0 mb-2 text-[12px] uppercase tracking-[0.14em] font-semibold" style={{ color: ED.accent }}>{LOOKS_META.eyebrow}</p>
          <h1 className="m-0 [text-wrap:balance] text-[44px] lg:text-[68px] leading-[1.02]" style={serif}>{LOOKS_META.heading}</h1>
          <p className="mt-3 mb-0 text-[17px] max-w-[620px] leading-relaxed" style={{ color: ED.body }}>{LOOKS_META.intro}</p>
          <Link to={GIFTS_META.path} className="group mt-8 lg:mt-10 grid grid-cols-[96px_minmax(0,1fr)] sm:grid-cols-[140px_minmax(0,1fr)] gap-4 sm:gap-6 items-center p-3 sm:p-4 no-underline" style={{ background: ED.band, color: ED.ink }}>
            <img src={giftImg(gifts[1] ?? gifts[0], "cover.webp")} alt="" width={1080} height={1440} loading="lazy" className="w-full h-auto block" />
            <div>
              <p className="m-0 text-[12px] uppercase tracking-[0.14em] font-semibold" style={{ color: ED.accent }}>{GIFTS_META.eyebrow}</p>
              <h2 className="m-0 mt-1 text-[24px] lg:text-[34px] leading-tight group-hover:underline underline-offset-4" style={serif}>{GIFTS_META.heading}</h2>
              <p className="m-0 mt-1 text-[15px]" style={{ color: ED.body }}>{giftCount} gifts under $15, $40 and $100. Every shop and price listed.</p>
            </div>
          </Link>
          <h2 className="mt-8 lg:mt-10 mb-4 pt-4 border-t text-[26px] lg:text-[30px]" style={{ ...serif, borderColor: ED.ink }}>Just added</h2>
          <ul className="m-0 p-0 list-none grid gap-8 sm:gap-6 sm:grid-cols-3">{newest.map((l, i) => <li key={l.slug}><LookCard look={l} eager={i === 0} /></li>)}</ul>
          {recent.length > 0 && (
            <>
              <h2 className="mt-12 lg:mt-16 mb-4 pt-4 border-t text-[26px] lg:text-[30px]" style={{ ...serif, borderColor: ED.ink }}>Recent looks</h2>
              <ul className="m-0 p-0 list-none grid gap-x-4 gap-y-8 sm:gap-x-6 grid-cols-2 sm:grid-cols-3">{recent.map((l) => <li key={l.slug}><LookCard look={l} /></li>)}</ul>
            </>
          )}
        </div>
        <PhotoCta />
      </main>
      <SiteFooter />
      <TabBar active="looks" />
    </div>
  );
}
