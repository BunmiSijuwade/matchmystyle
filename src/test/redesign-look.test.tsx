import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isRedesign } from "@/lib/redesign";
import LookStudio, { type LookStudioProps, type StudioPiece } from "@/components/results/v2/LookStudio";
import type { DetectedItem } from "@/contexts/AnalysisContext";
import type { CatalogProduct } from "@/lib/shopCatalog";


describe("redesign switch", () => {
  beforeEach(() => localStorage.clear());

  it("is on by default", () => {
    expect(isRedesign("")).toBe(true);
  });

  it("?redesign=0 switches back to the previous design and remembers it", () => {
    expect(isRedesign("?redesign=0")).toBe(false);
    expect(isRedesign("")).toBe(false);
  });

  it("?redesign=1 returns to the redesign", () => {
    isRedesign("?redesign=0");
    expect(isRedesign("?redesign=1")).toBe(true);
    expect(isRedesign("")).toBe(true);
  });
});

const product = (key: string, title: string, amount: number): CatalogProduct => ({
  key, title, imageUrl: `https://img.example/${key}.jpg`, price: { amount: amount * 100, currency: "USD" }, merchantName: "Store", productUrl: `https://shop.example/${key}`,
});
const item = (id: string, category: string): DetectedItem => ({ id, category, description: `${category} desc`, color: "", style: "", estimatedPrice: "", searchQuery: "" });

const coat = item("c", "Coat");
const top = item("t", "Top");
const coatPick = product("c1", "Camel coat", 99);
const coatAlt = product("c2", "Dark wool coat", 168);
const topPick = product("t1", "Black tank", 35);

function setup(over: Partial<LookStudioProps> = {}, pieces?: StudioPiece[]) {
  const props: LookStudioProps = {
    items: [coat, top],
    tier: "budget",
    onTier: vi.fn(),
    tabs: [["budget", "Budget"], ["midRange", "Mid"], ["vintage", "Vintage"]],
    tierTotal: () => "$134",
    running: () => "$134",
    pieces: pieces ?? [
      { item: coat, status: "done", product: coatPick, fromTier: "budget", removed: false, swapped: false },
      { item: top, status: "done", product: topPick, fromTier: "budget", removed: false, swapped: false },
    ],
    liveState: {
      c: { status: "done", matches: { budget: [coatPick], midRange: [coatAlt], luxury: [] } },
      t: { status: "done", matches: { budget: [topPick], midRange: [], luxury: [] } },
    },
    more: {},
    onMore: vi.fn(),
    onUse: vi.fn(),
    onRemove: vi.fn(),
    onRestore: vi.fn(),
    sizeNoteFor: () => null,
    imageUrl: "blob:photo",
    aestheticName: "Brownstone Minimal",
    size: "M",
    quickChips: ["make it cheaper"],
    onHandoff: vi.fn(),
    askField: null,
    onShop: vi.fn(),
    onCard: vi.fn(),
    onBack: vi.fn(),
    reanalyzing: false,
    profileToggle: null,
    vintagePlatforms: [{ name: "Depop", url: (q) => `https://depop.example/?q=${q}` }],
    footer: null,
    ...over,
  };
  render(<LookStudio {...props} />);
  return props;
}

describe("LookStudio", () => {
  afterEach(cleanup);

  it("lists each piece with a direct shop link; the price picker opens only once a piece is picked", () => {
    setup();
    expect(screen.getByRole("heading", { name: "The pieces" })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /^Shop / }).length).toBe(2);
    expect(screen.queryByRole("button", { name: "Use Dark wool coat" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Change Coat" }));
    expect(screen.getByRole("button", { name: "Use Dark wool coat" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Camel coat, in your look" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("shows Budget, Mid, Splurge and Pre-loved looks as tabs, and one row of options per piece with brands", () => {
    setup();
    const tabs = screen.getAllByRole("tab").map((t) => t.textContent ?? "");
    for (const name of ["Budget", "Mid", "Splurge", "Pre-loved"]) expect(tabs.some((t) => t.startsWith(name))).toBe(true);
    expect(screen.queryByText("Luxury")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Coat,/ }));
    expect(screen.getByText("Options")).toBeTruthy();
    expect(screen.queryByText("Pick your price")).toBeNull();
    expect(screen.getByRole("button", { name: "More options" })).toBeTruthy();
    expect(screen.getAllByText("Store").length).toBeGreaterThan(0);
  });

  it("picking a piece on the board shows that piece's options", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: /^Top, Budget/ }));
    expect(screen.getByRole("region", { name: "Top options" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Black tank, in your look" })).toBeTruthy();
  });

  it("swaps a piece in place", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: /^Coat,/ }));
    fireEvent.click(screen.getByRole("button", { name: "Use Dark wool coat" }));
    expect(props.onUse).toHaveBeenCalledWith("c", coatAlt);
  });

  it("lays out every piece's options as tiles after your pick, with the price difference and an undo after a swap", () => {
    const props = setup();
    expect(screen.getByRole("heading", { name: "Swap any piece" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Camel coat at the store" })).toBeTruthy();
    expect(screen.getByText("+$69")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Swap in Dark wool coat for the coat" }));
    expect(props.onUse).toHaveBeenCalledWith("c", coatAlt);
    expect(screen.getByRole("status").textContent).toContain("Swapped in a Mid coat");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(props.onUse).toHaveBeenLastCalledWith("c", coatPick);
  });

  it("filters the options to one piece and asks for more of that piece", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: "Top" }));
    expect(screen.queryByRole("button", { name: "Swap in Dark wool coat for the coat" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More top options" }));
    expect(props.onMore).toHaveBeenCalledWith(top, ["t1"]);
  });

  it("shows Your mix once pieces come from different price ranges", () => {
    setup({}, [
      { item: coat, status: "done", product: coatAlt, fromTier: null, removed: false, swapped: true },
      { item: top, status: "done", product: topPick, fromTier: "budget", removed: false, swapped: false },
    ]);
    expect(screen.getByRole("tab", { name: /Your mix/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getAllByText("1 Budget · 1 Mid").length).toBeGreaterThan(0);
  });

  it("removes a piece and offers to add it back", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: /^Coat,/ }));
    fireEvent.click(screen.getByRole("button", { name: "Remove from look" }));
    expect(props.onRemove).toHaveBeenCalledWith("c");
    cleanup();
    const p2 = setup({}, [
      { item: coat, status: "done", product: null, fromTier: null, removed: true, swapped: false },
      { item: top, status: "done", product: topPick, fromTier: "budget", removed: false, swapped: false },
    ]);
    fireEvent.click(screen.getAllByRole("button", { name: "Add back" })[0]);
    expect(p2.onRestore).toHaveBeenCalledWith("c");
  });

  it("I own it takes a piece off the look and says it's from your closet", () => {
    const props = setup();
    fireEvent.click(screen.getAllByRole("button", { name: "I own the coat" })[0]);
    expect(props.onRemove).toHaveBeenCalledWith("c");
  });

  it("pins your photo on the board with the price sticker", () => {
    setup();
    expect(screen.getByRole("button", { name: "Your photo. See it full size" })).toBeTruthy();
    expect(screen.queryByRole("tab", { name: "Flat lay" })).toBeNull();
    expect(screen.getAllByText("2 pieces").length).toBeGreaterThan(0);
  });

  it("Complete the look suggests pieces the photo didn't have and adds them", () => {
    const bag = product("b1", "Black shoulder bag", 60);
    const bagItem = item("extra-bag", "Bag");
    const onAddExtra = vi.fn();
    setup({ suggestions: [{ kind: "bag", item: bagItem, product: bag, status: "done" }], addedExtras: [], onAddExtra, onRemoveExtra: vi.fn() });
    expect(screen.getByRole("heading", { name: "Complete the look" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add Black shoulder bag to your look" }));
    expect(onAddExtra).toHaveBeenCalledWith(bagItem, bag);
  });

  it("has no AI model view (hidden Dec 8, 2026; it costs credits and is switched off)", () => {
    setup();
    expect(screen.queryByRole("tab", { name: /On a model/ })).toBeNull();
  });

  it("always shows the original photo, and tapping it opens it full size with a way back", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "See the original photo full size" }));
    expect(screen.getAllByAltText(/photo you matched/i).length).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Back to your version" }));
    expect(screen.getByRole("button", { name: "Your photo. See it full size" })).toBeTruthy();
  });

  it("Pre-loved shows marketplace searches when no real pieces were found", () => {
    setup({ tier: "vintage", tierTotal: () => "Varies", running: () => "Varies" });
    expect(screen.queryByRole("heading", { name: "The pieces" })).toBeNull();
    expect(screen.getAllByRole("link", { name: /Depop/ }).length).toBe(2);
  });
});

describe("Home composer routing", () => {
  it("sends links to the analyzer, words to the Concierge, empty to upload", async () => {
    const { composerTarget } = await import("@/lib/composerTarget");
    expect(composerTarget("")).toBe("/analyzer");
    expect(composerTarget("https://instagram.com/p/abc")).toBeNull();
    expect(composerTarget("www.pinterest.com/pin/123")).toBeNull();
    expect(composerTarget("a camel coat look")).toBe("/concierge?q=a%20camel%20coat%20look");
    expect(composerTarget("javascript:alert(1)")).toBe("/concierge?q=javascript%3Aalert(1)");
  });
});

describe("Complete the look", () => {
  it("only suggests kinds the photo is missing", async () => {
    const { missingKinds } = await import("@/hooks/useCompleteLook");
    const it2 = (category: string, description: string): DetectedItem => ({ id: category, category, description, color: "", style: "", estimatedPrice: "", searchQuery: "" });
    expect(missingKinds([it2("Coat", "camel wool coat"), it2("Shoes", "black loafers")]).map((k) => k.kind)).toEqual(["bag", "jewelry"]);
    expect(missingKinds([it2("Bag", "black tote"), it2("Accessories", "gold hoop earrings"), it2("Footwear", "ankle boots")])).toEqual([]);
  });
});
