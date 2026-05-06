import type { Product } from "./types";

export type InflationTier =
  | "standard"
  | "super"
  | "jumbo"
  | "jumbo_plus"
  | "air_walker"
  | "airloonz"
  | "number";

export const INFLATION_FEES: Record<InflationTier, number> = {
  standard: 1.5,
  super: 3.5,
  jumbo: 5.0,
  jumbo_plus: 7.0,
  air_walker: 5.0,
  airloonz: 5.0,
  number: 3.5,
};

export const INFLATION_TIER_LABEL: Record<InflationTier, string> = {
  standard: "Standard",
  super: "Super",
  jumbo: "Jumbo",
  jumbo_plus: "Jumbo Plus",
  air_walker: "Air Walker",
  airloonz: "AirLoonz",
  number: "Number",
};

const MYLAR_KEYWORDS = ["mylar", "foil"];

/** True when the product belongs to the mylar/foil balloon category. */
export function isMylarBalloon(
  product: Pick<Product, "categorySlugs" | "categoryNames" | "name">,
): boolean {
  const slugs = (product.categorySlugs ?? []).map((s) => s.toLowerCase());
  if (slugs.some((s) => MYLAR_KEYWORDS.some((k) => s.includes(k)))) return true;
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
  const haystack = [
    sizeRaw ?? "",
    hints?.name ?? "",
    ...(hints?.categoryNames ?? []),
  ]
    .join(" ")
    .toLowerCase();
  if (/air ?walker/.test(haystack)) return "air_walker";
  if (/airloonz|air ?loonz/.test(haystack)) return "airloonz";
  // Only flag as "Number" balloon when the word "number" appears in the
  // name/category. Avoid matching "#48" style suffixes which appear on
  // unrelated mylar SKUs (e.g. "T-Rex Super Shape #48").
  if (/\bnumber\b/.test(haystack)) return "number";
  const s = (sizeRaw ?? "").toLowerCase().trim();
  if (!s) return "standard";
  if (s.includes("jumbo plus") || s.includes("jumbo+")) return "jumbo_plus";
  if (s.includes("super")) return "super";
  if (s.includes("jumbo")) return "jumbo";
  const m = s.match(/(\d{1,3})/);
  const inches = m ? Number(m[1]) : NaN;
  if (!Number.isFinite(inches)) return "standard";
  if (inches >= 40) return "jumbo_plus";
  if (inches >= 27) return "jumbo";
  if (inches >= 19) return "super";
  return "standard";
}

export function inflationFeeForSize(
  sizeRaw?: string | null,
  hints?: { name?: string | null; categoryNames?: string[] | null },
): number {
  return INFLATION_FEES[inflationTierForSize(sizeRaw, hints)];
}
