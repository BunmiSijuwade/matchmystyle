// Build-time static HTML and structured data for /gifts. Keep it in step with src/pages/Gifts.tsx.
import { esc, renderPage } from "../journal/staticHtml";
import { longDate, money, SHIPPING_NOTE, type LookPiece } from "../looks/types";
import { GIFTS_META, gifts, giftImg, giftRange, type GiftGuide } from "./index";

const BASE = "https://matchmystyle.app";

export function giftsJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": `${BASE}${GIFTS_META.path}#page`, url: `${BASE}${GIFTS_META.path}`, name: GIFTS_META.title, description: GIFTS_META.description,
        datePublished: GIFTS_META.published, dateModified: GIFTS_META.modified,
        isPartOf: { "@id": `${BASE}/#site` }, publisher: { "@id": `${BASE}/#org` },
        mainEntity: { "@type": "ItemList", itemListElement: gifts.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: `${BASE}${GIFTS_META.path}#${g.id}` })) },
      },
      { "@type": "BreadcrumbList", itemListElement: [{ name: "Home", item: `${BASE}/` }, { name: "Looks", item: `${BASE}/looks` }, { name: GIFTS_META.heading, item: `${BASE}${GIFTS_META.path}` }].map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })) },
    ],
  };
}

const row = (p: LookPiece) => `<li><h3>${esc(p.name)}</h3><p>${esc([p.shop, p.size, p.vintage ? "Vintage" : "New"].filter(Boolean).join(" · "))}</p>${p.details ? `<p>${esc(p.details)}</p>` : ""}<p>${money(p.price)} <a href="${esc(p.url)}" rel="noopener nofollow sponsored">Shop at ${esc(p.shop)}</a></p></li>`;
const guide = (g: GiftGuide) => `<section id="${g.id}"><h2>${esc(g.title)}</h2><p>${esc(g.intro)}</p><p>${giftRange(g)}</p><img src="${giftImg(g, "cover.webp")}" alt="${esc(g.coverAlt)}" width="1080" height="1440" loading="lazy"><ul>${g.gifts.map(row).join("")}</ul></section>`;

export function giftsBodyHtml() {
  return [
    `<main><nav><a href="/">Home</a> / <a href="/looks">Looks</a></nav>`,
    `<p>${GIFTS_META.eyebrow}</p><h1>${esc(GIFTS_META.heading)}</h1><p>${esc(GIFTS_META.intro)}</p>`,
    gifts.map(guide).join(""),
    `<p>Most vintage pieces are one of a kind, so when one sells it's gone. ${SHIPPING_NOTE} Prices checked <time datetime="${GIFTS_META.checked}">${longDate(GIFTS_META.checked)}</time> and can change.</p>`,
    `<p>We may earn a commission when you shop through our links. It never changes the price you pay.</p></main>`,
  ].join("\n");
}

export const giftsPages = (template: string) => [
  { file: "gifts/index.html", html: renderPage(template, { path: GIFTS_META.path, title: GIFTS_META.title, description: GIFTS_META.description, image: "/images/gifts/og.jpg", jsonLd: giftsJsonLd(), body: giftsBodyHtml() }) },
];
