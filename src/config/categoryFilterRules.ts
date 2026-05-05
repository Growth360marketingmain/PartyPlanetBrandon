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
  latex: ["color_family", "color_exact", "size_norm", "price", "on_sale", "brand", "finish"],
  mylar: ["color_family", "size_norm", "shape", "theme", "occasion", "character_name", "license", "price", "on_sale"],
  foil: ["color_family", "size_norm", "shape", "theme", "occasion", "character_name", "license", "price", "on_sale"],
  "letter-balloons": ["color_family", "size_norm", "material", "price", "on_sale"],
  "number-balloons": ["color_family", "size_norm", "material", "price", "on_sale"],
  "balloon-bouquets": ["color_family", "theme", "occasion", "price", "on_sale"],
};

/** Allowlist by editorial root (e.g. /shop/balloons, /shop/costumes). */
const ROOT_RULES: Record<string, FacetKey[]> = {
  balloons: ["color_family", "balloon_type", "size_group", "size_norm", "price", "on_sale", "brand"],
  costumes: ["audience_gender", "age_group", "size_norm", "theme", "character_name", "license", "color_family", "price", "on_sale"],
  "party-supplies": ["product_type_norm", "color_family", "occasion", "theme", "pack_count", "material", "price", "on_sale"],
  tableware: ["product_type_norm", "color_family", "pack_count", "material", "occasion", "theme", "price", "on_sale"],
  decor: ["product_type_norm", "color_family", "occasion", "theme", "material", "size_norm", "placement", "indoor_outdoor", "price", "on_sale"],
  decorations: ["product_type_norm", "color_family", "occasion", "theme", "material", "size_norm", "placement", "indoor_outdoor", "price", "on_sale"],
  candy: ["product_type_norm", "color_family", "flavor", "pack_count", "occasion", "theme", "price", "on_sale"],
  favors: ["product_type_norm", "color_family", "flavor", "pack_count", "occasion", "theme", "price", "on_sale"],
  seasonal: ["holiday", "product_type_norm", "color_family", "theme", "occasion", "price", "on_sale"],
  holidays: ["holiday", "product_type_norm", "color_family", "theme", "occasion", "price", "on_sale"],
  "shop-by-color": ["product_type_norm", "color_exact", "color_family", "occasion", "theme", "price", "on_sale"],
  "themes-occasions": ["theme", "occasion", "character_name", "license", "color_family", "price", "on_sale"],
  birthdays: ["age_group", "audience_gender", "theme", "character_name", "color_family", "price", "on_sale"],
};

/** Fallback when nothing matches — keep it minimal so we never leak garbage. */
const DEFAULT_RULES: FacetKey[] = ["color_family", "price", "on_sale"];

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
