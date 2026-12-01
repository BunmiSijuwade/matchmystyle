import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Aesthetics from "@/pages/Aesthetics";
import { AESTHETICS } from "@/data/aesthetics";

const renderPage = () =>
  render(<HelmetProvider><MemoryRouter><Aesthetics /></MemoryRouter></HelmetProvider>);

describe("Aesthetics page", () => {
  afterEach(cleanup);

  it("shows every aesthetic with its write-up, pieces and how to wear it", () => {
    renderPage();
    for (const a of AESTHETICS) {
      const card = document.getElementById(a.slug)!;
      expect(card).toBeTruthy();
      const c = within(card);
      c.getByRole("heading", { name: a.name });
      c.getByText(a.about);
      c.getByText(a.signaturePieces);
      c.getByText(a.howToWear);
    }
  });

  it("each card opens the Concierge for that aesthetic and has no shop button", () => {
    renderPage();
    for (const a of AESTHETICS) {
      const link = within(document.getElementById(a.slug)!).getByRole("link", { name: "Style it with the Concierge" });
      expect(link.getAttribute("href")).toBe(`/concierge?aesthetic=${a.slug}`);
    }
    expect(screen.queryByText("Shop this look")).toBeNull();
  });

  it("jump links point at each card and upload buttons go to the analyzer", () => {
    renderPage();
    const jump = screen.getByRole("navigation", { name: "Jump to an aesthetic" });
    expect(within(jump).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(AESTHETICS.map((a) => `#${a.slug}`));
    expect(screen.getByRole("link", { name: "Upload a photo" }).getAttribute("href")).toBe("/analyzer");
  });
});
