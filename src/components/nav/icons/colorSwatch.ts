/**
 * Semantic color swatches for the "Shop by Color" mega menu tiles.
 * Maps a WooCommerce category slug to a CSS fill value (hex or gradient).
 */

export type ColorSwatch = { type: "solid"; value: string } | { type: "gradient"; value: string };

const SWATCHES: Record<string, ColorSwatch> = {
  "bermuda-blue": { type: "solid", value: "#4DD0E1" },
  black: { type: "solid", value: "#1a1a1a" },
  burgundy: { type: "solid", value: "#800020" },
  "candy-pink": { type: "solid", value: "#FF69B4" },
  clear: { type: "solid", value: "#E8F4F8" },
  "cobalt-blue": { type: "solid", value: "#0047AB" },
  coral: { type: "solid", value: "#FF7F50" },
  gold: { type: "gradient", value: "linear-gradient(135deg, #FFD700 0%, #FDB931 50%, #C07F00 100%)" },
  green: { type: "solid", value: "#22C55E" },
  ivory: { type: "solid", value: "#FFFFF0" },
  lavender: { type: "solid", value: "#E6E6FA" },
  lime: { type: "solid", value: "#32CD32" },
  magenta: { type: "solid", value: "#FF00FF" },
  mint: { type: "solid", value: "#98FF98" },
  navy: { type: "solid", value: "#000080" },
  orange: { type: "solid", value: "#F97316" },
  "pastel-blue": { type: "solid", value: "#A7C7E7" },
  pink: { type: "solid", value: "#F472B6" },
  purple: { type: "solid", value: "#9333EA" },
  red: { type: "solid", value: "#EF4444" },
  "rose-gold": { type: "gradient", value: "linear-gradient(135deg, #F4C2C2 0%, #E8B4B8 50%, #B76E79 100%)" },
  "school-bus-yellow": { type: "solid", value: "#FFD800" },
  silver: { type: "gradient", value: "linear-gradient(135deg, #F5F5F5 0%, #C0C0C0 50%, #8A8A8A 100%)" },
  teal: { type: "solid", value: "#0D9488" },
  white: { type: "solid", value: "#FFFFFF" },
  yellow: { type: "solid", value: "#FACC15" },
};

const normalize = (slug: string) => slug.trim().toLowerCase().replace(/\s+/g, "-");

export function colorSwatch(slug: string): ColorSwatch | null {
  return SWATCHES[normalize(slug)] ?? null;
}

/**
 * Returns a CSS background value suitable for `background:` or `backgroundColor:`.
 */
export function colorSwatchBackground(slug: string): string | null {
  const swatch = colorSwatch(slug);
  if (!swatch) return null;
  return swatch.value;
}

/**
 * Whether a swatch is so light that it needs a visible ring to be seen on white.
 */
export function isLightSwatch(slug: string): boolean {
  const lightSlugs = new Set([
    "clear",
    "ivory",
    "lavender",
    "mint",
    "pastel-blue",
    "white",
    "school-bus-yellow",
  ]);
  return lightSlugs.has(normalize(slug));
}
