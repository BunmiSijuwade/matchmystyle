// Home (Dec 8, 2026 mockup "C2"): a clothing rail of pieces from the newest Looks with an empty hanger for your own
// photo, then the three services (photo match, Concierge, Looks), new looks and the Journal. No backend calls here.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { V2 } from "@/lib/redesign";
import { ED, caps, loadHomeSerif } from "@/components/home/v2/editorial";
import Rail from "@/components/home/v2/Rail";
import ThreeWays from "@/components/home/v2/ThreeWays";
import LookCard from "@/components/looks/LookCard";
import { latest } from "@/content/journal";
import { looks } from "@/content/looks";

const journalArticle = latest.article;
const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;
const cta = "min-h-[52px] px-6 inline-flex items-center justify-center border text-[15px] font-bold no-underline";

export default function HomeV2() {
  useEffect(loadHomeSerif, []);
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <TopNav active="home" bg={ED.page} />
      <main>
        <section className="pt-7 lg:pt-11" style={{ background: ED.band }}>
          <div className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h1 className="m-0 text-[clamp(38px,12vw,76px)] lg:text-[88px] leading-[0.98] tracking-[-0.01em]" style={serif}>
              <span className="whitespace-nowrap">A little vintage,</span><br /><em>a little new.</em>
            </h1>
            <div className="max-w-[460px]">
              <p className="m-0 mb-4 text-[16px] lg:text-[17px] leading-relaxed" style={{ color: ED.body }}>Shop full outfits that mix vintage with new. Or show us one you love and we'll find similar pieces in your size.</p>
              <div className="flex flex-wrap gap-3">
                <Link to="/analyzer" className={cta} style={{ background: ED.fill, borderColor: ED.fill, color: "#FFFFFF" }}>Upload a photo</Link>
                <Link to="/looks" className={cta} style={{ borderColor: ED.ink, color: ED.ink }}>Shop the looks</Link>
              </div>
            </div>
          </div>
          <Rail />
        </section>

        <ThreeWays />

        <section aria-labelledby="home-looks" className="border-b" style={{ borderColor: V2.line }}>
          <div className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 py-11 lg:py-16">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 mb-5 lg:mb-6">
              <h2 id="home-looks" className="m-0 text-[32px] lg:text-[44px] leading-[1.08]" style={serif}>New looks</h2>
              <Link to="/looks" className="min-h-[44px] inline-flex items-center text-[15px] font-bold underline underline-offset-4" style={{ color: ED.ink }}>See all looks</Link>
            </div>
            <ul className="list-none m-0 p-0 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-6">{looks.slice(0, 4).map((l) => <li key={l.slug}><LookCard look={l} /></li>)}</ul>
          </div>
        </section>

        {/* Journal teaser (Dec 7, 2026): links to the latest article; on phones this and the footer are the way into the Journal. */}
        <section aria-labelledby="journal-teaser">
          <Link to={journalArticle.path} className="group max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 py-10 lg:py-14 grid gap-6 lg:gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center no-underline" style={{ color: V2.ink }}>
            <div className="overflow-hidden aspect-[2272/1200]" style={{ background: ED.band }}>
              <img src={journalArticle.hero.src} alt={journalArticle.hero.alt} loading="lazy" className="w-full h-full object-cover block" />
            </div>
            <div className="flex flex-col gap-3 lg:gap-4">
              <p className={`m-0 text-[13px] font-semibold ${caps}`} style={{ color: ED.accent }}>From the Journal</p>
              <h2 id="journal-teaser" className="m-0 text-[34px] lg:text-[52px] leading-[1]" style={{ fontFamily: ED.serif, fontWeight: 400 }}>{journalArticle.title}</h2>
              <p className="m-0 text-[17px] lg:text-[19px] italic leading-snug" style={{ fontFamily: ED.serif, color: V2.muted }}>{journalArticle.dek}</p>
              <p className="m-0 text-[14px]" style={{ color: V2.muted }}>Three looks to shop · {journalArticle.readTime}</p>
              <span className="self-start mt-1 min-h-[48px] px-6 inline-flex items-center text-[13px] font-bold uppercase tracking-[0.12em] group-hover:opacity-90" style={{ background: V2.fill, color: V2.paper }}>Read the story</span>
            </div>
          </Link>
        </section>

      </main>
      <SiteFooter />
      <TabBar active="home" />
    </div>
  );
}
