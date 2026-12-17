// Home (Dec 17, 2026 mockup "Main"): the "Good style is in the mix" hero with rotating looks and Upload a photo, then the
// clothing rail (Dec 8), new looks and the Journal. "Three ways to get dressed" was removed Dec 17. No backend calls here.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { V2 } from "@/lib/redesign";
import { ED, caps, loadHomeSerif } from "@/components/home/v2/editorial";
import Rail from "@/components/home/v2/Rail";
import Hero from "@/components/home/v2/Hero";
import LooksRow from "@/components/home/v2/LooksRow";
import { latest } from "@/content/journal";
import { looks } from "@/content/looks";

const journalArticle = latest.article;
const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;

export default function HomeV2() {
  useEffect(loadHomeSerif, []);
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <TopNav active="home" bg={ED.page} />
      <main>
        <Hero />

        <section aria-labelledby="rail-h" className="pt-9 lg:pt-12" style={{ background: ED.band }}>
          <h2 id="rail-h" className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 m-0 text-[32px] lg:text-[44px] leading-[1.08]" style={serif}>On the rail, put together</h2>
          <Rail />
        </section>

        <section aria-labelledby="home-looks" className="border-b" style={{ borderColor: V2.line }}>
          <div className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 py-11 lg:py-16">
            <LooksRow looks={looks} headingId="home-looks" />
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
