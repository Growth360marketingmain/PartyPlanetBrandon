import type { Product } from "./types";

export type InflationTier = "standard" | "super" | "jumbo" | "jumbo_plus";

export const INFLATION_FEES: Record<InflationTier, number> = {
  standard: 1.5,
  super: 3.5,
  jumbo: 5.0,
  jumbo_plus: 7.0,
};

export const INFLATION_TIER_LABEL: Record<InflationTier, string> = {
  standard: "Standard",
  super: "Super",
  jumbo: "Jumbo",
  jumbo_plus: "Jumbo Plus",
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

/** Map a size string (e.g. "18 inch", "34\"", "Jumbo") to an inflation tier. */
export function inflationTierForSize(sizeRaw?: string | null): InflationTier {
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

export function inflationFeeForSize(sizeRaw?: string | null): number {
  return INFLATION_FEES[inflationTierForSize(sizeRaw)];
}
