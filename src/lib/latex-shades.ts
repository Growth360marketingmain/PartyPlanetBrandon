/**
 * Latex balloon shade library for the live bouquet preview.
 *
 * Product data only carries coarse colour families ("Blue", "Neutral"), which
 * would paint Baby Blue, Navy and Royal Blue the same. This library maps the
 * real shade names we stock to true-to-life colours and finishes. Shades it
 * does not know are sampled from the product photo (see useLatexShades).
 * Display-only: never affects cart, pricing or product rules.
 */
export type LatexFinish = "standard" | "pastel" | "matte" | "metallic" | "chrome" | "neon" | "clear";
export type LatexShade = { h: number; s: number; l: number; finish: LatexFinish };

/** Exact shade names → hex. Longest matching name wins. */
const SHADES: Record<string, string> = {
  // Blues
  "baby blue": "#A9CFEA", "pastel blue": "#B5D5EF", "dusk blue": "#8EA8C3", "blue slate": "#5B7896",
  "royal blue": "#1F4DB3", navy: "#1D2B4D", "robin egg": "#8ED2D4", "sea glass": "#9CCEC3",
  teal: "#0E8A8C", turquoise: "#2AB5C3", monet: "#A9C3E4", fog: "#B8C2C9", blue: "#2467C8",
  // Pinks & reds
  "baby pink": "#F6C2D0", "pastel pink": "#F7C7D4", blossom: "#CBBFE6", blush: "#EAB8AF",
  "bubblegum pink": "#F57EAF", "hot pink": "#E8307D", pink: "#F28AB2", cameo: "#E5B0A2",
  "canyon rose": "#C88A86", "dusk rose": "#C99B97", rosewood: "#A1525B", "romey pink": "#E59AAA",
  "pearl pink": "#F1C8D2", "peach blush": "#F3B8A0", peach: "#F6BE9C", coral: "#F37B67",
  fuchsia: "#D2268A", magenta: "#DE2089", red: "#D21F2D", "imperial red": "#C5102D",
  burgundy: "#79202E", sangria: "#8A1E3F", merlot: "#6C1A2E",
  // Oranges & yellows
  orange: "#F57E20", "burnt orange": "#C5561D", "pumpkin orange": "#F26A1D", terracotta: "#C2694A",
  yellow: "#FFD20A", "sunburst yellow": "#FFC50D", "honey yellow": "#F1B43A", goldenrod: "#E2A11B",
  mustard: "#D29F18", lemonade: "#FBE28C", "pastel yellow": "#FBE9A0",
  // Golds & metallics
  gold: "#C9A14A", golden: "#C9A14A", champagne: "#E2C7A0", "rose gold": "#D8A08C",
  silver: "#BDC2C7", silvery: "#BDC2C7", truffle: "#6E5149",
  // Greens
  green: "#2E9D4F", "lime green": "#8CC63F", lime: "#8CC63F", "forest green": "#1F5D3A",
  evergreen: "#234E3A", "shamrock green": "#2AA249", eucalyptus: "#9CB7A3", "laurel green": "#99A98B",
  mint: "#A7DFC7", "pastel matte green": "#B4DEC0", "aurora green": "#2FAD7B", willow: "#A8B98E",
  seafoam: "#8ED0BD",
  // Purples
  purple: "#6D3A9D", "purple orchid": "#9C2A8C", orchid: "#9A5BB8", plum: "#5D2A6A", "plum purple": "#5D2A6A", lavender: "#C2A7DF",
  "dusk lavender": "#A8879F", lilac: "#CCB3E5", violet: "#7A3FB4",
  // Neutrals
  black: "#1A1A1E", white: "#F7F6F2", lace: "#F2E8D9", sugar: "#FAF5EE", "white sand": "#E7DBC5",
  cream: "#EEE3CB", "dusk cream": "#E9DEC7", "gray smoke": "#8B8E93", gray: "#9A9DA2", grey: "#9A9DA2",
  stone: "#B7AD9E", latte: "#C7A889", cocoa: "#6A4939", coffee: "#593D2D", clear: "#FFFFFF",
};

/** Colour families from product data, used only when the shade name is unknown. */
const FAMILIES: Record<string, string> = {
  white: "#F5F4F0", black: "#1A1A1E", silver: "#BDC2C7", gold: "#C9A14A", red: "#D21F2D",
  pink: "#F28AB2", orange: "#F57E20", yellow: "#FFD20A", green: "#2E9D4F", blue: "#2467C8",
  purple: "#6D3A9D", neutral: "#B7AD9E", brown: "#6A4939", clear: "#FFFFFF",
};

const KEYS = Object.keys(SHADES).sort((a, b) => b.length - a.length);

function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
}

export function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

export function rgbToHsl(r8: number, g8: number, b8: number): [number, number, number] {
  const r = r8 / 255, g = g8 / 255, b = b8 / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

/** Finish from the product name: chrome (Reflex), metallic/pearl, neon, clear, matte (Dusk / Matte), pastel. */
export function latexFinish(name: string): LatexFinish {
  const n = normalize(name);
  if (/ (reflex|chrome|mirror) /.test(n)) return "chrome";
  if (/ clear | crystal /.test(n)) return "clear";
  if (/ neon /.test(n)) return "neon";
  if (/ (metallic|pearl|satin|silvery) /.test(n)) return "metallic";
  if (/ (matte|dusk) /.test(n)) return "matte";
  if (/ (pastel|baby) /.test(n)) return "pastel";
  if (/ (gold|golden|silver|rose gold) /.test(n)) return "metallic";
  return "standard";
}

function fromHex(hex: string, finish: LatexFinish): LatexShade {
  const [h, s, l] = hexToHsl(hex);
  if (finish === "neon") return { h, s: Math.max(s, 92), l: Math.min(Math.max(l, 50), 58), finish };
  return { h, s, l, finish };
}

function matchShade(text: string): string | null {
  const n = normalize(text);
  for (const key of KEYS) if (n.includes(` ${key} `)) return SHADES[key];
  return null;
}

/**
 * Resolve a latex product to a known shade. Returns null when the name is a
 * proprietary shade we don't know yet (e.g. "Aloha"), so the caller can sample
 * the product photo instead of guessing from the broad family.
 */
export function resolveLatexShade(item: { name: string; color_exact?: string[] | null }): LatexShade | null {
  const finish = latexFinish(item.name);
  const hex = matchShade(item.name) ?? matchShade((item.color_exact ?? []).join(" "));
  return hex ? fromHex(hex, finish) : null;
}

/** Broad-family fallback used while a photo sample loads (or if it fails). */
export function familyLatexShade(item: { name: string; color_family?: string[] | null }): LatexShade {
  const finish = latexFinish(item.name);
  for (const f of item.color_family ?? []) {
    const hex = FAMILIES[f.toLowerCase()];
    if (hex) return fromHex(hex, finish);
  }
  return fromHex("#C9C4BC", finish);
}

/**
 * Dominant balloon colour from RGBA pixels of a product photo: ignores the
 * transparent / white studio background and picks the strongest hue cluster.
 */
export function dominantColor(pixels: ArrayLike<number>): [number, number, number] | null {
  const buckets = new Map<number, { w: number; r: number; g: number; b: number }>();
  let grey = { w: 0, r: 0, g: 0, b: 0 };
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], a = pixels[i + 3];
    if (a < 200) continue;
    if (r > 238 && g > 238 && b > 238) continue; // studio background
    const [h, s, l] = rgbToHsl(r, g, b);
    if (l > 94 || l < 4) continue; // specular highlights / deep shadow
    if (s < 14) {
      grey = { w: grey.w + 1, r: grey.r + r, g: grey.g + g, b: grey.b + b };
      continue;
    }
    const key = Math.floor(h / 12);
    const weight = s / 100;
    const cur = buckets.get(key) ?? { w: 0, r: 0, g: 0, b: 0 };
    buckets.set(key, { w: cur.w + weight, r: cur.r + r * weight, g: cur.g + g * weight, b: cur.b + b * weight });
  }
  let best: { w: number; r: number; g: number; b: number } | null = null;
  for (const v of buckets.values()) {
    if (!best || v.w > best.w) best = v;
  }
  // Mostly-grey photos are black / white / silver balloons.
  if (!best || best.w < grey.w * 0.25) {
    if (grey.w === 0) return null;
    return rgbToHsl(grey.r / grey.w, grey.g / grey.w, grey.b / grey.w);
  }
  return rgbToHsl(best.r / best.w, best.g / best.w, best.b / best.w);
}

/** CSS colour string for a shade at a lightness / saturation offset. */
export function shadeCss(s: LatexShade, dl = 0, ds = 0, alpha = 1): string {
  const l = Math.min(98, Math.max(3, s.l + dl));
  const sat = Math.min(100, Math.max(0, s.s + ds));
  return `hsl(${s.h} ${sat}% ${l}% / ${alpha})`;
}

/** Shopper-friendly shade name: "Sempertex Deluxe Fuchsia Latex Balloons" → "Deluxe Fuchsia". */
export function shortLatexName(name: string): string {
  return name
    .replace(/\s*[-/]\s*\d+\s*(in|inch)\b.*$/i, "")
    .replace(/\blatex\b|\bballoons?\b|\bsempertex\b|\btuftex\b|\blink-o-loon\b|\b\d+\s*ct\b/gi, "")
    .replace(/[.,]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim() || name;
}

/**
 * Final colour for a picked balloon. Shoppers choose by the product photo, so a
 * colourful photo sample wins; the shade library covers whites, blacks,
 * silvers and clear (where photo shading misleads) and any photo that fails.
 */
export function pickLatexShade(named: LatexShade | null, photo: LatexShade | null): LatexShade | null {
  const neutral = (x: LatexShade) => x.s < 15 || x.l > 88 || x.l < 14;
  if (named && (named.finish === "clear" || neutral(named))) return named;
  if (photo && !neutral(photo)) {
    const finish = named?.finish ?? photo.finish;
    // Keep photos' shadowed averages within a natural balloon range.
    const l = Math.min(84, Math.max(22, photo.l));
    return { h: photo.h, s: finish === "neon" ? Math.max(photo.s, 92) : photo.s, l, finish };
  }
  return named ?? photo;
}
