import { describe, it, expect } from "vitest";
import {
  availablePresets, isPresetApplied, latexShadeName, presetLatexPicks, resolvePreset, COLOR_PRESETS,
} from "@/lib/bouquet-color-presets";
import type { SlotItem } from "@/lib/bouquet-slots";

const item = (name: string): SlotItem => ({ id: name, woo_id: 1, name, image: "x", price: null, sku: null });
const pool = [
  "Royal Blue Latex Balloons", "Red Latex Balloons", "Sunburst Yellow Latex Balloons - 12 in, 72 ct.",
  "White Latex Balloons", "Black Latex Balloons", "Reflex Gold Latex Balloons", "Baby Pink Latex Balloons",
  "Baby Blue Latex Balloons", "Navy Latex Balloons.", "Reflex Pink / 11 inch Sempertex Latex Balloons",
].map(item);
const preset = (id: string) => COLOR_PRESETS.find((p) => p.id === id)!;
const names = (l: SlotItem[]) => l.map((x) => x.name);

describe("one-tap bouquet colour palettes", () => {
  it("reads the shade from real product names", () => {
    expect(latexShadeName("Navy Latex Balloons.")).toBe("navy");
    expect(latexShadeName("Reflex Pink / 11 inch Sempertex Latex Balloons")).toBe("reflex pink");
    expect(latexShadeName("Sunburst Yellow Latex Balloons - 12 in, 72 ct.")).toBe("sunburst yellow");
  });

  it("white means the standard white balloon, never a Link-O-Loon", () => {
    const withLink = [item("SEMPERTEX Link-O-Loon Fashion White Latex 50CT."), ...pool];
    const p = resolvePreset(preset("black-gold"), withLink, 3)!;
    expect(names(p.items)).toContain("White Latex Balloons");
    expect(names(p.items).some((n) => /link-o-loon/i.test(n))).toBe(false);
  });

  it("#1 Standard (5 balloons, up to 3 colours) gets 2 + 2 + 1", () => {
    const p = resolvePreset(preset("classic-birthday"), pool, 3)!;
    expect(names(p.items)).toEqual(["Royal Blue Latex Balloons", "Red Latex Balloons", "Sunburst Yellow Latex Balloons - 12 in, 72 ct."]);
    const picks = presetLatexPicks(p.items, 5);
    expect(picks).toHaveLength(5);
    expect(names(picks).filter((n) => n.startsWith("Royal Blue"))).toHaveLength(2);
    expect(names(picks).filter((n) => n.startsWith("Sunburst"))).toHaveLength(1);
  });

  it("never uses more colours than the bouquet allows", () => {
    const p = resolvePreset(preset("classic-birthday"), pool, 3)!;
    expect(p.items).toHaveLength(3);
    expect(resolvePreset(preset("classic-birthday"), pool, 8)!.items).toHaveLength(4);
  });

  it("Big Day (25 balloons) fills exactly 25", () => {
    const p = resolvePreset(preset("classic-birthday"), pool, 6)!;
    expect(presetLatexPicks(p.items, 25)).toHaveLength(25);
  });

  it("hides a palette when a core colour is out of stock", () => {
    expect(resolvePreset(preset("ocean-breeze"), pool, 3)).toBeNull();
  });

  it("holiday palettes only appear in their season", () => {
    const xmasPool = [...pool, item("Evergreen Latex Balloons")];
    expect(availablePresets(xmasPool, 3).some((p) => p.id === "holiday-evergreen")).toBe(false);
    expect(availablePresets(xmasPool, 3, ["christmas"])[0].id).toBe("holiday-evergreen");
  });

  it("knows when the current picks match a palette", () => {
    const p = resolvePreset(preset("black-gold"), pool, 3)!;
    const picks = presetLatexPicks(p.items, 5);
    expect(isPresetApplied(picks, p.items, 5)).toBe(true);
    expect(isPresetApplied(picks.slice(1), p.items, 5)).toBe(false);
  });
});
