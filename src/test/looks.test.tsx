import { existsSync, readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AnalysisProvider } from "@/contexts/AnalysisContext";
import { HelmetProvider } from "react-helmet-async";
import { looks, moreLooks, newest, recent } from "@/content/looks";
import { lookFaq, lookGroups, lookImg, lookOg, lookPath, lookTotal, longDate, pieceTag } from "@/content/looks/types";
import { lookJsonLd, looksJsonLd, looksPages } from "@/content/looks/staticHtml";
import { entries } from "@/content/journal";
import Looks from "@/pages/Looks";
import LookPage from "@/pages/LookPage";

const TEMPLATE = `<!doctype html><html><head><title>MatchMyStyle</title><meta name="description" content="x" /><meta property="og:title" content="x" /></head><body><noscript>Enable JavaScript</noscript><div id="root"></div></body></html>`;
const show = (el: JSX.Element) => render(<HelmetProvider><MemoryRouter><AnalysisProvider>{el}</AnalysisProvider></MemoryRouter></HelmetProvider>);
const read = (html: string) => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent!.replace(/\s+/g, " "); };

describe("looks list", () => {
  it("has the expected totals", () => {
    const t = Object.fromEntries(looks.map((l) => [l.slug, lookTotal(l)]));
    expect(t).toMatchObject({ "velvet-slip-dress-shearling-outfit": "$237.98", "leopard-coat-plaid-shirt-outfit": "$188.94", "tapestry-jacket-flared-cords-outfit": "$200.98", "long-black-coat-navy-cardigan-outfit": "$212.99", "all-black-outfit-not-basic": "$175.96", "fair-isle-sweater-velvet-skirt-outfit": "$258.94", "brocade-blazer-christmas-outfit-plus-size": "$201.90", "velvet-blazer-new-years-eve-outfit": "$191.98", "left-bank-louder": "$184.49", "brown-and-blue-outfit": "$301.94", "napoleon-jacket-outfit": "$373.96", "stripes-and-florals-plus-size": "$228.90", "pinstripe-shirt-printed-skirt": "$346.94" });
  });
  it("keeps titles and descriptions unique and short enough for search results", () => {
    const titles = [...looks.map((l) => l.seoTitle), ...entries.map((e) => e.article.seoTitle)];
    expect(new Set(titles).size).toBe(titles.length);
    for (const l of looks) { expect(l.seoTitle.length).toBeLessThanOrEqual(68); expect(l.description.length).toBeLessThanOrEqual(160); }
  });
  it("shows at most 12 on /looks and links them all", () => {
    expect(newest.length + recent.length).toBe(Math.min(12, looks.length));
    show(<Looks />);
    for (const l of [...newest, ...recent]) expect(screen.getByRole("link", { name: new RegExp(l.title.replace(/[.,]/g, ".")) })).toHaveAttribute("href", lookPath(l));
    expect((looksJsonLd()["@graph"][0] as { "@type": string })["@type"]).toBe("CollectionPage");
  });
  it("formats dates without a time zone shift", () => expect(longDate("2026-12-08")).toBe("December 8, 2026"));
});

describe.each(looks.map((l) => [l.slug, l] as const))("look %s", (slug, l) => {
  it("is a little vintage, a little new", () => {
    for (const g of lookGroups(l)) expect(g.pieces.length).toBeGreaterThanOrEqual(2);
    show(<LookPage look={l} />);
    for (const g of lookGroups(l)) expect(screen.getByRole("heading", { level: 2, name: g.title })).toBeInTheDocument();
  });
  it("has clean links, images on disk and a Concierge request that fits", () => {
    for (const p of l.pieces) {
      expect(p.url).toMatch(/^https:\/\//); expect(p.url).not.toMatch(/utm_|_gsid/);
      expect(existsSync(`public${lookImg(l, `${p.img}.webp`)}`)).toBe(true);
    }
    for (const f of ["cover.webp", "og.jpg"]) expect(existsSync(`public${lookImg(l, f)}`)).toBe(true);
    expect(l.prompt.length).toBeLessThanOrEqual(300);
    expect(moreLooks(slug).map((x) => x.slug)).not.toContain(slug);
  });
  it("is in the sitemap and llms.txt, with the current total", () => {
    expect(readFileSync("public/sitemap.xml", "utf8")).toContain(`/looks/${slug}<`);
    const line = readFileSync("public/llms.txt", "utf8").split("\n").find((x) => x.includes(`/looks/${slug})`));
    expect(line).toContain(lookTotal(l));
  });
  it("gives crawlers the same words as the page, with no Product schema", () => {
    const page = looksPages(TEMPLATE).find((p) => p.file === `looks/${slug}/index.html`)!.html;
    expect(page).toContain(`<link rel="canonical" href="https://matchmystyle.app/looks/${slug}"`);
    const types = lookJsonLd(l)["@graph"].map((n) => n["@type"]);
    expect(types).toEqual(["Article", "BreadcrumbList", "FAQPage"]);
    const stat = read(page.split('<div id="root">')[1]);
    const { container } = show(<LookPage look={l} />);
    const live = container.textContent!.replace(/\s+/g, " ");
    for (const t of [l.title, l.intro, l.how.heading, ...l.how.tips, ...lookFaq(l).flatMap((f) => [f.q, f.a]), ...l.pieces.map((p) => p.name), ...l.pieces.flatMap((p) => p.details ?? []), lookTotal(l)]) {
      expect(stat).toContain(t); expect(live).toContain(t);
    }
  });
});

describe("a sold piece", () => {
  it("drops the shop link and offers something similar", () => {
    const bb = looks.find((x) => x.slug === "left-bank-louder")!;
    const l = { ...bb, pieces: bb.pieces.map((p, i) => ({ ...p, sold: i === 0 })) };
    show(<LookPage look={l} />);
    expect(screen.getByText("Sold. It was one of a kind.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Find something like Brown leather coat/ }).getAttribute("href")).toContain("/concierge?q=");
    expect(screen.queryByRole("link", { name: /Shop Brown leather coat/ })).toBeNull();
    expect(lookFaq(l)[0].a).toContain("one piece has sold");
  });
});

describe.each(looks.filter((l) => l.scene).map((l) => [l.slug, l] as const))("scene for %s", (_slug, l) => {
  it("has its pictures on disk, and a tap area and tag inside the picture for every piece", () => {
    for (const f of ["scene.webp", "scene-720.webp", l.scene!.flat ?? "cover.webp"]) expect(existsSync(`public${lookImg(l, f)}`)).toBe(true);
    expect(lookOg(l)).toContain("og-scene.jpg");
    expect(existsSync(`public${lookOg(l)}`)).toBe(true);
    expect(Object.keys(l.scene!.spots).sort()).toEqual(l.pieces.map((p) => p.img).sort());
    for (const { box: [x, y, w, h] } of Object.values(l.scene!.spots)) { expect(x + w).toBeLessThanOrEqual(100); expect(y + h).toBeLessThanOrEqual(100); }
  });
  it("shows the tapped piece with its own shop link", () => {
    show(<LookPage look={l} />);
    const panel = screen.getByRole("region", { name: "Shop the picture" });
    for (const p of l.pieces) {
      const spot = screen.getByRole("button", { name: `${p.name}, ${pieceTag(p)}` });
      fireEvent.click(spot);
      expect(spot).toHaveAttribute("aria-pressed", "true");
      expect(panel.querySelector(`a[href="${p.url}"]`)).toHaveTextContent("Shop");
    }
  });
  it("offers something similar once a piece sells, without changing the picture", () => {
    const sold = { ...l, pieces: l.pieces.map((p, i) => ({ ...p, sold: i === 0 })) };
    show(<LookPage look={sold} />);
    expect(screen.getByRole("button", { name: `${l.pieces[0].name}, Sold` })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Shop the picture" }).querySelector('a[href^="/concierge?q="]')).toHaveTextContent("Find similar");
  });
});
