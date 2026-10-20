import type { FacetConfig } from "@/lib/woo/useCategoryFacets";
import { mergeFacet, FACET_LABEL_OVERRIDES, BALLOON_TIER_ORDER } from "@/lib/shop/facet-normalize";

/**
 * Shared filter-panel preparation for Shop and Search.
 *
 * Responsibilities:
 *  - honour the curated per-category allowlist when one exists, and fall back
 *    to a data-driven list (any facet with real options) when it doesn't, so
 *    every listing — including /shop and /search — gets useful filters;
 *  - drop groups that can't actually narrow anything (0 or 1 option);
 *  - present the groups in one consistent, predictable order;
 *  - inject the synthetic "Availability" group.
 */

/** Facet keys in the order shoppers expect to see them. */
const FACET_ORDER = [
  "department",
  "price",
  "availability",
  "on_sale",
  "color_family",
  "color_exact",
  "size_group",
  "size_norm",
  "theme",
  "character_name",
  "license",
  "occasion",
  "holiday",
  "season",
  "product_type_norm",
  "balloon_type",
  "inflation_type",
  "shape",
  "finish",
  "material",
  "pack_count",
  "age_group",
  "audience_gender",
  "placement",
  "indoor_outdoor",
  "decade",
  "flavor",
  "dietary",
  "tags_norm",
  "brand",
] as const;

const ORDER_INDEX = new Map<string, number>(FACET_ORDER.map((k, i) => [k, i]));

/** Groups that stay visible even without a value list. */
const ALWAYS_KEEP = new Set(["price", "on_sale", "availability"]);

export const AVAILABILITY_FACET: FacetConfig = {
  facet_key: "availability",
  facet_label: "Availability",
  display: "availability",
  position: -2,
  options: {},
  values: [],
  range: null,
};

/** Groups opened by default so the most-used filters need no extra tap. */
export const DEFAULT_OPEN_FACETS = [
  "department",
  "price",
  "color_family",
  "size_norm",
  "size_group",
];

export function prepareFacets(
  facets: FacetConfig[],
  opts: {
    /** Curated allowlist, or null to allow every facet the data supports. */
    allowed?: Set<string> | null;
    /** Per-facet value allowlist lookup. */
    valueAllow?: (facetKey: string) => Set<string> | null;
    /** Per-facet value denylist lookup (lowercased values). */
    valueDeny?: (facetKey: string) => Set<string> | null;
    /** Per-facet preferred value order. */
    valuePriority?: (facetKey: string) => string[] | null;
    /** Add the synthetic availability group. */
    includeAvailability?: boolean;
  } = {},
): FacetConfig[] {
  const { allowed, valueAllow, valueDeny, valuePriority, includeAvailability = true } = opts;

  const prepared = facets
    .filter((f) => (allowed ? allowed.has(f.facet_key) : true))
    .map((f) => {
      const allow = valueAllow?.(f.facet_key);
      if (!allow || !Array.isArray(f.values)) return f;
      return { ...f, values: f.values.filter((v) => allow.has(v.value)) };
    })
    // Merge duplicate/plural spellings into one option per idea, drop the
    // values this category shouldn't offer, and order the useful ones first.
    .map((f) =>
      mergeFacet(f, {
        deny: valueDeny?.(f.facet_key) ?? null,
        priority:
          valuePriority?.(f.facet_key) ??
          (f.facet_key === "size_group" ? BALLOON_TIER_ORDER : null),
      }),
    )
    .map((f) => {
      const label = FACET_LABEL_OVERRIDES[f.facet_key];
      return label ? { ...f, facet_label: label } : f;
    })
    .filter((f) => {
      if (ALWAYS_KEEP.has(f.facet_key)) return true;
      // A single option can't narrow anything — it just adds noise.
      return Array.isArray(f.values) && f.values.length > 1;
    });

  const withAvailability = includeAvailability
    ? [...prepared, AVAILABILITY_FACET]
    : prepared;

  return withAvailability.sort((a, b) => {
    const ai = ORDER_INDEX.get(a.facet_key) ?? 900 + (a.position ?? 0);
    const bi = ORDER_INDEX.get(b.facet_key) ?? 900 + (b.position ?? 0);
    return ai - bi;
  });
}

/** Human label for a facet value (shared by chips and the sidebar). */
export function prettyFacetValue(raw: string): string {
  return raw.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
