import { existsSync, readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { entries, latest } from "@/content/journal";
import { article, looks, littleOff } from "@/content/journal/littleOff";
import { articleJsonLd, journalPages } from "@/content/journal/staticHtml";
import JournalArticle from "@/pages/JournalArticle";

const TEMPLATE = `<!doctype html><html><head><title>MatchMyStyle</title><meta name="description" content="x" /><meta property="og:title" content="x" /></head><body><noscript>Enable JavaScript</noscript><div id="root"></div></body></html>`;

describe("journal static html", () => {
  const pages = journalPages(TEMPLATE);
  const page = pages.find((p) => p.file.includes(article.slug))!;

  it("writes the index and every article", () => {
    expect(pages.map((p) => p.file).sort()).toEqual([...entries.map((e) => `journal/${e.article.slug}/index.html`), "journal/index.html"].sort());
    for (const e of entries) expect(pages.find((p) => p.file === "journal/index.html")!.html).toContain(e.article.path);
  });
  it("puts the article in the markup crawlers read", () => {
    expect(page.html).toContain(`<title>${article.seoTitle.replace("&", "&amp;")}</title>`);
    expect(page.html).toContain(`<link rel="canonical" href="https://matchmystyle.app${article.path}"`);
    expect(page.html).toMatch(/<div id="root">[\s\S]*<h1[^>]*>A Little Off, On Purpose<\/h1>/);
    expect(page.html).toContain(article.faq[0].q);
    expect(page.html).toContain('href="/analyzer"');
    expect(page.html).not.toContain("<noscript>");
  });
  it("ships Article, BreadcrumbList and FAQPage JSON-LD, no Product", () => {
    const types = (articleJsonLd(littleOff)["@graph"] as { "@type": string }[]).map((n) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Article", "BreadcrumbList", "FAQPage"]));
    expect(types).not.toContain("Product");
    expect(page.html).toContain('"@type":"FAQPage"');
  });
});

describe("journal data", () => {
  it("links every pick to a real product page with tracking stripped", () => {
    const urls = entries.flatMap((e) => e.looks).flatMap((l) => [...l.picks.map((p) => p.url), ...(l.tiers ?? []).flatMap((t) => t.tiles.map((x) => x.url))]);
    for (const u of urls) {
      expect(u).toMatch(/^https:\/\//);
      expect(u).not.toMatch(/_gsid|utm_/);
    }
  });
});

describe("Make it yours prompt", () => {
  it("is on Look 1 only, fits the Concierge limit and links to /concierge?q=", () => {
    expect(looks.filter((l) => l.prompt).map((l) => l.id)).toEqual(["look-1"]);
    const prompt = looks[0].prompt!;
    expect(prompt.length).toBeLessThanOrEqual(300);
    render(<HelmetProvider><MemoryRouter><JournalArticle entry={littleOff} /></MemoryRouter></HelmetProvider>);
    const link = screen.getByRole("link", { name: /Try it in the Concierge/ });
    expect(new URLSearchParams(link.getAttribute("href")!.split("?")[1]).get("q")).toBe(prompt);
    expect(journalPages(TEMPLATE).find((p) => p.file.includes(article.slug))!.html).toContain("/concierge?q=");
  });
});

describe("JournalArticle page", () => {
  it("renders the headline, takeaways, looks and FAQ", () => {
    render(<HelmetProvider><MemoryRouter><JournalArticle entry={littleOff} /></MemoryRouter></HelmetProvider>);
    expect(screen.getByRole("heading", { level: 1, name: article.title })).toBeInTheDocument();
    expect(screen.getByText("Key takeaways")).toBeInTheDocument();
    for (const l of looks) expect(screen.getByRole("heading", { name: l.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: article.faq[0].q })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Build my look" })).toHaveAttribute("href", "/analyzer");
  });
});

describe("Home Journal teaser", () => {
  it("links Home to the latest article", async () => {
    const { default: HomeV2 } = await import("@/components/home/v2/HomeV2");
    render(<HelmetProvider><MemoryRouter><HomeV2 /></MemoryRouter></HelmetProvider>);
    const h = screen.getByRole("heading", { name: latest.article.title });
    expect(h.closest("a")).toHaveAttribute("href", latest.article.path);
  });
});

describe("Journal in the top menu", () => {
  it("shows Journal after Aesthetics and marks it as the current page", async () => {
    const { TopNav } = await import("@/components/v2/SiteNav");
    render(<MemoryRouter><TopNav active="journal" /></MemoryRouter>);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const labels = [...nav.querySelectorAll("a")].map((a) => a.textContent);
    expect(labels).toEqual(["Home", "Match", "Concierge", "Looks", "Aesthetics", "Journal", "Closet"]);
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
  });
});

describe.each(entries.map((e) => [e.article.slug, e] as const))("journal entry %s", (slug, e) => {
  it("renders its headline, looks, rules and FAQ", () => {
    render(<HelmetProvider><MemoryRouter><JournalArticle entry={e} /></MemoryRouter></HelmetProvider>);
    expect(screen.getByRole("heading", { level: 1, name: e.article.title })).toBeInTheDocument();
    for (const l of e.looks) expect(screen.getByRole("heading", { name: l.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: e.article.rulesTitle })).toBeInTheDocument();
    for (const f of e.article.faq) expect(screen.getByRole("heading", { name: f.q })).toBeInTheDocument();
  });
  it("has look totals that match its picks, and every image on disk", () => {
    for (const l of e.looks) {
      const sum = l.picks.reduce((n, p) => n + Number(p.price.slice(1)), 0);
      expect(Number(l.total.slice(1))).toBeCloseTo(sum, 2);
      for (const p of l.placed) expect(existsSync(`public${p.img}`)).toBe(true);
    }
    expect(existsSync(`public${e.article.hero.src}`) && existsSync(`public${e.article.ogImage}`)).toBe(true);
  });
  it("is in the sitemap and llms.txt, and its Concierge request fits the limit", () => {
    expect(readFileSync("public/sitemap.xml", "utf8")).toContain(`/journal/${slug}<`);
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`/journal/${slug})`);
    for (const q of [e.article.cta?.prompt, ...e.looks.map((l) => l.prompt)]) expect((q ?? "").length).toBeLessThanOrEqual(300);
  });
});
