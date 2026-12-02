import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import LookStudio, { type LookStudioProps } from "@/components/results/v2/LookStudio";
import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { CatalogProduct } from "@/lib/shopCatalog";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/components/concierge/LookStyledTab", () => ({ default: () => null }));

import { clearPending, PENDING_KEY, readPending, snapshotLook, stashPending } from "@/lib/savedLooks";

const product = (key: string, amount: number): CatalogProduct => ({
  key, title: `Product ${key}`, imageUrl: `https://img.example/${key}.jpg`, price: { amount, currency: "USD" }, merchantName: "Store", productUrl: `https://shop.example/${key}`,
});
const item = (id: string, category: string): DetectedItem => ({ id, category, description: `${category} desc`, color: "", style: "", estimatedPrice: "", searchQuery: "" });
const coat = item("c", "Coat");
const top = item("t", "Top");
const shoe = item("s", "Shoes");

describe("snapshotLook", () => {
  it("keeps only pieces on the look, with each piece's size", () => {
    const snap = snapshotLook({
      pieces: [
        { item: coat, status: "done", product: product("c1", 99), fromTier: "budget", removed: false },
        { item: top, status: "done", product: product("t1", 35), fromTier: "budget", removed: true },
        { item: shoe, status: "done", product: null, fromTier: null, removed: false },
      ],
      name: "The Budget look", tier: "budget", aesthetic: "Brownstone Minimal",
      sizeFor: (i) => (i.id === "c" ? "M" : null),
    });
    expect(snap?.pieces).toHaveLength(1);
    expect(snap?.pieces[0]).toMatchObject({ category: "Coat", title: "Product c1", size: "M", productUrl: "https://shop.example/c1" });
    expect(snap?.tier).toBe("budget");
  });

  it("returns null when there's nothing to save", () => {
    expect(snapshotLook({ pieces: [], name: "x", tier: "mix", aesthetic: null, sizeFor: () => null })).toBeNull();
  });
});

describe("pending save", () => {
  beforeEach(() => localStorage.clear());
  const snap = { name: "Look", aesthetic: null, tier: "budget" as const, pieces: [{ category: "Coat", title: "t", brand: null, price: { amount: 1, currency: "USD" }, imageUrl: "i", productUrl: "u", size: null }] };

  it("survives until it's read and cleared", () => {
    stashPending(snap);
    expect(readPending()).toEqual(snap);
    clearPending();
    expect(readPending()).toBeNull();
  });

  it("expires after a day", () => {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ at: Date.now() - 25 * 60 * 60 * 1000, snapshot: snap }));
    expect(readPending()).toBeNull();
    expect(localStorage.getItem(PENDING_KEY)).toBeNull();
  });
});

describe("save ask on Your look", () => {
  afterEach(cleanup);
  const coatPick = product("c1", 9900);

  function setup(over: Partial<LookStudioProps> = {}) {
    const props = {
      items: [coat], tier: "budget", onTier: vi.fn(), tabs: [["budget", "Budget"], ["midRange", "Mid"], ["vintage", "Vintage"]],
      tierTotal: () => "$99", running: () => "$99",
      pieces: [{ item: coat, status: "done", product: coatPick, fromTier: "budget", removed: false, swapped: false }],
      liveState: { c: { status: "done", matches: { budget: [coatPick], midRange: [], luxury: [] } } },
      more: {}, onMore: vi.fn(), onUse: vi.fn(), onRemove: vi.fn(), onRestore: vi.fn(), sizeNoteFor: () => null,
      imageUrl: null, aestheticName: null, size: "M", quickChips: [], onHandoff: vi.fn(), askField: null,
      onShop: vi.fn(), onCard: vi.fn(), onBack: vi.fn(), reanalyzing: false, profileToggle: null, vintagePlatforms: [], footer: null,
      onSave: vi.fn(), onDismissSave: vi.fn(),
      ...over,
    } as LookStudioProps;
    render(<MemoryRouter><LookStudio {...props} /></MemoryRouter>);
    return props;
  }

  it("asks a signed-out user to keep the look, and saves with the look's name and tier", () => {
    const p = setup({ saveState: "signedOut" });
    expect(screen.getAllByRole("heading", { name: "Keep what you just found" }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole("button", { name: "Save this look" })[0]);
    expect(p.onSave).toHaveBeenCalledWith({ name: "The Budget look", tier: "budget" });
  });

  it("stays hidden after Not now", () => {
    setup({ saveState: "signedOut", saveDismissed: true });
    expect(screen.queryByText("Keep what you just found")).toBeNull();
  });

  it("is a plain Save button when signed in", () => {
    setup({ saveState: "idle" });
    expect(screen.queryByText("Keep what you just found")).toBeNull();
    expect(screen.getAllByRole("button", { name: "Save this look" }).length).toBeGreaterThan(0);
  });

  it("isn't shown before there's a result", () => {
    setup({ saveState: "signedOut", pieces: [{ item: coat, status: "loading", product: null, fromTier: null, removed: false, swapped: false }] });
    expect(screen.queryByText("Keep what you just found")).toBeNull();
  });
});
