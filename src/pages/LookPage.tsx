// One shoppable look (/looks/<slug>, Dec 8, 2026). Everything comes from src/content/looks, a dated editorial snapshot
// of real products (not a live product source). The same data builds the crawler HTML in content/looks/staticHtml.ts.
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAnalysis } from "@/contexts/AnalysisContext";
import { lookToItems } from "@/lib/fromLook";
import { Helmet } from "react-helmet-async";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { ED, loadHomeSerif } from "@/components/home/v2/editorial";
import LookCard from "@/components/looks/LookCard";
import Scene from "@/components/looks/Scene";
import PhotoCta from "@/components/looks/PhotoCta";
import { moreLooks } from "@/content/looks";
import { lookFaq, lookGroups, lookImg, lookMix, lookOg, lookTotal, longDate, money, pieceTag, SHIPPING_NOTE, similarHref, type LookPiece, type ShopLook } from "@/content/looks/types";
import { lookJsonLd } from "@/content/looks/staticHtml";
import { conciergeHref } from "@/content/journal/types";

const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;

const shopBtn = "min-h-[50px] px-6 inline-flex items-center justify-center text-[15px] font-semibold no-underline whitespace-nowrap";

/** The tappable scene, with the picked piece and its Shop button right under it so nothing in the picture is covered. */
function SceneShop({ look, picked, onPick }: { look: ShopLook; picked: string; onPick: (img: string) => void }) {
  const p = look.pieces.find((x) => x.img === picked) ?? look.pieces[0];
  return (
    <section aria-label="Shop the picture">
      <div className="-mx-5 sm:mx-0"><Scene look={look} eager picked={p.img} onPick={onPick} /></div>
      <div className="flex items-center gap-4 py-4 border-b-[1.5px]" style={{ borderColor: ED.ink }}>
        <img src={lookImg(look, `${p.img}.webp`)} alt="" width={360} height={420} className={`w-[72px] h-[84px] object-cover flex-none ${p.sold ? "opacity-50" : ""}`} style={{ background: ED.stone }} />
        <div className="flex-1 min-w-0" aria-live="polite">
          <p className="m-0 text-[20px] lg:text-[23px] leading-tight" style={serif}>{p.name}</p>
          <p className="m-0 mt-1 text-[14px] leading-snug" style={{ color: ED.body }}>{[p.shop, p.size].filter(Boolean).join(" · ")}</p>
          <p className="m-0 mt-0.5 text-[15px] font-semibold" style={{ color: p.vintage && !p.sold ? ED.accent : ED.ink }}>{pieceTag(p)}</p>
        </div>
        {p.sold
          ? <Link to={similarHref(p)} rel="nofollow" className={shopBtn} style={{ background: ED.fill, color: "#FFFFFF" }}>Find similar</Link>
          : <a href={p.url} target="_blank" rel="noopener nofollow sponsored" aria-label={`Shop the ${p.name}, opens in a new tab`} className={shopBtn} style={{ background: ED.fill, color: "#FFFFFF" }}>Shop</a>}
      </div>
    </section>
  );
}

function Piece({ look, p }: { look: ShopLook; p: LookPiece }) {
  const btn = "min-h-[44px] px-4 inline-flex items-center text-[14px] font-semibold border whitespace-nowrap";
  return (
    <li className="flex gap-4 py-4 border-t" style={{ borderColor: ED.hair }}>
      <img src={lookImg(look, `${p.img}.webp`)} alt={p.name} width={360} height={420} loading="lazy" className={`w-[84px] h-[98px] object-cover flex-shrink-0 ${p.sold ? "opacity-50" : ""}`} style={{ background: ED.stone }} />
      <div className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex-[1_1_180px] min-w-0">
          <h3 className="m-0 text-[17px] leading-snug font-semibold">{p.name}</h3>
          <p className="m-0 mt-0.5 text-[14px]" style={{ color: ED.body }}>
            {[p.shop, p.size].filter(Boolean).join(" · ")} · <span style={p.vintage ? { color: ED.accent, fontWeight: 600 } : undefined}>{p.vintage ? `${p.vintage} vintage` : "New"}</span>
          </p>
          {p.details && <p className="m-0 mt-0.5 text-[13px]" style={{ color: ED.body }}>{p.details}</p>}
          {p.sold && <p className="m-0 mt-0.5 text-[13px] font-semibold">Sold.{p.vintage ? " It was one of a kind." : ""}</p>}
        </div>
        <div className="flex items-center gap-4">
          <span className={`text-[16px] font-semibold ${p.sold ? "line-through" : ""}`} style={{ fontVariantNumeric: "tabular-nums", color: p.sold ? ED.muted : ED.ink }}>{money(p.price)}</span>
          {p.sold
            ? <Link to={similarHref(p)} rel="nofollow" aria-label={`Find something like ${p.name}`} className={btn} style={{ borderColor: ED.ink, color: ED.ink }}>Find similar</Link>
            : <a href={p.url} target="_blank" rel="noopener nofollow sponsored" aria-label={`Shop ${p.name} at ${p.shop}, opens in a new tab`} className={btn} style={{ borderColor: ED.ink, color: ED.ink }}>Shop</a>}
        </div>
      </div>
    </li>
  );
}

/** Make It Mine (Dec 17, 2026): opens the results screen with this look's pieces as the starting look. No AI call. */
function MakeItMine({ look }: { look: ShopLook }) {
  const navigate = useNavigate();
  const { startFromLook, setLookPrefs } = useAnalysis();
  const { hash } = useLocation();
  // Links to #make-it-mine land on this box; the router doesn't scroll to it by itself.
  useEffect(() => {
    if (hash !== "#make-it-mine") return;
    const t = window.setTimeout(() => document.getElementById("make-it-mine")?.scrollIntoView?.({ block: "center" }), 60);
    return () => window.clearTimeout(t);
  }, [hash, look.slug]);
  const start = () => {
    const { items, fromLook } = lookToItems(look);
    setLookPrefs({ size: null, tier: "midRange" });
    startFromLook(items, lookImg(look, "cover.webp"), fromLook);
    navigate("/results");
  };
  return (
    <div id="make-it-mine" className="mt-7 p-5 scroll-mt-6" style={{ background: ED.band }}>
      <h2 className="m-0 text-[26px] leading-tight" style={serif}>Make it yours</h2>
      <p className="mt-1.5 mb-4 text-[15px] leading-relaxed" style={{ color: ED.body }}>Swap any piece, take off what you already own, and see it at other prices in your size.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={start} className="min-h-[52px] px-7 inline-flex items-center justify-center text-[15px] font-semibold" style={{ background: ED.fill, color: "#FFFFFF" }}>Make it mine</button>
        <Link to={conciergeHref(look.prompt)} rel="nofollow" className="min-h-[52px] px-6 inline-flex items-center justify-center text-[15px] font-semibold border-[1.5px]" style={{ borderColor: ED.ink, color: ED.ink, background: "#FFFFFF" }}>Restyle it with the Concierge</Link>
      </div>
    </div>
  );
}

export default function LookPage({ look }: { look: ShopLook }) {
  useEffect(loadHomeSerif, []);
  const [picked, setPicked] = useState(look.pieces[0].img);
  // More looks swaps the look without leaving this page, so start again on its first piece.
  useEffect(() => setPicked(look.pieces[0].img), [look]);
  const og = `https://matchmystyle.app${lookOg(look)}`;
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <Helmet>
        <meta property="og:type" content="article" />
        <meta property="og:image" content={og} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(lookJsonLd(look))}</script>
      </Helmet>
      <TopNav active="looks" bg={ED.page} />
      <main>
        <article className="max-w-[1200px] mx-auto px-5 lg:px-8 pt-6 lg:pt-10">
          <nav aria-label="Breadcrumb" className="mb-4 text-[13px]" style={{ color: ED.body }}>
            <Link to="/" style={{ color: ED.body }}>Home</Link> / <Link to="/looks" style={{ color: ED.body }}>Looks</Link>
          </nav>
          <div className="grid gap-8 lg:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start">
            {look.scene
              ? <SceneShop look={look} picked={picked} onPick={setPicked} />
              : <img src={lookImg(look, "cover.webp")} alt={look.coverAlt} width={1080} height={1440} className="w-full h-auto block lg:sticky lg:top-6" style={{ background: ED.stone }} />}
            <div>
              <h1 className="m-0 text-[40px] lg:text-[56px] leading-[1.02]" style={serif}>{look.title}</h1>
              <p className="mt-4 mb-0 text-[17px] leading-relaxed" style={{ color: ED.body }}>{look.intro}</p>
              <p className="mt-4 mb-0 text-[16px]"><b>{lookTotal(look)}</b> for the whole look · {lookMix(look)} · {look.sizes}</p>
              {lookGroups(look).map((g) => (
                <section key={g.title} aria-label={g.title}>
                  <div className="mt-7 mb-3 flex items-baseline justify-between gap-4">
                    <h2 className="m-0 text-[28px]" style={serif}>{g.title}</h2>
                    <span className="text-[16px]" style={{ color: ED.body, fontVariantNumeric: "tabular-nums" }}>{g.total}</span>
                  </div>
                  <ul className="m-0 p-0 list-none">{g.pieces.map((p) => <Piece key={p.url} look={look} p={p} />)}</ul>
                </section>
              ))}
              <div className="pt-4 border-t flex justify-between text-[18px] font-semibold" style={{ borderColor: ED.ink }}>
                <span>Whole look</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{lookTotal(look)}</span>
              </div>
              <p className="mt-2 mb-0 text-[13px] leading-relaxed" style={{ color: ED.body }}>
                {SHIPPING_NOTE} Prices checked <time dateTime={look.checked}>{longDate(look.checked)}</time> and can change.
              </p>
              <MakeItMine look={look} />
            </div>
          </div>

          {look.scene && (
            <section aria-labelledby="up-close" className="mt-14 lg:mt-20 max-w-[720px] mx-auto">
              <h2 id="up-close" className="m-0 mb-4 text-[30px] lg:text-[34px] leading-tight" style={serif}>Seen up close</h2>
              <img src={lookImg(look, look.scene.flat ?? "cover.webp")} alt={look.coverAlt} width={1080} height={1440} loading="lazy" className="w-full max-w-[480px] h-auto block" style={{ background: ED.stone }} />
            </section>
          )}

          <div className="max-w-[720px] mx-auto mt-14 lg:mt-20">
            <h2 className="m-0 mb-4 text-[30px] lg:text-[34px] leading-tight" style={serif}>{look.how.heading}</h2>
            <ol className="m-0 pl-5 list-decimal text-[17px] leading-relaxed space-y-2">{look.how.tips.map((t) => <li key={t}>{t}</li>)}</ol>
            {look.related && <p className="mt-5 mb-0"><Link to={look.related.href} className="text-[16px] underline underline-offset-4" style={{ color: ED.ink }}>{look.related.label}</Link></p>}
            <section aria-labelledby="look-faq" className="mt-12">
              <h2 id="look-faq" className="m-0 mb-2 text-[30px] lg:text-[34px]" style={serif}>Questions</h2>
              {lookFaq(look).map((f) => (
                <div key={f.q} className="py-4 border-t" style={{ borderColor: ED.hair }}>
                  <h3 className="m-0 mb-1.5 text-[17px] font-semibold">{f.q}</h3>
                  <p className="m-0 text-[16px] leading-relaxed" style={{ color: ED.body }}>{f.a}</p>
                </div>
              ))}
            </section>
          </div>
        </article>
        <PhotoCta />
        <section aria-labelledby="more-looks" className="max-w-[1200px] mx-auto px-5 lg:px-8 mt-12">
          <h2 id="more-looks" className="m-0 mb-4 text-[28px]" style={serif}>More looks</h2>
          <ul className="m-0 p-0 list-none grid gap-x-4 gap-y-8 sm:gap-x-6 grid-cols-2 sm:grid-cols-3">{moreLooks(look.slug).map((l) => <li key={l.slug}><LookCard look={l} /></li>)}</ul>
        </section>
      </main>
      <SiteFooter />
      <TabBar active="looks" />
    </div>
  );
}
