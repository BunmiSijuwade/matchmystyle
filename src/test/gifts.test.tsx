import { existsSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { GIFTS_META, gifts, giftImg, giftRange } from "@/content/gifts";
import { giftsPages } from "@/content/gifts/staticHtml";
import Gifts from "@/pages/Gifts";
import Looks from "@/pages/Looks";

const TEMPLATE = `<!doctype html><html><head><title>MatchMyStyle</title><meta name="description" content="x" /></head><body><div id="root"></div></body></html>`;
const show = (el: JSX.Element) => render(<HelmetProvider><MemoryRouter>{el}</MemoryRouter></HelmetProvider>);

describe("gift guide", () => {
  it("has three budgets in order, each gift within its budget and with its own images", () => {
    expect(gifts.map((g) => g.id)).toEqual(["stocking-stuffers-under-15", "gifts-under-40", "one-good-thing-under-100"]);
    const caps = [15, 40, 100];
    gifts.forEach((g, i) => {
      for (const p of g.gifts) {
        expect(p.price).toBeLessThanOrEqual(caps[i]);
        expect(p.url).toMatch(/^https:\/\//);
        expect(existsSync(`public${giftImg(g, `${p.img}.webp`)}`)).toBe(true);
      }
      expect(existsSync(`public${giftImg(g, "cover.webp")}`)).toBe(true);
    });
    expect(giftRange(gifts[0])).toBe("6 gifts from $2.74 to $14");
    expect(existsSync("public/images/gifts/og.jpg")).toBe(true);
    expect(GIFTS_META.title.length).toBeLessThanOrEqual(68);
    expect(GIFTS_META.description.length).toBeLessThanOrEqual(160);
  });
  it("lists every gift with a shop link and no whole-look total", () => {
    show(<Gifts />);
    for (const g of gifts) {
      const sec = screen.getByRole("region", { name: g.title });
      expect(within(sec).getAllByRole("link", { name: /^Shop / })).toHaveLength(g.gifts.length);
    }
    expect(screen.queryByText(/whole look/i)).toBeNull();
  });
  it("is linked from /looks and builds crawler HTML", () => {
    show(<Looks />);
    expect(screen.getByRole("link", { name: /Gifts, a little vintage/ }).getAttribute("href")).toBe("/gifts");
    const [page] = giftsPages(TEMPLATE);
    expect(page.file).toBe("gifts/index.html");
    for (const g of gifts) expect(page.html).toContain(g.title.replace("$", "$"));
  });
});
