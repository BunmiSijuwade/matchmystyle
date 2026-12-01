// Aesthetics guide (/aesthetics, Dec 1, 2026 mockup): every aesthetic from src/data/aesthetics.ts with its
// photo, palette, write-up, signature pieces and how to wear it. Each card opens the Concierge's local (no-AI)
// look for that aesthetic via ?aesthetic=<slug>. No products are shown here, so no catalog rules apply.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { TopNav, TabBar, SiteFooter } from "@/components/v2/SiteNav";
import { AESTHETICS } from "@/data/aesthetics";
import { ED, loadHomeSerif } from "@/components/home/v2/editorial";

const serif = { fontFamily: ED.serif, fontWeight: 400 } as const;

export default function Aesthetics() {
  useEffect(loadHomeSerif, []);
  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: ED.page, color: ED.ink }}>
      <TopNav active="aesthetics" bg={ED.page} />
      <main>
        <section className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 pt-10 lg:pt-16 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex-1 min-w-0 basis-[520px] max-w-[720px]">
              <p className="m-0 mb-3 text-[14px] font-semibold" style={{ color: ED.accent }}>The MatchMyStyle aesthetics</p>
              <h1 className="m-0 text-[40px] lg:text-[68px] leading-[1.02] tracking-[-0.01em] [text-wrap:balance]" style={serif}>
                Twelve ways New York gets dressed
              </h1>
              <p className="mt-5 mb-0 text-[17px] max-w-[600px]" style={{ color: ED.body }}>
                Most people are a mix of two or three. Read through, find the ones that feel like you, then shop them in your size.
              </p>
            </div>
            <Link to="/analyzer" className="inline-flex items-center min-h-[48px] px-6 text-[15px] font-semibold" style={{ background: ED.fill, color: "#FFFFFF" }}>
              Find my aesthetic from a photo
            </Link>
          </div>

          <nav aria-label="Jump to an aesthetic" className="mt-10 flex flex-wrap gap-2">
            {AESTHETICS.map((a) => (
              <a key={a.slug} href={`#${a.slug}`} className="inline-flex items-center gap-2 min-h-[44px] px-3.5 border text-[14px] font-medium"
                style={{ borderColor: ED.hair, color: ED.ink }}>
                <span aria-hidden="true" className="w-3 h-3 border" style={{ background: a.palette[0], borderColor: ED.hair }} />
                {a.name}
              </a>
            ))}
          </nav>
        </section>

        <section className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 pb-20 grid gap-x-8 gap-y-16 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
          {AESTHETICS.map((a) => (
            <article key={a.slug} id={a.slug} aria-labelledby={`${a.slug}-name`} className="flex flex-col border-t pt-4 scroll-mt-6" style={{ borderColor: ED.ink }}>
              {a.image && (
                <div className="aspect-[3/4] overflow-hidden" style={{ background: ED.band }}>
                  <img src={a.image} alt={`${a.name} reference look`} loading="lazy" className="w-full h-full object-cover block" style={{ objectPosition: "50% 25%" }} />
                </div>
              )}
              <h2 id={`${a.slug}-name`} className="mt-5 mb-0 text-[34px] leading-[1.05]" style={serif}>{a.name}</h2>
              <div className="mt-3 flex h-2.5" role="img" aria-label={`${a.name} colors`}>
                {a.palette.map((c) => <span key={c} className="flex-1 border" style={{ background: c, borderColor: ED.hair }} />)}
              </div>
              <p className="mt-3.5 mb-0 text-[16px]">{a.about}</p>
              <dl className="mt-4 mb-0 text-[15px]" style={{ color: ED.body }}>
                <dt className="text-[13px] font-bold" style={{ color: ED.ink }}>Signature pieces</dt>
                <dd className="mt-0.5 mb-3 ml-0">{a.signaturePieces}</dd>
                <dt className="text-[13px] font-bold" style={{ color: ED.ink }}>How to wear it</dt>
                <dd className="mt-0.5 mb-0 ml-0">{a.howToWear}</dd>
              </dl>
              <p className="mt-3.5 mb-0 text-[13px] font-semibold" style={{ color: ED.accent }}>{a.tags.join(" · ")}</p>
              <div className="mt-auto pt-5">
                <Link to={`/concierge?aesthetic=${a.slug}`} className="inline-flex items-center min-h-[44px] px-[18px] text-[14px] font-semibold"
                  style={{ background: ED.fill, color: "#FFFFFF" }}>
                  Style it with the Concierge
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section style={{ background: ED.fill, color: "#FFFFFF" }}>
          <div className="max-w-[1900px] mx-auto px-5 lg:px-10 2xl:px-14 py-16 flex flex-wrap items-center justify-between gap-8">
            <div className="flex-1 min-w-0 basis-[480px] max-w-[640px]">
              <h2 className="m-0 text-[36px] lg:text-[44px] leading-[1.05]" style={serif}>Not sure which one you are?</h2>
              <p className="mt-4 mb-0 text-[17px]" style={{ color: ED.hair }}>
                Upload a photo of an outfit you love. We'll name the aesthetic, mix included, and find every piece in your size.
              </p>
            </div>
            <Link to="/analyzer" className="inline-flex items-center min-h-[52px] px-7 text-[15px] font-semibold" style={{ background: "#FFFFFF", color: ED.ink }}>
              Upload a photo
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <TabBar active="aesthetics" />
    </div>
  );
}
