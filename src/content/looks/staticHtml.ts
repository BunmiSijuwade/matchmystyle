// Build-time static HTML and structured data for the Looks pages, same approach as the Journal's staticHtml.ts.
// Keep it in step with src/pages/Looks.tsx and src/pages/LookPage.tsx. No Product schema: we're not the seller.
import { esc, renderPage } from "../journal/staticHtml";
import { conciergeHref } from "../journal/types";
import { LOOKS_META, looks, moreLooks, newest, recent } from "./index";
import { lookFaq, lookGroups, lookImg, lookMix, lookOg, lookPath, lookTotal, longDate, money, SHIPPING_NOTE, similarHref, type LookPiece, type ShopLook } from "./types";

const BASE = "https://matchmystyle.app";
const crumbs = (...extra: { name: string; item: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", item: `${BASE}/` }, { name: "Looks", item: `${BASE}/looks` }, ...extra].map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
});

export function lookJsonLd(l: ShopLook) {
  const url = `${BASE}${lookPath(l)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", "@id": `${url}#article`, headline: l.title, description: l.description,
        image: [`${BASE}${lookOg(l)}`, `${BASE}${lookImg(l, "cover.webp")}`],
        datePublished: l.published, dateModified: l.modified,
        author: { "@id": `${BASE}/#org` }, publisher: { "@id": `${BASE}/#org` },
        mainEntityOfPage: url, articleSection: "Looks", keywords: l.keywords,
      },
      crumbs({ name: l.title, item: url }),
      { "@type": "FAQPage", mainEntity: lookFaq(l).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
}

export function looksJsonLd() {
  const shown = [...newest, ...recent];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${BASE}/looks#page`, url: `${BASE}/looks`, name: LOOKS_META.title, description: LOOKS_META.description,
        isPartOf: { "@id": `${BASE}/#site` }, publisher: { "@id": `${BASE}/#org` },
        mainEntity: { "@type": "ItemList", itemListElement: shown.map((l, i) => ({ "@type": "ListItem", position: i + 1, name: l.title, url: `${BASE}${lookPath(l)}` })) },
      },
      crumbs(),
    ],
  };
}

const card = (l: ShopLook) => `<li><a href="${lookPath(l)}"><img src="${lookImg(l, "cover.webp")}" alt="${esc(l.coverAlt)}" width="1080" height="1440" loading="lazy"><h3>${esc(l.title)}</h3></a><p>${lookMix(l)} · ${lookTotal(l)}</p><p>${esc(l.sizes)}</p><p>${esc(l.description)}</p></li>`;

export function looksBodyHtml() {
  return `<main><p>${LOOKS_META.eyebrow}</p><h1>${LOOKS_META.heading}</h1><p>${esc(LOOKS_META.intro)}</p><p><a href="/gifts">Gift guide: gifts under $15, $40 and $100</a></p><h2>Just added</h2><ul>${newest.map(card).join("")}</ul>${recent.length ? `<h2>Recent looks</h2><ul>${recent.map(card).join("")}</ul>` : ""}<h2>Got an outfit of your own in mind?</h2><p>Upload a photo and we'll find similar pieces in your size. <a href="/analyzer">Upload a photo</a></p></main>`;
}

export function lookBodyHtml(l: ShopLook) {
  const row = (p: LookPiece) => [
    `<li><h3>${esc(p.name)}</h3><p>${esc([p.shop, p.size, p.vintage ? `${p.vintage} vintage` : "New"].filter(Boolean).join(" · "))}</p>`,
    p.details ? `<p>${esc(p.details)}</p>` : "",
    p.sold ? `<p>Sold. <s>${money(p.price)}</s> <a href="${esc(similarHref(p))}" rel="nofollow">Find similar</a></p>`
      : `<p>${money(p.price)} <a href="${esc(p.url)}" rel="noopener nofollow sponsored">Shop at ${esc(p.shop)}</a></p>`,
    `</li>`,
  ].join("");
  return [
    `<main><nav><a href="/">Home</a> / <a href="/looks">Looks</a></nav><article>`,
    `<h1>${esc(l.title)}</h1><p>${esc(l.intro)}</p>`,
    `<p>${lookTotal(l)} for the whole look · ${lookMix(l)} · ${esc(l.sizes)} · Prices checked <time datetime="${l.checked}">${longDate(l.checked)}</time></p>`,
    l.scene ? `<img src="${lookImg(l, "scene.webp")}" alt="${esc(l.scene.alt)}" width="1200" height="1500" style="background:${l.scene.sky}">` : `<img src="${lookImg(l, "cover.webp")}" alt="${esc(l.coverAlt)}" width="1080" height="1440">`,
    `${lookGroups(l).map((g) => `<h2>${g.title}</h2><p>${g.total}</p><ul>${g.pieces.map(row).join("")}</ul>`).join("")}<p>Whole look: ${lookTotal(l)}. ${SHIPPING_NOTE}</p>`,
    `<p><a href="${esc(conciergeHref(l.prompt))}" rel="nofollow">Restyle it with the Concierge</a></p>`,
    l.scene ? `<h2>Seen up close</h2><img src="${lookImg(l, l.scene.flat ?? "cover.webp")}" alt="${esc(l.coverAlt)}" width="1080" height="1440" loading="lazy">` : "",
    `<h2>${esc(l.how.heading)}</h2><ol>${l.how.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`,
    l.related ? `<p><a href="${l.related.href}">${esc(l.related.label)}</a></p>` : "",
    `<h2>Questions</h2>${lookFaq(l).map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`,
    `</article><h2>Got an outfit of your own in mind?</h2><p>Upload a photo and we'll find similar pieces in your size. <a href="/analyzer">Upload a photo</a></p>`,
    `<h2>More looks</h2><ul>${moreLooks(l.slug).map(card).join("")}</ul>`,
    `<p>We may earn a commission when you shop through our links. It never changes the price you pay.</p></main>`,
  ].filter(Boolean).join("\n");
}

export function looksPages(template: string) {
  return [
    { file: "looks/index.html", html: renderPage(template, { path: "/looks", title: LOOKS_META.title, description: LOOKS_META.description, image: lookOg(looks[0]), jsonLd: looksJsonLd(), body: looksBodyHtml() }) },
    ...looks.map((l) => ({ file: `looks/${l.slug}/index.html`, html: renderPage(template, { path: lookPath(l), title: l.seoTitle, description: l.description, image: lookOg(l), jsonLd: lookJsonLd(l), body: lookBodyHtml(l), type: "article" }) })),
  ];
}
