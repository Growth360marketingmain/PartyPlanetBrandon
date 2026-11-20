import { describe, it, expect } from "vitest";
import { dominantColor, latexFinish, resolveLatexShade, shortLatexName } from "@/lib/latex-shades";

const shade = (name: string, color_exact: string[] = []) => resolveLatexShade({ name, color_exact });

describe("bouquet preview paints the latex colour the shopper picked", () => {
  it("Baby Blue is a light blue, not the same as Blue", () => {
    const baby = shade("Baby Blue Latex Balloons")!;
    const blue = shade("Blue Latex Balloons")!;
    expect(baby.l).toBeGreaterThan(blue.l + 15);
    expect(baby.h).toBeGreaterThan(195);
    expect(baby.h).toBeLessThan(220);
  });
  it("Navy is dark and Lime Green is a yellow-green", () => {
    expect(shade("Navy Latex Balloons.")!.l).toBeLessThan(25);
    const lime = shade("Lime Green Latex Balloons")!;
    expect(lime.h).toBeGreaterThan(75);
    expect(lime.h).toBeLessThan(100);
  });
  it("longest shade name wins (Plum Purple, Hot Pink, Rose Gold)", () => {
    expect(shade("Plum Purple Latex Balloons")!.l).toBeLessThan(35);
    expect(shade("Hot Pink Latex Balloons")!.s).toBeGreaterThan(70);
    expect(shade("Metallic Rose Gold Latex Balloons")!.h).toBeLessThan(25);
  });
  it("finishes follow the product line", () => {
    expect(latexFinish("Reflex Silver Latex Balloons")).toBe("chrome");
    expect(latexFinish("Clear Latex Balloons")).toBe("clear");
    expect(latexFinish("Neon Green Latex Balloons")).toBe("neon");
    expect(latexFinish("Pearl Pink Latex Balloons")).toBe("metallic");
    expect(latexFinish("Dusk Rose Latex Balloons")).toBe("matte");
    expect(latexFinish("Red Latex Balloons")).toBe("standard");
  });
  it("unknown proprietary shades return null so the photo is sampled", () => {
    expect(shade("Aloha Latex Balloons")).toBeNull();
  });
  it("photo sampling ignores the white background", () => {
    const px: number[] = [];
    for (let i = 0; i < 300; i++) px.push(255, 255, 255, 255);
    for (let i = 0; i < 100; i++) px.push(220, 30, 40, 255);
    const [h, s] = dominantColor(px)!;
    expect(h === 0 || h > 340 || h < 10).toBe(true);
    expect(s).toBeGreaterThan(60);
  });
  it("short names drop brand and pack wording", () => {
    expect(shortLatexName("Sempertex Deluxe Fuchsia Latex Balloons")).toBe("Deluxe Fuchsia");
    expect(shortLatexName("Lime Green Latex Balloons - 12 in, 72 ct.")).toBe("Lime Green");
  });
});

import { pickLatexShade } from "@/lib/latex-shades";
describe("balloon colour matches the photo the shopper picked", () => {
  it("a colourful photo wins over the name guess", () => {
    const named = resolveLatexShade({ name: "Purple Orchid Latex Balloons" });
    const photo = { h: 313, s: 61, l: 41, finish: "standard" as const };
    expect(pickLatexShade(named, photo)!.h).toBe(313);
  });
  it("white and silver keep the library colour (photo shading misleads)", () => {
    const white = resolveLatexShade({ name: "White Latex Balloons" });
    expect(pickLatexShade(white, { h: 212, s: 46, l: 70, finish: "standard" })).toEqual(white);
  });
  it("Reflex keeps its chrome finish with the photo colour", () => {
    const named = resolveLatexShade({ name: "Reflex Violet Latex Balloons" });
    expect(pickLatexShade(named, { h: 273, s: 24, l: 51, finish: "standard" })!.finish).toBe("chrome");
  });
});
