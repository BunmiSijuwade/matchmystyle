import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnalysisProvider } from "@/contexts/AnalysisContext";
import HomeV2 from "@/components/home/v2/HomeV2";
import Analyzer from "@/pages/Analyzer";
import { HOLD_MS } from "@/components/home/v2/Rail";
import { looks, railPieces } from "@/content/looks";
import { lookImg, lookPath } from "@/content/looks/types";

const Where = () => { const l = useLocation(); return <p data-testid="where">{l.pathname + l.search}</p>; };
const app = () => render(
  <MemoryRouter><AnalysisProvider><Where /><Routes>
    <Route path="/" element={<HomeV2 />} /><Route path="/analyzer" element={<Analyzer />} /><Route path="*" element={null} />
  </Routes></AnalysisProvider></MemoryRouter>);
const where = () => screen.getByTestId("where").textContent;
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Home rail", () => {
  it("hangs one piece per launch look, each linked to its look, with its cutout on disk", () => {
    app();
    const rail = screen.getByRole("list", { name: "On the rail" });
    expect(railPieces()).toHaveLength(5);
    for (const { look, piece } of railPieces()) {
      expect(rail.querySelector(`a[href="${lookPath(look)}"]`)).toHaveTextContent(piece.name);
      expect(existsSync(`public${lookImg(look, `${piece.img}-rail.webp`)}`)).toBe(true);
    }
    expect(rail.querySelector('a[href="/analyzer"]')).toHaveTextContent("Your outfit here");
  });
  it("drops a piece once it's sold", () => {
    const first = looks.findIndex((l) => l.pieces.some((p) => p.rail));
    const sold = looks.map((l, i) => i !== first ? l : { ...l, pieces: l.pieces.map((p) => ({ ...p, sold: true })) });
    const gone = looks[first].pieces.find((p) => p.rail && (p.rail.set ?? 1) === 1)!;
    expect(railPieces().some((x) => x.piece === gone)).toBe(true);
    expect(railPieces(sold).some((x) => x.piece.name === gone.name && x.look.slug === looks[first].slug)).toBe(false);
  });
  it("slides to a second set on desktop, waits for a hover or Pause, and hides the set that's off the rail", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    try {
      app();
      const one = screen.getByRole("list", { name: "On the rail" }), two = screen.getByLabelText("More on the rail");
      for (const { look, piece } of railPieces(undefined, 2)) {
        expect(two).toHaveTextContent(piece.name);
        expect(existsSync(`public${lookImg(look, `${piece.img}-rail.webp`)}`)).toBe(true);
      }
      expect([one.hasAttribute("inert"), two.hasAttribute("inert")]).toEqual([false, true]);
      const wait = () => act(() => { vi.advanceTimersByTime(HOLD_MS + 10); });
      wait();
      expect([one.hasAttribute("inert"), two.hasAttribute("inert")]).toEqual([true, false]);
      fireEvent.click(screen.getByRole("button", { name: "Pause the moving rail" }));
      wait();
      expect(two.hasAttribute("inert")).toBe(false);
      fireEvent.click(screen.getByRole("button", { name: "Play the moving rail" }));
      fireEvent.mouseEnter(two.closest(".rail-window")!.parentElement!);
      wait();
      expect(two.hasAttribute("inert")).toBe(false);
      fireEvent.mouseLeave(two.closest(".rail-window")!.parentElement!);
      wait();
      expect(one.hasAttribute("inert")).toBe(false);
    } finally { vi.useRealTimers(); }
  });
});

describe("Three ways to get dressed", () => {
  it("hands a picked photo to the Analyzer without sending it anywhere", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:home-photo") }));
    app();
    fireEvent.change(screen.getByTestId("home-photo"), { target: { files: [new File(["x"], "fit.jpg", { type: "image/jpeg" })] } });
    expect(where()).toBe("/analyzer");
    expect(document.querySelector('img[alt="Uploaded outfit"]')?.getAttribute("src")).toBe("blob:home-photo");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("says so when the file isn't a photo", () => {
    app();
    fireEvent.change(screen.getByTestId("home-photo"), { target: { files: [new File(["x"], "a.pdf", { type: "application/pdf" })] } });
    expect(screen.getByRole("alert")).toHaveTextContent("That isn't a photo");
    expect(where()).toBe("/");
  });
  it("sends words to the Concierge, an empty box to its start screen, and refuses links", () => {
    app();
    const box = screen.getByLabelText("What are you dressing for?");
    fireEvent.change(box, { target: { value: "https://example.com/a.jpg" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask the Concierge" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Links can't be matched");
    fireEvent.change(box, { target: { value: "a winter wedding" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(where()).toBe("/concierge?q=a%20winter%20wedding");
    cleanup(); app();
    fireEvent.click(screen.getByRole("button", { name: "Ask the Concierge" }));
    expect(where()).toBe("/concierge");
  });
});

describe("See what one photo gets you", () => {
  it("keeps the real example run closed until it's opened, with a link to try it", () => {
    app();
    const details = screen.getByText("See what one photo gets you").closest("details")!;
    expect(details.open).toBe(false);
    expect(details.querySelector('a[href="/analyzer"]')).not.toBeNull();
  });
});

describe("New looks row", () => {
  it("puts the gift guide and every look in one swipeable row, with arrows that start at the beginning", () => {
    app();
    const row = screen.getByRole("list", { name: "New looks" });
    for (const l of looks) expect(row.querySelector(`a[href="${lookPath(l)}"]`)).not.toBeNull();
    expect(row.querySelector('a[href="/gifts"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Previous looks" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "More looks" })).toBeInTheDocument();
  });

  it("ends the row with an upload card that leads to the photo match", () => {
    app();
    const items = screen.getByRole("list", { name: "New looks" }).querySelectorAll(":scope > li");
    expect(items[items.length - 1].querySelector('a[href="/analyzer"]')).not.toBeNull();
  });
});
