import { describe, expect, it } from "vitest";
import { ED } from "@/components/home/v2/editorial";
import { V2 } from "@/lib/redesign";

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe("site colors are readable (WCAG AA, 4.5:1)", () => {
  it.each([
    ["ink on white", V2.ink, V2.paper], ["ink on sage", V2.ink, V2.sand], ["muted on white", V2.muted, V2.paper], ["muted on sage", V2.muted, V2.sand],
    ["green on white", V2.accent, V2.paper], ["green on sage", V2.accent, V2.sand], ["white on green", V2.paper, V2.fill],
    ["white on caramel", V2.paper, V2.caramel], ["soft text on caramel", V2.onCaramel, V2.caramel], ["error on white", V2.redInk, V2.paper], ["ok text", V2.okText, V2.okBg],
  ])("%s", (_name, a, b) => expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5));
  it("Home and the rest of the site share the same colors", () => {
    expect([ED.ink, ED.muted, ED.fill, ED.accent, ED.band, ED.hair, ED.caramel]).toEqual([V2.ink, V2.muted, V2.fill, V2.accent, V2.sand, V2.line, V2.caramel]);
  });
});
