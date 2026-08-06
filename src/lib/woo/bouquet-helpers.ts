import type { CartItem } from "./types";
import type { Product } from "./types";

/** Best-effort detection of bouquet products from name + category slugs/names. */
export function isBouquetMeta(
  name?: string | null,
  categorySlugs?: string[] | null,
  categoryNames?: string[] | null,
): boolean {
  if (name && /\bbouquet\b/i.test(name)) return true;
  const haystack = [...(categorySlugs ?? []), ...(categoryNames ?? [])].join(" ");
  return /bouquet/i.test(haystack);
}

export function isBouquetProduct(product: Pick<Product, "name" | "categorySlugs" | "categoryNames">): boolean {
  return isBouquetMeta(product.name, product.categorySlugs, (product as any).categoryNames);
}

export function isBouquetCartItem(item: CartItem): boolean {
  if (item.eligibleForLocalDelivery === true) return true;
  return isBouquetMeta(item.name, item.categorySlugs);
}

/**
 * A bouquet line item that has no customizations attached needs to be
 * configured on the PDP before checkout.
 */
export function bouquetNeedsCustomization(item: CartItem): boolean {
  // Only products that actually live in a bouquets CATEGORY require the
  // builder. Name-based matches (e.g. "… Balloon Bouquet" outside the
  // category) check out like any other product.
  const slugs = (item.categorySlugs ?? []).map((s) => String(s).toLowerCase());
  const inBouquetCategory = slugs.some((s) => s.includes("bouquet"));
  if (!inBouquetCategory) return false;
  return !item.customizations || item.customizations.length === 0;
}

export function cartHasUnconfiguredBouquet(items: CartItem[]): boolean {
  return items.some(bouquetNeedsCustomization);
}