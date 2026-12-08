import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnalysisProvider } from "@/contexts/AnalysisContext";
import HomeV2 from "@/components/home/v2/HomeV2";
import Analyzer from "@/pages/Analyzer";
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
    const sold = looks.map((l, i) => i ? l : { ...l, pieces: l.pieces.map((p) => ({ ...p, sold: true })) });
    expect(railPieces(sold)).toHaveLength(4);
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
