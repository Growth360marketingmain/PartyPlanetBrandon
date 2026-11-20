import type { SlotItem } from "@/lib/bouquet-slots";

/**
 * One-tap latex colour palettes for rule-based bouquets.
 *
 * Each palette colour lists in-stock shade names in order of preference; the
 * first one found in the bouquet's latex pool is used. A palette only shows
 * when its core colours are in stock, and applying it fills the bouquet's exact
 * latex count within its colour limit. Picks are real pool products, so cart,
 * pricing and bouquet rules are unchanged. Display/selection helper only.
 */
export type PresetSeason = "christmas" | "halloween";
export type ColorPreset = {
  id: string;
  name: string;
  /** Each entry = one colour slot; names are shopper-facing shade names, most preferred first. */
  colors: string[][];
  season?: PresetSeason;
};

export const COLOR_PRESETS: ColorPreset[] = [
  { id: "holiday-evergreen", name: "Evergreen & Gold", season: "christmas",
    colors: [["evergreen", "forest green"], ["reflex gold", "gold", "metallic gold"], ["white", "pearl white"], ["imperial red", "red"]] },
  { id: "candy-cane", name: "Candy Cane", season: "christmas",
    colors: [["imperial red", "red"], ["white", "pearl white"], ["reflex silver", "silver"]] },
  { id: "spooky", name: "Spooky Night", season: "halloween",
    colors: [["black"], ["pumpkin orange", "orange", "neon orange"], ["lime green", "neon green"], ["plum purple", "purple orchid"]] },
  { id: "classic-birthday", name: "Classic Birthday",
    colors: [["royal blue", "blue"], ["red", "imperial red"], ["sunburst yellow", "honey yellow", "goldenrod"], ["white"]] },
  { id: "pretty-in-pink", name: "Pretty in Pink",
    colors: [["hot pink", "bubblegum pink"], ["baby pink", "pastel pink"], ["white", "pearl white"], ["reflex rose gold", "metallic rose gold"]] },
  { id: "black-gold", name: "Black & Gold",
    colors: [["black"], ["reflex gold", "gold", "metallic gold"], ["white"]] },
  { id: "gender-reveal", name: "Gender Reveal",
    colors: [["baby pink", "pastel pink"], ["baby blue", "pastel blue"], ["white"]] },
  { id: "boho-neutrals", name: "Boho Neutrals",
    colors: [["white sand", "sugar", "lace"], ["blush", "cameo"], ["eucalyptus", "willow"], ["latte", "stone"]] },
  { id: "ocean-breeze", name: "Ocean Breeze",
    colors: [["navy"], ["robin egg", "sea glass"], ["white"], ["turquoise", "teal"]] },
  { id: "pastel-dream", name: "Pastel Dream",
    colors: [["pastel pink", "baby pink"], ["pastel blue", "baby blue"], ["pastel yellow", "lemonade"], ["lilac", "lavender"]] },
  { id: "fiesta", name: "Fiesta",
    colors: [["hot pink"], ["orange"], ["turquoise"], ["lime green"]] },
  { id: "graduate", name: "Navy & Silver",
    colors: [["navy"], ["reflex silver", "silver"], ["white"]] },
  { id: "royal-purple", name: "Royal Purple",
    colors: [["plum purple", "purple orchid"], ["lavender", "lilac"], ["reflex silver", "silver"]] },
];

/** "Reflex Pink / 11 inch Sempertex Latex Balloons." → "reflex pink" */
export function latexShadeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s*[-/]\s*\d+\s*(in|inch)\b.*$/, "")
    .replace(/\b(latex|balloons?|sempertex|tuftex|deluxe)\b|\b\d+\s*ct\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type ResolvedPreset = ColorPreset & { items: SlotItem[] };

/** Match a palette to the in-stock pool, capped at the bouquet's colour limit. */
export function resolvePreset(preset: ColorPreset, pool: SlotItem[], maxColors: number): ResolvedPreset | null {
  const byShade = new Map<string, SlotItem>();
  for (const item of pool) {
    const key = latexShadeName(item.name);
    const prev = byShade.get(key);
    // Same shade listed twice: the plainest listing is the standard balloon.
    if (!prev || item.name.length < prev.name.length) byShade.set(key, item);
  }
  const limit = Math.max(1, maxColors);
  const items: SlotItem[] = [];
  for (const choices of preset.colors) {
    if (items.length >= limit) break;
    const hit = choices.map((c) => byShade.get(c)).find((x) => x && !items.includes(x));
    if (hit) items.push(hit);
  }
  // Core colours (first three, or fewer if the bouquet allows fewer) must all be in stock.
  const needed = Math.min(3, limit, preset.colors.length);
  return items.length >= needed ? { ...preset, items } : null;
}

/** Palettes available for this bouquet, seasonal ones first while their season runs. */
export function availablePresets(
  pool: SlotItem[],
  maxColors: number,
  activeSeasons: PresetSeason[] = [],
): ResolvedPreset[] {
  return COLOR_PRESETS
    .filter((p) => !p.season || activeSeasons.includes(p.season))
    .map((p) => resolvePreset(p, pool, maxColors))
    .filter((p): p is ResolvedPreset => !!p);
}

/** Spread `total` balloons evenly across the palette colours (extras go to the first colours). */
export function presetLatexPicks(items: SlotItem[], total: number): SlotItem[] {
  const colors = items.slice(0, Math.max(0, total));
  if (!colors.length || total <= 0) return [];
  const base = Math.floor(total / colors.length);
  const extra = total % colors.length;
  return colors.flatMap((item, i) => Array.from({ length: base + (i < extra ? 1 : 0) }, () => item));
}

/** True when the current picks are exactly what this palette would produce. */
export function isPresetApplied(current: SlotItem[], items: SlotItem[], total: number): boolean {
  const want = presetLatexPicks(items, total);
  return want.length === current.length && want.every((it, i) => it.id === current[i]?.id);
}
