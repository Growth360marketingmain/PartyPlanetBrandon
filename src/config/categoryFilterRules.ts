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
  | "tags_norm" | "decade";

/** Allowlist by deepest-leaf slug (Woo subcategory). */
const LEAF_RULES: Record<string, FacetKey[]> = {
  latex: ["color_family", "size_norm", "price"],
  "latex-balloons": ["color_family", "size_norm", "pack_count", "price"],
  mylar: ["size_group", "theme", "price"],
  "foil-mylar-balloons": ["color_family", "size_group", "size_norm", "material", "theme", "character_name", "price"],
  foil: ["size_group", "theme", "price"],
  "letter-balloons": ["color_family", "size_norm", "material", "occasion", "price"],
  "number-balloons": ["age_group", "color_family", "size_norm", "material", "occasion", "price"],
  "balloon-shapes": ["shape", "color_family", "size_norm", "occasion", "theme", "character_name", "price"],
  "shaped-balloons": ["shape", "color_family", "size_norm", "occasion", "theme", "character_name", "price"],
  "specialty-balloons": ["balloon_type", "color_family", "size_norm", "theme", "price"],
  "balloon-accessories": ["product_type_norm", "color_family", "balloon_type", "placement", "price"],
  "balloon-bouquets": ["occasion", "theme", "color_family", "character_name", "price"],
  bouquets: ["occasion", "theme", "color_family", "price"],
  "balloon-shapes-bouquet": ["occasion", "theme", "color_family", "price"],
  // Birthday leaves
  "character-birthday": ["character_name", "license", "age_group", "color_family", "product_type_norm", "price"],
  "licensed-character-themes": ["character_name", "license", "product_type_norm", "color_family", "audience_gender", "price"],
  "milestone-birthday": ["age_group", "color_family", "theme", "product_type_norm", "finish", "audience_gender", "price"],
  "milestone-birthdays": ["age_group", "color_family", "theme", "product_type_norm", "finish", "audience_gender", "price"],
  "kids-birthday": ["age_group", "character_name", "color_family", "theme", "product_type_norm", "price"],
  "adult-birthday": ["age_group", "color_family", "theme", "product_type_norm", "price"],
  // Graduation leaves (school children)
  "high-school-graduation": ["tags_norm", "color_family", "product_type_norm", "theme", "price"],
  "college-graduation": ["tags_norm", "color_family", "product_type_norm", "theme", "price"],
  // Tableware leaves
  plates: ["color_family", "material", "pack_count", "theme", "occasion", "finish", "price"],
  cups: ["color_family", "material", "pack_count", "theme", "occasion", "finish", "price"],
  napkins: ["color_family", "material", "pack_count", "theme", "occasion", "finish", "price"],
  cutlery: ["color_family", "pack_count", "material", "price"],
  forks: ["color_family", "pack_count", "material", "price"],
  knives: ["color_family", "pack_count", "material", "price"],
  spoons: ["color_family", "pack_count", "material", "price"],
  "table-covers": ["color_family", "material", "size_norm", "theme", "occasion", "price"],
  tablecovers: ["color_family", "material", "size_norm", "theme", "occasion", "price"],
  serveware: ["color_family", "material", "pack_count", "finish", "price"],
  "solid-color-tableware": ["color_family", "product_type_norm", "material", "size_norm", "pack_count", "finish", "price"],
  // Favors / gifts
  "party-favors": ["product_type_norm", "occasion", "theme", "color_family", "audience_gender", "pack_count", "price"],
  favors: ["product_type_norm", "occasion", "theme", "color_family", "audience_gender", "pack_count", "price"],
  "gift-bags": ["product_type_norm", "color_family", "occasion", "size_norm", "finish", "price"],
  "gift-wrap": ["product_type_norm", "color_family", "occasion", "size_norm", "finish", "price"],
  // Themes & Occasions leaves
  decades: ["tags_norm", "decade", "product_type_norm", "color_family", "finish", "audience_gender", "price"],
  sports: ["tags_norm", "product_type_norm", "color_family", "occasion", "theme", "price"],
  military: ["tags_norm", "product_type_norm", "color_family", "occasion", "price"],
  "baby-shower": ["product_type_norm", "audience_gender", "color_family", "theme", "material", "placement", "price"],
  bachelorette: ["product_type_norm", "color_family", "finish", "audience_gender", "placement", "price"],
  // Seasonal / holidays leaves
  halloween: [
    "product_type_norm", "age_group", "audience_gender", "size_norm",
    "character_name", "theme", "color_family", "price", "on_sale",
  ],
  christmas: ["product_type_norm", "theme", "color_family", "material", "finish", "placement", "price"],
  "valentines-day": ["product_type_norm", "theme", "color_family", "shape", "finish", "price"],
  "valentines": ["product_type_norm", "theme", "color_family", "shape", "finish", "price"],
  "new-years": ["product_type_norm", "color_family", "finish", "placement", "price"],
  "new-years-eve": ["product_type_norm", "color_family", "finish", "placement", "price"],
  easter: ["product_type_norm", "theme", "color_family", "material", "price"],
  thanksgiving: ["product_type_norm", "theme", "color_family", "material", "price"],
  "st-patricks-day": ["product_type_norm", "theme", "color_family", "material", "price"],
  "mardi-gras": ["product_type_norm", "theme", "color_family", "material", "price"],
  // Costume accessories leaves
  "costume-accessories": ["product_type_norm", "theme", "color_family", "audience_gender", "placement", "price"],
  wigs: ["color_family", "audience_gender", "theme", "price"],
  masks: ["theme", "character_name", "color_family", "audience_gender", "price"],
  hats: ["theme", "color_family", "audience_gender", "price"],
  makeup: ["color_family", "theme", "price"],
  "fx-makeup": ["theme", "color_family", "price"],
  "costume-props": ["theme", "color_family", "audience_gender", "price"],
};

/** Allowlist by editorial root (e.g. /shop/balloons, /shop/costumes). */
const ROOT_RULES: Record<string, FacetKey[]> = {
  balloons: ["balloon_type", "color_family", "size_group", "size_norm", "shape", "occasion", "theme", "character_name", "inflation_type", "price"],
  "balloon-bouquets": ["occasion", "theme", "color_family", "character_name", "price"],
  birthday: ["product_type_norm", "age_group", "theme", "character_name", "color_family", "audience_gender", "license", "price"],
  birthdays: ["product_type_norm", "age_group", "theme", "character_name", "color_family", "audience_gender", "license", "price"],
  graduation: ["tags_norm", "product_type_norm", "color_family", "theme", "price"],
  "seasonal-holiday": ["holiday", "product_type_norm", "color_family", "theme", "material", "occasion", "price"],
  seasonal: ["holiday", "product_type_norm", "color_family", "theme", "material", "occasion", "price"],
  holidays: ["holiday", "product_type_norm", "color_family", "theme", "material", "occasion", "price"],
  costumes: ["audience_gender", "size_norm", "theme", "occasion", "color_family", "character_name", "license", "age_group", "price"],
  "party-supplies": ["product_type_norm", "color_family", "occasion", "theme", "material", "pack_count", "finish", "price"],
  tableware: ["product_type_norm", "color_family", "material", "pack_count", "size_norm", "finish", "occasion", "price"],
  decor: ["product_type_norm", "color_family", "occasion", "theme", "material", "size_norm", "placement", "indoor_outdoor", "price"],
  decorations: ["product_type_norm", "color_family", "occasion", "theme", "material", "size_norm", "placement", "indoor_outdoor", "price"],
  candy: ["product_type_norm", "color_family", "flavor", "pack_count", "occasion", "theme", "price"],
  favors: ["product_type_norm", "color_family", "occasion", "theme", "audience_gender", "pack_count", "price"],
  "shop-by-color": ["color_family", "product_type_norm", "material", "pack_count", "finish", "occasion", "price"],
  "themes-occasions": ["occasion", "theme", "product_type_norm", "color_family", "audience_gender", "character_name", "license", "price"],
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
 *
 * Returns `null` when no curated rule matches. `null` means "no allowlist" —
 * the storefront then shows whatever filters the products in that list
 * actually support (see `prepareFacets`), instead of collapsing to the old
 * colour+price minimum, which made most categories and /shop look unfiltered.
 */
export function allowedFacetKeys(activePath: string[]): Set<string> | null {
  const leaf = activePath[activePath.length - 1];
  const root = activePath[0];
  const keys = LEAF_RULES[leaf] ?? ROOT_RULES[root];
  return keys ? new Set<string>(keys) : null;
}

/**
 * Values that must never show inside a seasonal/holiday category. Products get
 * tagged with several occasions in Woo, so a Halloween list would otherwise
 * offer "Birthday", "Christmas" or "Luau" as theme options.
 */
const OTHER_SEASON_VALUES = [
  "christmas", "xmas", "easter", "thanksgiving", "valentine", "valentines",
  "valentine's day", "st patrick", "st patrick's day", "st. patrick's day",
  "st patricks day", "new year", "new years", "new year's eve", "hanukkah",
  "fourth of july", "4th of july", "patriotic", "independence day",
  "mardi gras", "gasparilla", "cinco de mayo", "luau", "hawaiian", "tropical",
  "birthday", "baby shower", "gender reveal", "graduation", "wedding",
  "bridal shower", "bachelorette", "anniversary", "retirement",
  "back to school", "football", "sports", "mother's day", "father's day",
  "communion", "quinceanera", "fiesta",
];

const LEAF_FACET_VALUE_DENYLIST: Record<string, Partial<Record<FacetKey, string[]>>> = {
  halloween: {
    theme: OTHER_SEASON_VALUES,
    occasion: OTHER_SEASON_VALUES,
    holiday: OTHER_SEASON_VALUES,
    tags_norm: OTHER_SEASON_VALUES,
  },
};

/** Lowercased values to hide for this path + facet, or null. */
export function deniedFacetValues(
  activePath: string[],
  facetKey: string,
): Set<string> | null {
  const leaf = activePath[activePath.length - 1];
  const rules = leaf ? LEAF_FACET_VALUE_DENYLIST[leaf] : undefined;
  const list = rules?.[facetKey as FacetKey];
  return list ? new Set(list.map((v) => v.toLowerCase())) : null;
}

/** Kept for reference/back-compat: the old minimal fallback set. */
export const MINIMAL_FACET_KEYS: Set<string> = new Set(DEFAULT_RULES);
