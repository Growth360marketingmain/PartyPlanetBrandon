import { describe, expect, it } from "vitest";
import { confettiColumns, isWhiteSurface } from "./confetti-space";

describe("2027 confetti stays in white empty space", () => {
  it("keeps labels entirely outside the shopping column", () => {
    const width = 1903;
    const [left, right] = confettiColumns(width);
    expect(left + 30).toBeLessThan((width - 1400) / 2);
    expect(right - 30).toBeGreaterThan((width + 1400) / 2);
  });
  it.each([390, 768, 1280, 1500])("skips screens without safe gutters (%s)", (width) => {
    expect(confettiColumns(width)).toEqual([]);
  });
  it("permits white but not coloured or transparent surfaces", () => {
    expect(isWhiteSurface("rgb(255, 255, 255)")).toBe(true);
    expect(isWhiteSurface("rgb(248, 248, 248)")).toBe(true);
    expect(isWhiteSurface("rgb(21, 39, 71)")).toBe(false);
    expect(isWhiteSurface("rgb(255, 240, 210)")).toBe(false);
    expect(isWhiteSurface("rgba(255, 255, 255, 0)")).toBe(false);
  });
});