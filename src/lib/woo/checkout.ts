import { WOO_CHECKOUT_URL } from "./config";
import type { CartItem } from "./types";
import type { FulfillmentMethod } from "./fulfillment-store";

export interface CheckoutHandoffOpts {
  fulfillment?: FulfillmentMethod;
  zip?: string;
}

/**
 * Builds an external WooCommerce checkout URL handing off the cart line items.
 * Uses the standard `?add-to-cart=ID&quantity=N` query string Woo natively
 * understands. For multi-item handoff we encode a comma-separated list which
 * Woo's "Cart All In One For WooCommerce" plugin (or a small mu-plugin) can
 * parse — falls back to first item if you don't have that plugin installed.
 *
 * Optional fulfillment + zip are appended as query params so a small mu-plugin
 * can persist them as order meta (e.g. `_pp_fulfillment`, `_pp_delivery_zip`).
 */
export const buildWooCheckoutUrl = (
  items: CartItem[],
  opts: CheckoutHandoffOpts = {},
): string => {
  const base = WOO_CHECKOUT_URL;
  const url = new URL(base);
  if (items.length > 0) {
    // Prefer variation_id when present so Woo lands the customer on the correct
    // variant SKU/price. Falls back to the parent product id otherwise.
    const ids = items.map((i) => i.variationId || i.productId).join(",");
    const qtys = items.map((i) => i.quantity).join(",");
    url.searchParams.set("add-to-cart", ids);
    url.searchParams.set("quantity", qtys);
    // Also pass parent IDs explicitly for any plugin that expects them
    if (items.some((i) => i.variationId)) {
      url.searchParams.set(
        "variation_id",
        items.map((i) => i.variationId || "").join(","),
      );
    }
  }
  if (opts.fulfillment) url.searchParams.set("pp_fulfillment", opts.fulfillment);
  if (opts.zip) url.searchParams.set("pp_zip", opts.zip);
  return url.toString();
};