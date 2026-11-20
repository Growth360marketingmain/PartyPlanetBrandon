import { describe, it, expect } from "vitest";
import { computeCanvasLayout } from "@/lib/bouquet-canvas-layout";

const count = (s: ReturnType<typeof computeCanvasLayout>, k: string) => s.filter((x) => x.kind === k).length;

describe("bouquet canvas layout follows each bouquet's recipe", () => {
  it("#1 Standard: 1 topper, 5 latex, 1 weight", () => {
    const s = computeCanvasLayout({ topper: 1, star: 0, latex: 5, weight: 1 });
    expect([count(s, "topper"), count(s, "latex"), count(s, "weight")]).toEqual([1, 5, 1]);
  });
  it("#5 Milestone: 2 toppers, 2 stars, 8 latex", () => {
    const s = computeCanvasLayout({ topper: 2, star: 2, latex: 8, weight: 1 });
    expect([count(s, "topper"), count(s, "star"), count(s, "latex")]).toEqual([2, 2, 8]);
  });
  it("Big Day latex: 25 latex stay inside the canvas", () => {
    const s = computeCanvasLayout({ topper: 0, star: 0, latex: 25, weight: 2 });
    expect(count(s, "latex")).toBe(25);
    for (const x of s) { expect(x.cx - x.r).toBeGreaterThanOrEqual(0); expect(x.cx + x.r).toBeLessThanOrEqual(400); }
  });
});
