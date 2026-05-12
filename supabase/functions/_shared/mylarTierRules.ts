// Mylar/Foil/Shapes balloon size-tier rules.
//
// Single source of truth for:
//   1. Which tier subcategory slug a mylar/shape balloon belongs to
//      (standard, super-shape, jumbo, jumbo-plus, airloonz-airwalker).
//   2. Inflation fee for each tier (consumed by src/lib/woo/mylar.ts via
//      mirrored thresholds — keep both in sync if you change ranges).
//
// Trigger: product is in `mylar` OR `shapes` and NOT in `latex`.
// Latex is excluded entirely (sold by the bag, never inflated).

export type MylarTierSlug =
  | "standard"
  | "super-shape"
  | "jumbo"
  | "jumbo-plus"
  | "airloonz-airwalker";

const AIRWALKER_RE = /\b(air ?walker|air ?loonz)\b/i;

// Tier keywords appearing in product names (fallback when size isn't parseable).
const TIER_KEYWORDS: Array<[RegExp, MylarTierSlug]> = [
  [/jumbo\s*\+|jumbo\s*plus/i, "jumbo-plus"],
  [/\bjumbo\b/i, "jumbo"],
  [/super\s*shape/i, "super-shape"],
  // Bubble balloons are 20–24" → super-shape.
  [/\bbubble\b/i, "super-shape"],
  // Orbz (16") and Cubez (15") round mylars → standard tier.
  [/\borbz\b|\bcubez\b/i, "standard"],
  // "standard" alone is too generic to infer from name — skip.
];

/** Pull the largest whole-inch number from a product name. */
export function parseInchesFromName(name: string | null | undefined): number | null {
  if (!name) return null;
  const s = String(name);
  // Inch markers: " '' ″ ” in inch inches  AND single ' / ′ when used as inch
  // (Woo balloon names use 18' Happy Birthday → 18 inches, never feet).
  const re = /(\d{1,3}(?:\.\d+)?)\s*(?:''|["\u201d\u2033]|['\u2032]|in\b|inch\b|inches\b)/gi;
  let m: RegExpExecArray | null;
  let max = -Infinity;
  while ((m = re.exec(s)) !== null) {
    const n = Math.floor(Number(m[1]));
    if (Number.isFinite(n) && n > max) max = n;
  }
  // Centimeter dimensions, e.g. "(75X84CM)" → take largest, convert to inches.
  const cmRe = /(\d{2,3}(?:\.\d+)?)\s*cm\b/gi;
  while ((m = cmRe.exec(s)) !== null) {
    const cm = Number(m[1]);
    if (Number.isFinite(cm)) {
      const n = Math.floor(cm / 2.54);
      if (n > max) max = n;
    }
  }
  // Also scan multi-dim "AxBcm" / "AxBCM" patterns and pick largest.
  const cmPairRe = /(\d{2,3})\s*[xX×]\s*(\d{2,3})\s*cm\b/gi;
  while ((m = cmPairRe.exec(s)) !== null) {
    const cm = Math.max(Number(m[1]), Number(m[2]));
    if (Number.isFinite(cm)) {
      const n = Math.floor(cm / 2.54);
      if (n > max) max = n;
    }
  }
  return max === -Infinity ? null : max;
}

export function isAirwalkerName(name: string | null | undefined): boolean {
  return !!name && AIRWALKER_RE.test(String(name));
}

/** Bucket an inch value into a tier slug. */
export function tierSlugForInches(inches: number): MylarTierSlug | null {
  if (!Number.isFinite(inches)) return null;
  if (inches >= 43) return "jumbo-plus";
  if (inches >= 36) return "jumbo";
  if (inches >= 20) return "super-shape";
  // Treat 15"+ Orbz/Cubez/round mylars as Standard (≤14" is uncommon for mylar).
  if (inches >= 15) return "standard";
  return null;
}

/**
 * Resolve the tier slug for a product. Returns null when the product is not
 * a mylar/shape balloon, is latex, or has no parseable size + no airwalker
 * keyword.
 */
export function deriveMylarTierSlug(input: {
  name: string | null | undefined;
  categorySlugs: string[] | null | undefined;
}): MylarTierSlug | null {
  const slugs = (input.categorySlugs ?? []).map((s) => String(s).toLowerCase());
  if (slugs.includes("latex")) return null;
  const isMylarOrShape = slugs.includes("mylar") || slugs.includes("shapes");
  if (!isMylarOrShape) return null;

  // Airwalker / AirLoonz override size buckets (flat helium fee).
  if (isAirwalkerName(input.name) || slugs.includes("airloonz-airwalker")) {
    return "airloonz-airwalker";
  }

  const inches = parseInchesFromName(input.name);
  if (inches != null) {
    const t = tierSlugForInches(inches);
    if (t) return t;
  }

  // Fallback: name keywords ("SUPER SHAPE BALLOON", "JUMBO …").
  const nm = String(input.name ?? "");
  for (const [re, slug] of TIER_KEYWORDS) if (re.test(nm)) return slug;

  return null;
}

/** Merge derived mylar tier slug into an existing derived_category_slugs array. */
export function withMylarTierDerivation(
  input: { name: string | null | undefined; categorySlugs: string[] | null | undefined },
  existing: string[] | null | undefined,
): string[] {
  const tier = deriveMylarTierSlug(input);
  const set = new Set<string>(existing ?? []);
  if (tier) set.add(tier);
  return Array.from(set);
}