import type { CartItem } from "@/lib/woo/types";

/** Bump whenever the agreement wording below changes. Stored with every record. */
export const POLICY_VERSION = "2026-08-25.2";

export const POLICY_BULLETS = [
  "All balloon sales are final — no returns, refunds, or exchanges.",
  "Custom, personalized, and made-to-order items are final sale.",
  "Costumes, wigs, masks, props, animatronics, fog machines, fog juice, and fake blood are final sale.",
  "All other items may be returned within 10 days of pickup, delivery, or receipt, unused and in original packaging.",
  "Assembled bouquets offer scheduled local delivery or pickup, not shipping. Loose balloons are not eligible for local delivery.",
] as const;

/** The exact sentence the shopper agrees to. Recorded verbatim with each order. */
export const POLICY_AGREEMENT_TEXT = [
  "I have read and agree to Party Planet's Return & Refund Policy and Terms of Service.",
  "I understand that all balloon sales are FINAL, and that costumes, wigs, masks, props, animatronics,",
  "fog machines, fog juice, fake blood, and custom/personalized items are also FINAL — no returns, refunds, or exchanges —",
  "and that all other items may be returned within 10 days of pickup, delivery, or receipt, unused and in original packaging.",
].join(" ");

/**
 * Single source of truth for the all-sales-final rule. Matched against a
 * product's category slugs / path, slug, name and description.
 */
export const FINAL_SALE_PATTERNS: RegExp[] = [
  // Balloons & bouquets
  /\bballoons?\b/i,
  /\blatex\b/i,
  /\bmylar\b/i,
  /\bfoil\b/i,
  /\bbouquets?\b/i,
  // Custom / personalized
  /\bcustom(-|\s)?print/i,
  /\bcustom\b/i,
  /\bpersonali[sz]ed\b/i,
  /\bmonogram/i,
  /\bmade[-\s]to[-\s]order\b/i,
  // Costumes & dress-up
  /\bcostumes?\b/i,
  /\bwigs?\b/i,
  /\bmasks?\b/i,
  /\bmakeup\b/i,
  /\bface\s?paint/i,
  /\bfangs?\b/i,
  /\bcontact\s?lens(es)?\b/i,
  // Halloween props & effects
  /\banimatronics?\b/i,
  /\bprops?\b/i,
  /\bfog\s?machines?\b/i,
  /\bfog\s?juice\b/i,
  /\bfog\s?fluid\b/i,
  /\bhaze\s?machines?\b/i,
  /\bsmoke\s?machines?\b/i,
  /\b(fake|stage)\s?blood\b/i,
  /\bblood\b/i,
];

/** True when any product-ish text falls under the all-sales-final rule. */
export const isFinalSaleText = (text: string): boolean => {
  const haystack = (text ?? "").replace(/[-_/]+/g, " ");
  return FINAL_SALE_PATTERNS.some((re) => re.test(haystack));
};

/** True when a cart line falls under the all-sales-final rule. */
export const isFinalSaleItem = (item: CartItem): boolean => {
  if (Array.isArray(item.customizations) && item.customizations.length > 0) return true;
  const haystack = [
    item.category ?? "",
    ...(item.categorySlugs ?? []),
    item.slug ?? "",
    item.name ?? "",
  ].join(" ");
  return isFinalSaleText(haystack);
};

/** True when a storefront product falls under the all-sales-final rule. */
export const isFinalSaleProduct = (p: {
  name?: string;
  slug?: string;
  category?: string;
  categoryLabel?: string;
  categorySlugs?: string[];
  categoryPaths?: string[];
  shortDescription?: string;
}): boolean =>
  isFinalSaleText(
    [
      p.name ?? "",
      p.slug ?? "",
      p.category ?? "",
      p.categoryLabel ?? "",
      ...(p.categorySlugs ?? []),
      ...(p.categoryPaths ?? []),
      p.shortDescription ?? "",
    ].join(" "),
  );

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
