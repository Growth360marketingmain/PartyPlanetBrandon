import type { CartItem } from "./types";
import { isMylarBalloon } from "./mylar";

/**
 * True when a cart line item is a mylar/foil balloon that hasn't had an
 * inflation choice attached yet. Mylar balloons must be flagged as either
 * "Inflated" or "Non-inflated" before checkout so the store team knows
 * whether to fill it with helium.
 */
export function mylarNeedsInflationChoice(item: CartItem): boolean {
  const isMylar = isMylarBalloon({
    name: item.name,
    categorySlugs: item.categorySlugs ?? [],
    categoryNames: [],
  });
  if (!isMylar) return false;
  const summary = (item.variantSummary ?? "").toLowerCase();
  return !summary.includes("inflated");
}

export function cartHasUnsetMylar(items: CartItem[]): boolean {
  return items.some(mylarNeedsInflationChoice);
}