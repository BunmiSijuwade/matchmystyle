// Build-time static HTML for Journal pages, so crawlers that don't run JavaScript (most AI crawlers) can read the
// article. vite.config.ts writes dist/journal/index.html and dist/journal/<slug>/index.html from the built
// dist/index.html; React then mounts over the static markup as usual. Pure functions, no imports beyond the data.
import { entries, latest } from "./index";
import { conciergeHref, type JournalEntry } from "./types";

const BASE = "https://matchmystyle.app";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Article, breadcrumb and FAQ structured data, shared by the React page and the static HTML. */
export function articleJsonLd({ article }: JournalEntry) {
  const url = `${BASE}${article.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: article.title,
        description: article.description,
        image: [`${BASE}${article.ogImage}`, `${BASE}${article.hero.src}`],
        datePublished: article.published,
        dateModified: article.modified,
        author: { "@type": "Person", name: article.author, url: `${BASE}/about` },
        publisher: { "@id": `${BASE}/#org` },
        mainEntityOfPage: url,
        articleSection: "Journal",
        keywords: article.keywords,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE}/` },
          { "@type": "ListItem", position: 2, name: "Journal", item: `${BASE}/journal` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: article.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}

/** The article as plain semantic HTML (no styling beyond the defaults), for crawlers and no-JS readers. */
export function articleBodyHtml({ article, looks }: JournalEntry) {
  const p = (t: string) => `<p>${esc(t)}</p>`;
  const lookHtml = (id?: string) => {
    const l = looks.find((x) => x.id === id);
    if (!l) return "";
    const items = l.picks.map((k) => `<li>${esc(k.role)}: <a href="${esc(k.url)}" rel="noopener nofollow">${esc(k.brand)} ${esc(k.name)}</a>, ${esc(k.price)}</li>`).join("");
    return `<section aria-label="${esc(l.title)}"><h3>${esc(l.kicker.replace(" · As styled", ""))}: ${esc(l.title)}</h3><ul>${items}</ul><p>The look as styled: ${esc(l.total)}.</p>${l.prompt ? `<p>Make it yours: <a href="${esc(conciergeHref(l.prompt))}">try this look in the Concierge</a> (“${esc(l.prompt)}”)</p>` : ""}</section>`;
  };
  const sections = article.sections.map((s) =>
    `${s.heading ? `<h2>${esc(s.heading)}</h2>` : ""}${s.paragraphs.map(p).join("")}${lookHtml(s.look)}${s.id === article.quoteAfter ? `<blockquote>${esc(article.pullQuote)}</blockquote>` : ""}`).join("");
  return [
    `<article>`,
    `<p>${esc(article.kicker)}</p>`,
    `<h1>${esc(article.title)}</h1>`,
    p(article.dek),
    `<p>By ${esc(article.author)} · <time datetime="${article.published}">${esc(article.dateLabel)}</time> · ${esc(article.readTime)}</p>`,
    `<img src="${article.hero.src}" alt="${esc(article.hero.alt)}" width="2272" height="1200">`,
    article.takeaways ? `<h2>Key takeaways</h2><ul>${article.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "",
    `<h2>${esc(article.rulesTitle)}</h2><ul>${article.rules.map((r) => `<li>${esc(r.name)}: ${esc(r.text)}</li>`).join("")}</ul>${article.rulesNote ? p(article.rulesNote) : ""}`,
    sections,
    article.aesthetic ? `<p>Closest aesthetic: <a href="${article.aesthetic.href}">${esc(article.aesthetic.name)}</a>.</p>` : "",
    article.cta ? `<p><a href="${esc(conciergeHref(article.cta.prompt))}">${esc(article.cta.label)}</a></p>` : "",
    `<p><a href="/analyzer">Build my look</a> · <a href="/concierge">Ask the Concierge</a></p>`,
    `<h2>Questions</h2>${article.faq.map((f) => `<h3>${esc(f.q)}</h3>${p(f.a)}`).join("")}`,
    article.references ? `<p>References: ${esc(article.references)}</p>` : "",
    p(article.pricesChecked),
    `</article>`,
  ].filter(Boolean).join("\n");
}

export function journalIndexBodyHtml() {
  return `<main><h1>Journal</h1><p>Style notes from MatchMyStyle.</p><ul>${entries.map(({ article }) => `<li><a href="${article.path}">${esc(article.title)}</a>: ${esc(article.description)}</li>`).join("")}</ul></main>`;
}

type PageMeta = { path: string; title: string; description: string; image: string; jsonLd?: object; body: string; type?: string };

/** Swap the built index.html's head tags and root content for one page. */
export function renderPage(template: string, m: PageMeta) {
  const url = `${BASE}${m.path}`;
  const img = `${BASE}${m.image}`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(m.description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" data-rh="true" />`);
  const setMeta = (attr: "property" | "name", key: string, value: string) => {
    const re = new RegExp(`<meta ${attr}="${key}"[^>]*>`);
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
    html = re.test(html) ? html.replace(re, tag) : html.replace("</head>", `    ${tag}\n</head>`);
  };
  setMeta("property", "og:url", url);
  setMeta("property", "og:type", m.type ?? "website");
  setMeta("property", "og:title", m.title);
  setMeta("property", "og:description", m.description);
  setMeta("property", "og:image", img);
  setMeta("property", "og:image:alt", m.title);
  setMeta("name", "twitter:title", m.title);
  setMeta("name", "twitter:description", m.description);
  setMeta("name", "twitter:image", img);
  if (!/<link rel="canonical"/.test(html)) html = html.replace("</head>", `    <link rel="canonical" href="${url}" data-rh="true" />\n</head>`);
  if (m.jsonLd) {
    const json = JSON.stringify(m.jsonLd).replace(/</g, "\\u003c");
    // data-rh: Helmet takes this tag over when React mounts, so the page never carries the same data twice.
    html = html.replace("</head>", `    <script data-rh="true" type="application/ld+json">${json}</script>\n</head>`);
  }
  return html.replace(/<div id="root"><\/div>/, `<div id="root">${m.body}</div>`).replace(/<noscript>[\s\S]*?<\/noscript>/, "");
}

export function journalPages(template: string) {
  return [
    { file: "journal/index.html", html: renderPage(template, {
      path: "/journal", title: "Journal | MatchMyStyle", description: "Style notes from MatchMyStyle: how to wear it, what to pair it with, and real pieces to shop in your size.",
      image: latest.article.ogImage, body: journalIndexBodyHtml() }) },
    ...entries.map((entry) => { const { article } = entry; return { file: `journal/${article.slug}/index.html`, html: renderPage(template, {
      path: article.path, title: article.seoTitle, description: article.description, image: article.ogImage,
      jsonLd: articleJsonLd(entry), body: articleBodyHtml(entry), type: "article" }) }; }),
  ];
}
