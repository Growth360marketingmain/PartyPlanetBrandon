// Maps editorial (front-end) categories to one or more WooCommerce category
// slugs that should roll up into them. The mapping itself lives in
// `supabase/functions/_shared/editorialCategories.json` so that both the
// client and the woo-products edge function read from a single source of
// truth. Add new Woo subcategories there — never duplicate the list here.

import EDITORIAL_JSON from "../../supabase/functions/_shared/editorialCategories.json";

export type EditorialSlug =
  | "balloons"
  | "balloon-bouquets"
  | "birthday"
  | "graduation"
  | "costumes"
  | "costume-accessories"
  | "costume-outfits"
  | "kids-costumes"
  | "seasonal-holiday"
  | "party-supplies"
  | "themes-occasions"
  | "custom-printing"
  | "party-rentals"
  | "sale";

export const EDITORIAL_TO_WOO: Record<EditorialSlug, string[]> =
  EDITORIAL_JSON as Record<EditorialSlug, string[]>;

// Keyword fallback rules — applied ONLY to products that come back without
// any matching Woo category (i.e. Uncategorized). Conservative on purpose;
// we'd rather under-classify than mislabel.
export const KEYWORD_RULES: Array<{ editorial: EditorialSlug; patterns: RegExp[] }> = [
  {
    editorial: "balloons",
    patterns: [/\bballoon/i, /\bmylar\b/i, /\blatex\b/i, /\bfoil\b/i, /\bhelium\b/i, /\bbouquet/i],
  },
  {
    editorial: "costumes",
    patterns: [/\bcostume/i, /\bwig\b/i, /\bmask\b/i, /\bcape\b/i],
  },
  {
    editorial: "seasonal-holiday",
    patterns: [
      /\bhalloween/i,
      /\bchristmas\b/i,
      /\bxmas\b/i,
      /\beaster\b/i,
      /\bvalentine/i,
      /\b4th of july\b/i,
      /\bthanksgiving\b/i,
      /\bpumpkin\b/i,
      /\bsanta\b/i,
    ],
  },
  {
    editorial: "birthday",
    patterns: [/\bbirthday/i, /\bcake topper\b/i, /\bnumber candle/i],
  },
  {
    editorial: "party-supplies",
    patterns: [
      /\bplate(s)?\b/i,
      /\bnapkin/i,
      /\bcup(s)?\b/i,
      /\btableware/i,
      /\bfavor/i,
      /\bcandle/i,
      /\bcandy/i,
      /\bgift bag/i,
      /\bstreamer/i,
      /\bconfetti/i,
    ],
  },
  {
    editorial: "graduation",
    patterns: [
      /\bgraduation/i,
      /\bcommencement/i,
      /\bgrad\b/i,
    ],
  },
];

/** Resolve an editorial slug to its Woo alias list. */
export function resolveEditorialAliases(slug: string): string[] {
  return EDITORIAL_TO_WOO[slug as EditorialSlug] ?? [];
}

/** Classify a single product (by name + short description) using the fallback rules. */
export function classifyByKeywords(haystack: string): EditorialSlug | null {
  for (const { editorial, patterns } of KEYWORD_RULES) {
    if (patterns.some((re) => re.test(haystack))) return editorial;
  }
  return null;
}