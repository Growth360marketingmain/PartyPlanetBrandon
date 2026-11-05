import { isMylarBalloon } from "@/lib/woo";
import { isBouquetProduct } from "@/lib/woo/bouquet-helpers";
import type { Product } from "@/lib/woo";

/** Short label telling shoppers how an item can reach them. Display only. */
export function fulfillmentBadge(p: Pick<Product, "name" | "categorySlugs" | "categoryNames">): string {
  if (isBouquetProduct(p)) return "Local delivery & pickup";
  if (isMylarBalloon(p as never)) return "Ships flat · pickup inflated";
  return "Ships nationwide";
}
