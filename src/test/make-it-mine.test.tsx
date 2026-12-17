import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AnalysisProvider } from "@/contexts/AnalysisContext";
import LookPage from "@/pages/LookPage";
import Results from "@/pages/Results";
import { looks } from "@/content/looks";
import { lookPath } from "@/content/looks/types";
import { lookToItems, pieceKind } from "@/lib/fromLook";

const look = looks.find((l) => l.slug === "long-black-coat-navy-cardigan-outfit")!;
const Where = () => <p data-testid="where">{useLocation().pathname}</p>;
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); });

describe("lookToItems", () => {
  it("makes one item per piece, with the look's own product as its pick and vintage marked one of a kind", () => {
    const { items, fromLook } = lookToItems(look);
    expect(items.map((i) => i.category)).toEqual(["Outerwear", "Sweater", "Pants", "Bag", "Shoes"]);
    expect(items[1]).toMatchObject({ description: "Mohair cardigan", color: "navy" });
    const coat = fromLook.picks[items[0].id];
    expect(coat).toMatchObject({ title: look.pieces[0].name, merchantName: "Messina Hembry", productUrl: look.pieces[0].url, price: { amount: 3600, currency: "USD" } });
    expect(coat.secondhand).toEqual({ vintage: true, size: "UK 12, about US 8", fits: false, shipping: null, overseas: true });
    expect(fromLook.picks[items[4].id].secondhand).toBeUndefined();
  });
  it("leaves a sold piece without a pick, so it's matched like any other", () => {
    const sold = { ...look, pieces: look.pieces.map((p, i) => (i === 0 ? { ...p, sold: true } : p)) };
    const { items, fromLook } = lookToItems(sold);
    expect(items).toHaveLength(5);
    expect(fromLook.picks[items[0].id]).toBeUndefined();
  });
  it("names common kinds of pieces", () => {
    expect(["Chunky teardrop earrings", "Lando lug loafers", "Benetton flared cords", "Lace-trim velvet slip midi", "Plaid flannel shirt"].map(pieceKind))
      .toEqual(["Jewelry", "Shoes", "Pants", "Dress", "Top"]);
  });
});

describe("Make it mine", () => {
  it("opens the results screen with the look's pieces as the starting look, with no AI call", () => {
    const fetchSpy = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => new Response(JSON.stringify({ products: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    render(<HelmetProvider><MemoryRouter initialEntries={[lookPath(look)]}><AnalysisProvider><Where /><Routes>
      <Route path={lookPath(look)} element={<LookPage look={look} />} />
      <Route path="/results" element={<Results />} />
      <Route path="*" element={null} />
    </Routes></AnalysisProvider></MemoryRouter></HelmetProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Make it mine" }));
    expect(screen.getByTestId("where")).toHaveTextContent("/results");
    expect(screen.getByRole("button", { name: /The look\. See it full size/ })).toBeInTheDocument();
    expect(screen.getAllByText(look.title).length).toBeGreaterThan(0);
    for (const p of look.pieces) expect(screen.getAllByText(p.name).length).toBeGreaterThan(0);
    expect(screen.getAllByText((t) => t.includes("$213")).length).toBeGreaterThan(0);
    const urls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes("analyze-outfit"))).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /Back to the look/ }));
    expect(screen.getByTestId("where")).toHaveTextContent(lookPath(look));
  });
});
