// TEMPORARY one-time delivery exceptions approved by the owner.
// Remove the entry after the customer's order is placed.
export const DELIVERY_EXCEPTION_SLUGS = new Set<string>([
]);

export function hasDeliveryException(slug?: string | null): boolean {
  return !!slug && DELIVERY_EXCEPTION_SLUGS.has(slug);
}
