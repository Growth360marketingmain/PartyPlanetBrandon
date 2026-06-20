/**
 * Strict per-category filter allowlists.
 *
 * The category-facets edge function returns whatever the DB
 * `category_filter_config` table says. This file is the authoritative
 * front-end allowlist: any facet returned by the server that is NOT in the
 * matching allowlist below is hidden from the sidebar.
 *
 * Why both? DB config gives admins a knob; this file guarantees the storefront
 * never shows off-spec facets even if the DB drifts. Edit here when product
 * requirements change.
 */

export type FacetKey =
  | "price" | "on_sale"
  | "color_family" | "color_exact"
  | "size_norm" | "size_group"
  | "shape" | "finish" | "material" | "brand"
  | "theme" | "occasion" | "holiday" | "season"
  | "character_name" | "license"
  | "audience_gender" | "age_group"
  | "balloon_type" | "inflation_type"
  | "pack_count" | "flavor" | "dietary"
  | "product_type_norm" | "indoor_outdoor" | "placement"
  | "tags_norm";

/** Allowlist by deepest-leaf slug (Woo subcategory). */
const LEAF_RULES: Record<string, FacetKey[]> = {
  latex: ["color_family", "size_norm", "price"],
  "latex-balloons": ["color_family", "size_norm", "pack_count", "price"],
  mylar: ["size_group", "theme", "price"],
  "foil-mylar-balloons": ["color_family", "size_group", "size_norm", "material", "theme", "character_name", "price"],
  foil: ["size_group", "theme", "price"],
  "letter-balloons": ["color_family", "size_norm", "material", "price"],
  "number-balloons": ["color_family", "size_norm", "material", "price"],
  "balloon-shapes": ["shape", "color_family", "size_norm", "price"],
  "specialty-balloons": ["color_family", "size_norm", "theme", "price"],
  "balloon-bouquets": ["price"],
  bouquets: ["price"],
  "balloon-shapes-bouquet": ["price"],
  // Birthday leaves
  "character-birthday": ["character_name", "age_group", "color_family", "product_type_norm", "price"],
  "milestone-birthday": ["age_group", "color_family", "theme", "price"],
  "kids-birthday": ["age_group", "character_name", "color_family", "theme", "price"],
  "adult-birthday": ["age_group", "color_family", "theme", "price"],
  // Graduation leaves (school children)
  "high-school-graduation": ["tags_norm", "color_family", "product_type_norm", "price"],
  "college-graduation": ["tags_norm", "color_family", "product_type_norm", "price"],
  // Tableware leaves
  plates: ["color_family", "theme", "pack_count", "occasion", "price"],
  cups: ["color_family", "theme", "pack_count", "occasion", "price"],
  napkins: ["color_family", "theme", "pack_count", "occasion", "price"],
  forks: ["color_family", "pack_count", "material", "price"],
  knives: ["color_family", "pack_count", "material", "price"],
  spoons: ["color_family", "pack_count", "material", "price"],
  "table-covers": ["color_family", "theme", "size_norm", "material", "price"],
  // Themes & Occasions leaves
  decades: ["tags_norm", "audience_gender", "size_norm", "price"],
  sports: ["tags_norm", "color_family", "price"],
  military: ["tags_norm", "color_family", "price"],
  // Costume accessories leaves
  wigs: ["color_family", "audience_gender", "price"],
  masks: ["theme", "character_name", "price"],
  hats: ["theme", "color_family", "price"],
  makeup: ["color_family", "price"],
  "fx-makeup": ["theme", "price"],
  "costume-props": ["theme", "price"],
};

/** Allowlist by editorial root (e.g. /shop/balloons, /shop/costumes). */
const ROOT_RULES: Record<string, FacetKey[]> = {
  balloons: ["color_family", "balloon_type", "size_group", "size_norm", "price"],
  "balloon-bouquets": ["occasion", "theme", "color_family", "price"],
  birthday: ["product_type_norm", "character_name", "age_group", "color_family", "theme", "price"],
  graduation: ["product_type_norm", "tags_norm", "color_family", "theme", "price"],
  "seasonal-holiday": ["holiday", "product_type_norm", "color_family", "theme", "occasion", "price"],
  costumes: ["audience_gender", "age_group", "size_norm", "theme", "character_name", "license", "color_family", "price"],
  "party-supplies": ["product_type_norm", "color_family", "occasion", "theme", "pack_count", "material", "price"],
  tableware: ["product_type_norm", "color_family", "pack_count", "material", "occasion", "theme", "price"],
  decor: ["product_type_norm", "color_family", "occasion", "theme", "material", "size_norm", "placement", "indoor_outdoor", "price"],
  decorations: ["product_type_norm", "color_family", "occasion", "theme", "material", "size_norm", "placement", "indoor_outdoor", "price"],
  candy: ["product_type_norm", "color_family", "flavor", "pack_count", "occasion", "theme", "price"],
  favors: ["product_type_norm", "color_family", "flavor", "pack_count", "occasion", "theme", "price"],
  seasonal: ["holiday", "product_type_norm", "color_family", "theme", "occasion", "price"],
  holidays: ["holiday", "product_type_norm", "color_family", "theme", "occasion", "price"],
  "shop-by-color": ["product_type_norm", "color_family", "occasion", "theme", "price"],
  "themes-occasions": ["theme", "occasion", "character_name", "license", "color_family", "price"],
  birthdays: ["age_group", "audience_gender", "theme", "character_name", "color_family", "price"],
  // New hubs — start thin, expand as Woo attributes land.
  "custom-printing": ["product_type_norm", "color_family", "price"],
  "party-rentals": ["product_type_norm", "price"],
  sale: ["product_type_norm", "color_family", "theme", "occasion", "price"],
};

/** Fallback when nothing matches — keep it minimal so we never leak garbage. */
const DEFAULT_RULES: FacetKey[] = ["color_family", "price"];

/**
 * Per-leaf allowed *values* for specific facets. Any value the server returns
 * that isn't in this list is hidden. Use this when a category should only
 * surface a curated set of options (e.g. Latex sizes).
 */
const LEAF_FACET_VALUE_ALLOWLIST: Record<string, Partial<Record<FacetKey, string[]>>> = {
  latex: {
    size_norm: [
      "5 inch",
      "11 inch",
      "12 inch",
      "17 inch",
      "18 inch",
      "24 inch",
      "36 inch",
      "260Q",
    ],
  },
  "latex-balloons": {
    size_norm: [
      "5 inch",
      "11 inch",
      "12 inch",
      "17 inch",
      "18 inch",
      "24 inch",
      "36 inch",
      "260Q",
    ],
  },
  mylar: {
    size_group: ["Standard", "Super Shape", "Jumbo", "Jumbo Plus", "AirWalker / AirLoonz"],
  },
  "foil-mylar-balloons": {
    size_group: ["Standard", "Super Shape", "Jumbo", "Jumbo Plus", "AirWalker / AirLoonz"],
  },
  foil: {
    size_group: ["Standard", "Super Shape", "Jumbo", "Jumbo Plus", "AirWalker / AirLoonz"],
  },
};

export function allowedFacetValues(
  activePath: string[],
  facetKey: string,
): Set<string> | null {
  const leaf = activePath[activePath.length - 1];
  const rules = leaf ? LEAF_FACET_VALUE_ALLOWLIST[leaf] : undefined;
  const list = rules?.[facetKey as FacetKey];
  return list ? new Set(list) : null;
}

/**
 * Resolve the allowed facet keys for the current path.
 * `activePath` is the segments under /shop, e.g. ["balloons","latex"].
 */
export function allowedFacetKeys(activePath: string[]): Set<string> {
  const leaf = activePath[activePath.length - 1];
  const root = activePath[0];
  const keys = LEAF_RULES[leaf] ?? ROOT_RULES[root] ?? DEFAULT_RULES;
  return new Set<string>(keys);
}
