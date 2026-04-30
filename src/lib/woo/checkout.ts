import { WOO_CHECKOUT_URL } from "./config";
import type { CartItem } from "./types";

/**
 * Builds an external WooCommerce checkout URL handing off the cart line items.
 * Uses the standard `?add-to-cart=ID&quantity=N` query string Woo natively
 * understands. For multi-item handoff we encode a comma-separated list which
 * Woo's "Cart All In One For WooCommerce" plugin (or a small mu-plugin) can
 * parse — falls back to first item if you don't have that plugin installed.
 */
export const buildWooCheckoutUrl = (items: CartItem[]): string => {
  const base = WOO_CHECKOUT_URL ?? "https://example.com/checkout";
  if (items.length === 0) return base;
  const ids = items.map((i) => i.productId).join(",");
  const qtys = items.map((i) => i.quantity).join(",");
  const url = new URL(base);
  url.searchParams.set("add-to-cart", ids);
  url.searchParams.set("quantity", qtys);
  return url.toString();
};