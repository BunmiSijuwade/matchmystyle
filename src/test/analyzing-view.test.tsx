import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import AnalyzingView, { ANALYZE_STEPS } from "@/components/analyzer/AnalyzingView";

describe("Analyzer loading screen", () => {
  afterEach(cleanup);

  it("shows the photo and the steps, marks the current one, and doesn't name the AI model", () => {
    render(<AnalyzingView imageUrl="blob:photo" step={1} />);
    expect(screen.getByRole("img", { name: "Your photo" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Reading your photo…" })).toBeTruthy();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(ANALYZE_STEPS.length);
    expect(items[0].textContent).toContain("(done)");
    expect(items[1].getAttribute("aria-current")).toBe("step");
    expect(document.body.textContent).not.toMatch(/gemini/i);
  });
});
