import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnalysisProvider } from "@/contexts/AnalysisContext";
import HomeV2 from "@/components/home/v2/HomeV2";
import Analyzer from "@/pages/Analyzer";
import { HOLD_MS } from "@/components/home/v2/Rail";
import { looks, railPieces } from "@/content/looks";
import { lookImg, lookPath, lookTotal, pieceTag } from "@/content/looks/types";
import { HERO_SLUGS, HOLD_MS as HERO_MS, heroLooks } from "@/components/home/v2/Hero";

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

describe("Hero", () => {
  it("leads with the mix headline, Explore the Edit and Ask the Concierge", () => {
    app();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Good style is in the mix.");
    expect(screen.getByRole("link", { name: "Explore the Edit" })).toHaveAttribute("href", "/looks");
    expect(screen.getByRole("link", { name: "Ask the Concierge" })).toHaveAttribute("href", "/concierge");
    expect(screen.queryByText("Three ways to get dressed")).toBeNull();
  });
  it("rotates real looks as scenes, with price tags, their total and a link to the look", () => {
    app();
    expect(heroLooks().map((l) => l.slug)).toEqual(HERO_SLUGS);
    for (const l of heroLooks()) {
      for (const f of ["scene.webp", "scene-720.webp"]) expect(existsSync(`public${lookImg(l, f)}`)).toBe(true);
      const slide = [...document.querySelectorAll('[aria-roledescription="slide"]')].find((x) => x.getAttribute("aria-label")!.endsWith(l.title))!;
      expect(slide).toHaveTextContent(lookTotal(l));
      for (const p of l.pieces) expect(slide).toHaveTextContent(pieceTag(p));
      expect([...slide.querySelectorAll(`a[href="${lookPath(l)}"]`)].some((a) => a.textContent === "Shop this look")).toBe(true);
    }
  });
  it("moves on after a while, stops when paused, and lets you pick a look", () => {
    vi.useFakeTimers();
    try {
      app();
      const shown = () => document.querySelector('[aria-roledescription="slide"][aria-hidden="false"]')!.getAttribute("aria-label");
      expect(shown()).toContain("1 of");
      act(() => { vi.advanceTimersByTime(HERO_MS); });
      expect(shown()).toContain("2 of");
      fireEvent.click(screen.getByRole("button", { name: "Pause the looks" }));
      act(() => { vi.advanceTimersByTime(HERO_MS * 3); });
      expect(shown()).toContain("2 of");
      fireEvent.click(screen.getByRole("button", { name: `Show ${heroLooks()[3].title}` }));
      expect(shown()).toContain("4 of");
    } finally { vi.useRealTimers(); }
  });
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
});

describe("New looks row", () => {
  it("puts the gift guide and every look in one swipeable row, with arrows that start at the beginning", () => {
    app();
    const row = screen.getByRole("list", { name: "New looks, built from the rail" });
    for (const l of looks) expect(row.querySelector(`a[href="${lookPath(l)}"]`)).not.toBeNull();
    expect(row.querySelector('a[href="/gifts"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Previous looks" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "More looks" })).toBeInTheDocument();
  });

  it("ends the row with an upload card that leads to the photo match", () => {
    app();
    const items = screen.getByRole("list", { name: "New looks, built from the rail" }).querySelectorAll(":scope > li");
    expect(items[items.length - 1].querySelector('a[href="/analyzer"]')).not.toBeNull();
  });
});
