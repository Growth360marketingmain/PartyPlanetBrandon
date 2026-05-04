/**
 * WooCommerce REST / Store API configuration.
 *
 * Set these env vars to point at your WordPress site:
 *   VITE_WOO_REST_URL          e.g. https://shop.example.com   (no trailing slash)
 *   VITE_WOO_CONSUMER_KEY      ck_xxx (only used server-side in production)
 *   VITE_WOO_CONSUMER_SECRET   cs_xxx
 *   VITE_WOO_CHECKOUT_URL      e.g. https://shop.example.com/checkout
 *
 * If unset, the app uses local placeholder data so everything stays browsable.
 */
// Staging WordPress site — read-only product pull only. No live URL anywhere.
const STAGING_BASE = "https://env-partyplanetbrandon-lovable.kinsta.cloud";
export const WOO_REST_URL: string =
  (import.meta.env.VITE_WOO_REST_URL as string | undefined) ?? STAGING_BASE;
export const WOO_CONSUMER_KEY: string | undefined = import.meta.env.VITE_WOO_CONSUMER_KEY;
export const WOO_CONSUMER_SECRET: string | undefined = import.meta.env.VITE_WOO_CONSUMER_SECRET;
export const WOO_CHECKOUT_URL: string =
  (import.meta.env.VITE_WOO_CHECKOUT_URL as string | undefined) ??
  `${STAGING_BASE}/checkout`;

export const isWooConfigured = (): boolean =>
  typeof WOO_REST_URL === "string" && WOO_REST_URL.length > 0;

/** Free shipping threshold (USD). */
export const FREE_SHIPPING_THRESHOLD = 50;

/** LocalStorage key for the cart. */
export const CART_STORAGE_KEY = "pp-cart-v1";