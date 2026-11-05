// TEMPORARY one-time delivery exceptions approved by the owner.
// Remove the entry after the customer's order is placed.
export const DELIVERY_EXCEPTION_SLUGS = new Set<string>([
  "34-blue-number-2-foil-balloon", // SKU 810057950216 — one-time customer exception (Nov 2026)
]);

export function hasDeliveryException(slug?: string | null): boolean {
  return !!slug && DELIVERY_EXCEPTION_SLUGS.has(slug);
}
