import type { Product } from "./types";

export type InflationTier =
  | "standard"
  | "super"
  | "jumbo"
  | "jumbo_plus"
  | "air_walker"
  | "airloonz"
  | "number"
  | "cube_diamond_orb"
  | "air_16_letter_number";

export const INFLATION_FEES: Record<InflationTier, number> = {
  standard: 1.5,
  super: 3.5,
  jumbo: 5.0,
  jumbo_plus: 7.0,
  air_walker: 5.0,
  airloonz: 5.0,
  number: 3.5,
  // Cube / Diamond / Orb (Cubez / Diamondz / Orbz) ship at a flat $3.00
  // inflation fee regardless of theme, design, or printed size.
  cube_diamond_orb: 3.0,
  // 16" number & letter balloons are air-filled (they don't float): $0.50.
  air_16_letter_number: 0.5,
};

export const INFLATION_TIER_LABEL: Record<InflationTier, string> = {
  standard: "Standard",
  super: "Super",
  jumbo: "Jumbo",
  jumbo_plus: "Jumbo Plus",
  air_walker: "Air Walker",
  airloonz: "AirLoonz",
  number: "Number",
  cube_diamond_orb: "Cube / Diamond / Orb",
  air_16_letter_number: "Air-filled 16\"",
};

const MYLAR_KEYWORDS = ["mylar", "foil"];
// Shape balloons (heart / round / star) live under the "shapes" balloon
// subcategory and are foil balloons in our catalog — they follow the same
// inflation/fulfillment rules as mylar balloons.
const SHAPE_LEAF_SLUGS = new Set([
  "heart",
  "round",
  "star",
  "orbz",
  "cubez",
  "diamondz",
]);
const BALLOON_PARENT_SLUGS = new Set(["balloons", "shapes"]);

/** True when the product belongs to the mylar/foil balloon category. */
export function isMylarBalloon(
  product: Pick<Product, "categorySlugs" | "categoryNames" | "name">,
): boolean {
  const slugs = (product.categorySlugs ?? []).map((s) => s.toLowerCase());
  if (slugs.some((s) => MYLAR_KEYWORDS.some((k) => s.includes(k)))) return true;
  if (slugs.includes("shapes")) return true;
  // heart/round/star only count when scoped under balloons/shapes to avoid
  // false positives like a "Star Wars" themed party category.
  if (
    slugs.some((s) => SHAPE_LEAF_SLUGS.has(s)) &&
    slugs.some((s) => BALLOON_PARENT_SLUGS.has(s))
  ) {
    return true;
  }
  const names = (product.categoryNames ?? []).map((n) => n.toLowerCase());
  if (names.some((n) => MYLAR_KEYWORDS.some((k) => n.includes(k)))) return true;
  const name = (product.name ?? "").toLowerCase();
  return MYLAR_KEYWORDS.some((k) => name.includes(`${k} balloon`));
}

/**
 * Map a size string (e.g. "18 inch", "34\"", "Jumbo") and optional product
 * name/category hints to an inflation tier. Air Walker / AirLoonz / Number
 * balloons override size-based tiers because they have flat helium fees.
 */
export function inflationTierForSize(
  sizeRaw?: string | null,
  hints?: { name?: string | null; categoryNames?: string[] | null },
): InflationTier {
  if (isAir16LetterNumber(sizeRaw, hints?.name, hints?.categoryNames)) return "air_16_letter_number";
  // CATEGORY-FIRST: a product's mylar subcategory is the source of truth for
  // its inflation fee. Any new product added to one of these categories will
  // automatically get the correct price, regardless of name or size.
  const categories = (hints?.categoryNames ?? [])
    .map((c) => (c ?? "").toLowerCase().trim())
    .filter(Boolean);
  // Match against categories first (most specific → least specific).
  for (const c of categories) {
    // Cube / Diamond / Orb (Cubez / Diamondz / Orbz) — flat $3.00 fee.
    if (/\b(cube[sz]?|diamond[sz]?|orb[sz]?)\b/.test(c)) return "cube_diamond_orb";
    if (/air ?loonz/.test(c)) return "airloonz";
    if (/air ?walker/.test(c)) return "air_walker";
    if (/\bnumber\b/.test(c)) return "number";
    if (/jumbo\s*\+|jumbo\s*plus/.test(c)) return "jumbo_plus";
    if (/\bjumbo\b/.test(c)) return "jumbo";
    if (/super\s*shape|\bsuper\b/.test(c)) return "super";
    if (/\bstandard\b/.test(c)) return "standard";
  }

  // Fallback: name + size keywords (for products missing a tier category).
  const haystack = [sizeRaw ?? "", hints?.name ?? ""].join(" ").toLowerCase();
  if (/\b(cubez|diamondz|orbz)\b/.test(haystack)) return "cube_diamond_orb";
  if (/air ?loonz/.test(haystack)) return "airloonz";
  if (/air ?walker/.test(haystack)) return "air_walker";
  if (/\bnumber\s+balloon|^number\b/.test(haystack)) return "number";

  const s = (sizeRaw ?? "").toLowerCase().trim();
  if (s.includes("jumbo plus") || s.includes("jumbo+")) return "jumbo_plus";
  if (s.includes("jumbo")) return "jumbo";
  if (s.includes("super")) return "super";
  // Use the LARGEST inch value found (handles e.g. "32x29 inch").
  const matches = [...(sizeRaw ?? "").matchAll(/(\d{1,3})/g)].map((m) => Number(m[1]));
  const haystackInches = [...(hints?.name ?? "").matchAll(/(\d{1,3})\s*(?:''|"|in\b|inch\b|inches\b)/gi)]
    .map((m) => Number(m[1]));
  const inches = Math.max(
    ...matches.filter(Number.isFinite),
    ...haystackInches.filter(Number.isFinite),
    -Infinity,
  );
  if (Number.isFinite(inches)) {
    if (inches >= 43) return "jumbo_plus";
    if (inches >= 36) return "jumbo";
    if (inches >= 20) return "super";
    if (inches >= 17) return "standard";
  }
  return "standard";
}

export function inflationFeeForSize(
  sizeRaw?: string | null,
  hints?: { name?: string | null; categoryNames?: string[] | null },
): number {
  return INFLATION_FEES[inflationTierForSize(sizeRaw, hints)];
}

/**
 * 16" number and letter balloons are air-filled only (they don't float with
 * helium) and carry a $0.50 air-fill fee. Only exactly 16" letters/numbers.
 */
export function isAir16LetterNumber(
  sizeRaw: string | null | undefined,
  name: string | null | undefined,
  categoryNames: (string | null)[] | null | undefined,
): boolean {
  const n = String(name ?? "");
  const is16 = (t: string) => /(^|\D)16\s*(?:''|"|”|in\b|inch\b|inches\b|$)/i.test(t.trim());
  const sized16 = sizeRaw ? is16(String(sizeRaw)) : is16(n) || /(^|\D)16\s*(?:''|"|”|in\b|inch)/i.test(n);
  if (!sized16) return false;
  const hay = [n, ...(categoryNames ?? []).map((c) => String(c ?? ""))].join(" ").toLowerCase();
  return /\b(letters?|numbers?)\b/.test(hay);
}

/** Rewrite helium wording to air-fill wording for 16" letter/number balloons. */
export function toAirFillText(text: string): string {
  return text
    .replace(/helium[-\s]?(filled|inflated)/gi, "air-filled")
    .replace(/\bfill(ed)? with helium\b/gi, "air-filled")
    .replace(/\bwith helium\b/gi, "with air")
    .replace(/\bhelium\b/gi, "air")
    .replace(/\bfloats?\b(?! )/gi, "displays");
}
