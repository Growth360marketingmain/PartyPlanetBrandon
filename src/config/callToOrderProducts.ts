/**
 * Products that cannot be ordered online — Add to Cart is replaced
 * with a "Call to Order" button (tel: link) on the PDP and product cards.
 *
 * Maintained as a slug allow-list so we don't need a Woo round-trip.
 */
export const CALL_TO_ORDER_PHONE_DISPLAY = "(813) 324-7325";
export const CALL_TO_ORDER_PHONE_TEL = "tel:8133247325";

export const CALL_TO_ORDER_SLUGS: ReadonlySet<string> = new Set([
  "10-celebrate-love-bouquet-2",
  "11-deluxe-balloon-centerpiece-2",
  "12-standard-centerpiece-2",
  "14-gender-reveal-balloon",
  "4-picture-balloon-bouquet",
  "7-deluxe-mini-tower",
  "8-deluxe-birthday-package-2",
  "9-supreme-birthday-package",
]);

export function isCallToOrder(slug?: string | null): boolean {
  return !!slug && CALL_TO_ORDER_SLUGS.has(slug);
}