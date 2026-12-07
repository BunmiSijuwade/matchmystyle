// Journal index (/journal, Dec 5, 2026): lists Journal articles. Static HTML for crawlers is built by staticHtml.ts.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { ED, loadHomeSerif } from "@/components/home/v2/editorial";
import { entries } from "@/content/journal";

export default function Journal() {
  useEffect(loadHomeSerif, []);
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <TopNav active="journal" bg={ED.page} />
      <main className="max-w-[1200px] mx-auto px-5 lg:px-8 pt-10 lg:pt-16">
        <h1 className="m-0 text-[44px] lg:text-[68px] leading-[1.02]" style={{ fontFamily: ED.serif, fontWeight: 400 }}>Journal</h1>
        <p className="mt-4 mb-0 text-[17px]" style={{ color: ED.body }}>Style notes from MatchMyStyle, with real pieces to shop in your size.</p>
        <ul className="m-0 mt-10 p-0 list-none grid gap-8 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
          {entries.map(({ article }) => (
          <li key={article.slug} className="border-t pt-4" style={{ borderColor: ED.ink }}>
            <Link to={article.path} className="block no-underline" style={{ color: ED.ink }}>
              <div className="aspect-[2272/1200] overflow-hidden" style={{ background: ED.band }}>
                <img src={article.hero.src} alt={article.hero.alt} loading="lazy" className="w-full h-full object-cover block" />
              </div>
              <h2 className="mt-4 mb-0 text-[30px] leading-tight" style={{ fontFamily: ED.serif, fontWeight: 400 }}>{article.title}</h2>
              <p className="mt-2 mb-0 text-[15px]" style={{ color: ED.body }}>{article.description}</p>
              <p className="mt-2 mb-0 text-[13px]" style={{ color: ED.body }}>{article.dateLabel} · {article.readTime}</p>
            </Link>
          </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
      <TabBar active="journal" />
    </div>
  );
}
