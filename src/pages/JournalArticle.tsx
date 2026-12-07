// Journal article page, used by every entry in src/content/journal/index.ts. Words, looks and picks come from that
// entry's file, a dated editorial snapshot of real catalog products (not a live product source).
// The same data builds static HTML at build time (staticHtml.ts) so crawlers that don't run JavaScript can read it.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { ED, loadHomeSerif } from "@/components/home/v2/editorial";
import { conciergeHref, type JournalEntry, type Look } from "@/content/journal/types";
import { articleJsonLd } from "@/content/journal/staticHtml";

const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;
const eyebrow = "text-[12px] uppercase tracking-[0.14em] font-semibold";
const RED = "#B3141C";
const COBALT = "#1F3FD8";

/** `stacked` articles sit on deeper board colors, so their board text is all ink to stay readable. */
function LookBoard({ look, stacked }: { look: Look; stacked: boolean }) {
  const accent = stacked ? ED.ink : ED.accent;
  const n = look.id.replace("look-", "");
  return (
    <section aria-labelledby={`${look.id}-h`} className="max-w-[1200px] mx-auto mt-12 px-5 lg:px-8">
      <div className="md:hidden mb-3">
        <p className={`m-0 mb-1 ${eyebrow}`} style={{ color: ED.accent }}>{look.kicker}</p>
        <p aria-hidden="true" className="m-0 text-[28px] leading-tight" style={serif}>{look.title}</p>
        <p className="m-0 mt-1 text-[13px]" style={{ color: ED.body }}>The look as styled <b style={{ color: ED.ink }}>{look.total}</b></p>
      </div>
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "1200 / 700", background: look.bg }}>
        {look.placed.map((p, i) => (
          <img key={p.img} src={p.img} alt={p.alt} loading="lazy" className="absolute block"
            style={{ left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%`, transform: p.rot ? `rotate(${p.rot}deg)` : undefined, zIndex: i + 1 }} />
        ))}
        <div className="absolute text-right z-10 max-md:sr-only" style={{ right: "4%", top: "6%", width: "26%" }}>
          <p className={`m-0 mb-2 ${eyebrow}`} style={{ color: accent }}>{look.kicker}</p>
          <h3 id={`${look.id}-h`} className="m-0 leading-[1.02]" style={{ ...serif, fontSize: "clamp(22px, 3.4vw, 44px)", color: ED.ink }}>{look.title}</h3>
          <div aria-hidden="true" className="mt-3 hidden sm:flex justify-end gap-1.5">
            {look.palette.map((c) => <span key={c} className="w-[18px] h-[18px] rounded-full" style={{ background: c }} />)}
          </div>
          <p className="mt-3 mb-0 text-[13px]" style={{ color: stacked ? ED.ink : ED.body }}>The look as styled <b style={{ color: ED.ink }}>{look.total}</b></p>
        </div>
        {look.picks.map((k) => (
          <a key={k.url} href={k.url} target="_blank" rel="noopener nofollow" className="absolute z-10 hidden md:block text-[12px] leading-[1.4] no-underline"
            style={{ left: `${k.left}%`, top: `${k.top}%`, color: ED.ink }}>
            <span className="block text-[10px] uppercase tracking-[0.12em] font-semibold" style={{ color: k.disruptor ? (n === "1" ? COBALT : n === "2" ? RED : "#6E5F00") : accent }}>{k.role}</span>
            {k.label}
          </a>
        ))}
      </div>
      {/* On phones the labels don't fit on the board, so the pieces are listed below it. */}
      <ul className="md:hidden m-0 mt-3 p-0 list-none grid gap-2 text-[14px]">
        {look.picks.map((k) => (
          <li key={k.url}><span className="text-[11px] uppercase tracking-[0.12em] font-semibold" style={{ color: ED.accent }}>{k.role} </span>
            <a href={k.url} target="_blank" rel="noopener nofollow" style={{ color: ED.ink }}>{k.brand} {k.name}</a> · {k.price}</li>
        ))}
      </ul>
      {look.tiers && <Tiers look={look} />}
      {look.prompt && (
        <div className="mt-6 border p-5 lg:p-6 flex flex-wrap items-center justify-between gap-4 bg-white" style={{ borderColor: ED.ink }}>
          <div className="flex-1 min-w-[260px]">
            <p className={`m-0 mb-1.5 ${eyebrow}`} style={{ color: ED.accent }}>Make it yours</p>
            <p className="m-0 text-[19px] leading-snug" style={serif}>"{look.prompt}"</p>
            <p className="m-0 mt-2 text-[13px]" style={{ color: ED.body }}>Opens the Concierge with this request. Change any word once you're there.</p>
          </div>
          <Link to={conciergeHref(look.prompt)} className="min-h-[48px] inline-flex items-center px-5 text-[14px] font-semibold whitespace-nowrap" style={{ background: ED.fill, color: "#FFFFFF" }}>Try it in the Concierge →</Link>
        </div>
      )}
    </section>
  );
}

function Tiers({ look }: { look: Look }) {
  const tiers = look.tiers!;
  const [cur, setCur] = useState(1);
  const t = tiers[cur];
  return (
    <div className="mt-6 p-5 lg:p-8" style={{ background: "#F4F2EE" }}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`m-0 mb-1.5 ${eyebrow}`} style={{ color: ED.accent }}>{look.kicker.replace(" · As styled", "")}</p>
          <h4 className="m-0 text-[28px]" style={serif}>Shop it at your price</h4>
        </div>
        <div role="group" aria-label="Price range" className="flex gap-2">
          {tiers.map((x, i) => (
            <button key={x.label} type="button" aria-pressed={i === cur} onClick={() => setCur(i)}
              className="min-h-[44px] px-4 text-[14px] font-medium border"
              style={{ borderColor: ED.ink, background: i === cur ? ED.ink : "transparent", color: i === cur ? "#FFFFFF" : ED.ink }}>{x.label}</button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-5 grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
        {t.tiles.map((p) => (
          <div key={p.url + p.img} className="flex flex-col bg-white">
            <div className="relative h-[280px]" style={{ background: "#EFECE6" }}>
              <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover object-top block" />
              <span className="absolute left-3 top-3 bg-white px-2 py-1 text-[11px] uppercase tracking-[0.08em] font-semibold" style={{ color: ED.ink }}>{p.role}</span>
            </div>
            <div className="p-4 flex flex-col gap-1.5 flex-1">
              <p className="m-0 text-[12px]" style={{ color: ED.body }}>{p.brand}</p>
              <p className="m-0 text-[15px] font-medium leading-snug">{p.name}</p>
              <p className="m-0 text-[13px]" style={{ color: ED.body }}>{p.note}</p>
              <div className="mt-auto pt-3 flex items-center justify-between">
                <span className="text-[16px] font-semibold">{p.price}</span>
                <a href={p.url} target="_blank" rel="noopener nofollow" className="min-h-[44px] inline-flex items-center px-4 text-[13px] font-medium" style={{ background: ED.fill, color: "#FFFFFF" }}>Shop</a>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-[14px]">
        <p className="m-0"><span style={{ color: ED.body }}>Look total</span> <b className="text-[18px]">{t.total}</b> <span style={{ color: ED.body }}>before shipping</span></p>
        <p className="m-0" style={{ color: ED.body }}>{t.note}</p>
      </div>
    </div>
  );
}

const prose = "max-w-[720px] mx-auto px-5 lg:px-8 text-[19px] lg:text-[20px] leading-[1.65]";

export default function JournalArticle({ entry }: { entry: JournalEntry }) {
  const { article, looks } = entry;
  const stacked = article.layout === "stacked";
  useEffect(loadHomeSerif, []);
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <Helmet>
        <meta property="og:type" content="article" />
        <meta property="og:image" content={`https://matchmystyle.app${article.ogImage}`} />
        <meta name="twitter:image" content={`https://matchmystyle.app${article.ogImage}`} />
        <script type="application/ld+json">{JSON.stringify(articleJsonLd(entry))}</script>
      </Helmet>
      <TopNav active="journal" bg={ED.page} />
      <main>
        <article>
          <header className="max-w-[1200px] mx-auto px-5 lg:px-8 pt-8 lg:pt-12">
            <nav aria-label="Breadcrumb" className="mb-4 text-[13px]" style={{ color: ED.body }}>
              <Link to="/" style={{ color: ED.body }}>Home</Link> / <Link to="/journal" style={{ color: ED.body }}>Journal</Link>
            </nav>
            {stacked ? (
              <>
                <p className={`m-0 mb-3 ${eyebrow}`} style={{ color: ED.accent }}>{article.kicker}</p>
                <h1 className="m-0 leading-[1.02]" style={{ ...serif, fontSize: "clamp(44px, 6vw, 76px)" }}>{article.title}</h1>
              </>
            ) : (
              <div className="relative w-full overflow-hidden min-h-[420px]" style={{ aspectRatio: "2272 / 1200", background: "#8A5A30" }}>
                <img src={article.hero.src} alt={article.hero.alt} className="absolute inset-0 w-full h-full object-cover block" style={{ objectPosition: "left center" }} />
                <div className="absolute z-10" style={{ left: "4%", top: "10%", width: "52%" }}>
                  <p className={`m-0 mb-4 ${eyebrow}`} style={{ color: "#F6EFE4" }}>{article.kicker}</p>
                  <h1 className="m-0 leading-[0.95] text-white" style={{ ...serif, fontSize: "clamp(44px, 8vw, 116px)" }}>{article.title}</h1>
                </div>
              </div>
            )}
            <p className="mt-6 mb-0 text-[22px] lg:text-[24px] italic leading-snug max-w-[720px]" style={{ ...serif, color: ED.body }}>{article.dek}</p>
            <p className="mt-4 mb-0 text-[14px]" style={{ color: ED.body }}>
              By <Link to="/about" style={{ color: ED.ink }}>{article.author}</Link> · <time dateTime={article.published}>{article.dateLabel}</time> · {article.readTime}
            </p>
            {stacked && (
              <img src={article.hero.src} alt={article.hero.alt} className="mt-8 w-full h-[260px] md:h-[510px] object-cover block" style={{ background: ED.band }} />
            )}
            {article.takeaways && <aside aria-labelledby="takeaways-h" className="mt-7 max-w-[720px] border-t-2 pt-4" style={{ borderColor: ED.ink }}>
              <h2 id="takeaways-h" className={`m-0 mb-2.5 ${eyebrow}`} style={{ color: ED.accent }}>Key takeaways</h2>
              <ul className="m-0 pl-5 list-disc text-[16px] leading-relaxed">{article.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
            </aside>}
          </header>

          {article.sections.map((s, i) => {
            const look = looks.find((l) => l.id === s.look);
            const board = look && <LookBoard look={look} stacked={stacked} />;
            return (
            <div key={s.id}>
              {stacked && board}
              <div className={`${prose} ${i === 0 ? "mt-12" : stacked && board ? "mt-10" : "mt-16"}`} style={serif}>
                {s.heading && <h2 className="m-0 mb-4 text-[32px] lg:text-[36px] leading-tight" style={serif}>{s.heading}</h2>}
                {s.paragraphs.map((p) => <p key={p.slice(0, 40)} className="m-0 mb-5">{p}</p>)}
              </div>
              {i === 0 && stacked && (
                <section aria-labelledby="rules-h" className="max-w-[1200px] mx-auto mt-10 px-5 lg:px-8">
                  <h2 id="rules-h" className="sr-only">{article.rulesTitle}</h2>
                  <div className="grid gap-7 grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
                    {article.rules.map((r) => (
                      <div key={r.name} className="border-t pt-3.5" style={{ borderColor: ED.ink }}>
                        <h3 className="m-0 text-[26px]" style={serif}>{r.name}</h3>
                        <p className="mt-2 mb-0 text-[16px] leading-relaxed" style={{ color: ED.body }}>{r.text}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {i === 0 && !stacked && (
                <section aria-labelledby="rules-h" className="max-w-[1000px] mx-auto mt-10 px-5 lg:px-8">
                  <div className="border p-6 lg:p-8" style={{ borderColor: ED.ink }}>
                    <h2 id="rules-h" className="m-0 mb-6 text-[30px]" style={serif}>{article.rulesTitle}</h2>
                    <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
                      {article.rules.map((r, j) => (
                        <div key={r.name}>
                          <p className={`m-0 mb-1.5 ${eyebrow}`} style={{ color: j === 2 ? RED : j === 1 ? ED.accent : ED.ink }}>{j + 1} · {r.name}</p>
                          <p className="m-0 text-[15px] leading-relaxed" style={{ color: ED.body }}>{r.text}</p>
                        </div>
                      ))}
                    </div>
                    {article.rulesNote && <p className="mt-6 mb-0 pt-5 border-t text-[14px]" style={{ borderColor: ED.hair, color: ED.body }}>{article.rulesNote}</p>}
                  </div>
                </section>
              )}
              {!stacked && board}
              {s.id === article.quoteAfter && (
                <blockquote className="max-w-[900px] mx-auto mt-16 mb-0 px-5 text-center text-[28px] lg:text-[36px] leading-snug" style={{ ...serif, color: "#857151" }}>
                  "{article.pullQuote}"
                </blockquote>
              )}
            </div>
            );
          })}

          <div className="max-w-[720px] mx-auto px-5 lg:px-8 mt-6 flex flex-wrap gap-3">
            {article.cta ? (
              <Link to={conciergeHref(article.cta.prompt)} className="min-h-[48px] inline-flex items-center px-6 text-[15px] font-semibold" style={{ background: ED.fill, color: "#FFFFFF" }}>{article.cta.label}</Link>
            ) : (<>
            <Link to="/analyzer" className="min-h-[48px] inline-flex items-center px-6 text-[15px] font-semibold" style={{ background: ED.fill, color: "#FFFFFF" }}>Build my look</Link>
            <Link to="/concierge" className="min-h-[48px] inline-flex items-center px-6 text-[15px] font-semibold border" style={{ borderColor: ED.ink, color: ED.ink }}>Ask the Concierge</Link>
            </>)}
            {article.aesthetic && <Link to={article.aesthetic.href} className="min-h-[48px] inline-flex items-center px-2 text-[15px] underline" style={{ color: ED.ink }}>Closest aesthetic: {article.aesthetic.name}</Link>}
          </div>

          <section aria-labelledby="faq-h" className="max-w-[720px] mx-auto px-5 lg:px-8 mt-16">
            <h2 id="faq-h" className="m-0 mb-2 text-[34px]" style={serif}>Questions</h2>
            {article.faq.map((f) => (
              <div key={f.q} className="py-4 border-t" style={{ borderColor: ED.hair }}>
                <h3 className="m-0 mb-1.5 text-[17px] font-semibold">{f.q}</h3>
                <p className="m-0 text-[16px] leading-relaxed" style={{ color: ED.body }}>{f.a}</p>
              </div>
            ))}
          </section>

          <footer className="max-w-[720px] mx-auto px-5 lg:px-8 mt-12 pt-6 border-t text-[13px] leading-relaxed" style={{ borderColor: ED.hair, color: ED.body }}>
            {article.references && <p className="m-0 mb-2"><b style={{ color: ED.ink }}>References.</b> {article.references}</p>}
            <p className="m-0">{article.pricesChecked}</p>
          </footer>
        </article>
      </main>
      <SiteFooter />
      <TabBar active="journal" />
    </div>
  );
}
