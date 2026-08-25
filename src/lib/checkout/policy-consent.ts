import type { CartItem } from "@/lib/woo/types";

/** Bump whenever the agreement wording below changes. Stored with every record. */
export const POLICY_VERSION = "2026-08-25.1";

export const POLICY_BULLETS = [
  "All balloon sales are final — no returns, refunds, or exchanges.",
  "Custom, personalized, and made-to-order items are final sale.",
  "All other items may be returned within 10 days of pickup, delivery, or receipt, unused and in original packaging.",
  "Balloons are not eligible for local delivery — pickup or shipping only.",
] as const;

/** The exact sentence the shopper agrees to. Recorded verbatim with each order. */
export const POLICY_AGREEMENT_TEXT = [
  "I have read and agree to Party Planet's Return & Refund Policy and Terms of Service.",
  "I understand that all balloon sales and custom/personalized items are FINAL — no returns, refunds, or exchanges —",
  "and that all other items may be returned within 10 days of pickup, delivery, or receipt, unused and in original packaging.",
].join(" ");

const FINAL_SALE_HINTS = [
  "balloon",
  "balloons",
  "latex",
  "mylar",
  "foil",
  "bouquet",
  "bouquets",
  "custom-printing",
  "custom",
  "personalized",
];

/** True when a cart line falls under the all-sales-final rule. */
export const isFinalSaleItem = (item: CartItem): boolean => {
  if (Array.isArray(item.customizations) && item.customizations.length > 0) return true;
  const haystack = [
    item.category ?? "",
    ...(item.categorySlugs ?? []),
    item.slug ?? "",
    item.name ?? "",
  ]
    .join(" ")
    .toLowerCase();
  return FINAL_SALE_HINTS.some((hint) => haystack.includes(hint));
};

export const finalSaleItems = (items: CartItem[]): CartItem[] => items.filter(isFinalSaleItem);

export interface PolicyConsentPayload {
  accepted: true;
  version: string;
  text: string;
  acceptedAt: string;
  userAgent?: string;
  finalSaleItems?: Array<{ productId: string; name: string; quantity: number }>;
}

export const buildPolicyConsent = (items: CartItem[]): PolicyConsentPayload => ({
  accepted: true,
  version: POLICY_VERSION,
  text: POLICY_AGREEMENT_TEXT,
  acceptedAt: new Date().toISOString(),
  userAgent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 400) : undefined,
  finalSaleItems: finalSaleItems(items).map((i) => ({
    productId: String(i.productId),
    name: i.name,
    quantity: i.quantity,
  })),
});
