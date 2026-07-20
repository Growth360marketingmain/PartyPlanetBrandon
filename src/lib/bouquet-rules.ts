import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type BouquetReview = {
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
};

export type BouquetRule = {
  id: string;
  woo_product_id: number;
  product_slug: string | null;
  allowed_slot_keys: string[];
  max_balloons: number | null;
  min_balloons: number | null;
  allowed_color_families: string[];
  allowed_balloon_types: string[];
  notes: string | null;
  bag_woo_product_id: number | null;
  bag_count: number;
  bag_unit_price: number;
  bag_required: boolean;
  topper_count: number;
  latex_count: number;
  weight_count: number;
  max_latex_colors: number;
  topper_woo_ids: number[];
  latex_woo_ids: number[];
  weight_woo_ids: number[];
  treatment_enabled: boolean;
  treatment_flat_price: number;
  treatment_per_balloon_price: number;
  treatment_label: string;
  treatment_helper: string;
  description_md: string | null;
  what_you_get: string[];
  reviews: BouquetReview[];
  content_status: "draft" | "approved";
  content_generated_at: string | null;
  enabled: boolean;
  template_slug: string | null;
  /** Star balloons (used by the Milestone bouquet). 0 = no star step. */
  star_count: number;
  star_woo_ids: number[];
  /** "single" picks all toppers in one modal; "sequential" gives one step per topper. */
  topper_pick_mode: "single" | "sequential";
  /** Optional per-pick labels for sequential mode (e.g. ["First number","Second number"]). */
  topper_pool_labels: string[];
  /** When true, the bag confirmation step renders and the bag price is added. */
  bag_included: boolean;
  /** Which fulfillment options the in-builder fulfillment step shows. */
  fulfillment_modes: ("pickup" | "delivery")[];
  /** When true, bouquet line items block shipping at the cart/checkout layer. */
  require_local_only: boolean;
  /** Live category sources for builder pools. */
  topper_category_slugs: string[];
  star_category_slugs: string[];
  weight_category_slugs: string[];
  /** Latex color choices shown as swatches (no quantity). */
  latex_color_families: string[];
  /** Live category sources for latex products. */
  latex_category_slugs: string[];
  /**
   * When true, the treatment step is pre-selected as "Hi-Float" and rendered
   * as read-only. Used for Hi-Float SKUs whose price already includes the
   * treatment. treatment_enabled must also be true, and
   * treatment_per_balloon_price should be 0 (Hi-Float cost is baked into
   * the SKU price, not added on top).
   */
  treatment_locked_on?: boolean;
};

function rowToRule(row: any): BouquetRule {
  return {
    id: row.id,
    woo_product_id: Number(row.woo_product_id),
    product_slug: row.product_slug ?? null,
    allowed_slot_keys: row.allowed_slot_keys ?? [],
    max_balloons: row.max_balloons ?? null,
    min_balloons: row.min_balloons ?? null,
    allowed_color_families: row.allowed_color_families ?? [],
    allowed_balloon_types: row.allowed_balloon_types ?? [],
    notes: row.notes ?? null,
    bag_woo_product_id: row.bag_woo_product_id ?? null,
    bag_count: Number(row.bag_count ?? 1),
    bag_unit_price: Number(row.bag_unit_price ?? 1),
    bag_required: row.bag_required ?? true,
    topper_count: Number(row.topper_count ?? 1),
    latex_count: Number(row.latex_count ?? 5),
    weight_count: Number(row.weight_count ?? 1),
    max_latex_colors: Number(row.max_latex_colors ?? 3),
    topper_woo_ids: Array.isArray(row.topper_woo_ids) ? row.topper_woo_ids.map(Number) : [],
    latex_woo_ids: Array.isArray(row.latex_woo_ids) ? row.latex_woo_ids.map(Number) : [],
    weight_woo_ids: Array.isArray(row.weight_woo_ids) ? row.weight_woo_ids.map(Number) : [],
    treatment_enabled: !!row.treatment_enabled,
    treatment_flat_price: Number(row.treatment_flat_price ?? 0),
    treatment_per_balloon_price: Number(row.treatment_per_balloon_price ?? 0),
    treatment_label: row.treatment_label ?? "Hi-Float treatment",
    treatment_helper: row.treatment_helper ?? "",
    description_md: row.description_md ?? null,
    what_you_get: Array.isArray(row.what_you_get) ? row.what_you_get : [],
    reviews: Array.isArray(row.reviews) ? row.reviews : [],
    content_status: row.content_status ?? "draft",
    content_generated_at: row.content_generated_at ?? null,
    enabled: !!row.enabled,
    template_slug: row.template_slug ?? null,
    star_count: Number(row.star_count ?? 0),
    star_woo_ids: Array.isArray(row.star_woo_ids) ? row.star_woo_ids.map(Number) : [],
    topper_pick_mode: row.topper_pick_mode === "sequential" ? "sequential" : "single",
    topper_pool_labels: Array.isArray(row.topper_pool_labels) ? row.topper_pool_labels.map(String) : [],
    bag_included: row.bag_included !== false && !!row.bag_woo_product_id,
    fulfillment_modes: Array.isArray(row.fulfillment_modes) && row.fulfillment_modes.length
      ? (row.fulfillment_modes as string[]).filter((m) => m === "pickup" || m === "delivery") as ("pickup" | "delivery")[]
      : ["pickup", "delivery"],
    require_local_only: row.require_local_only !== false,
    topper_category_slugs: Array.isArray(row.topper_category_slugs) ? row.topper_category_slugs.map(String) : [],
    star_category_slugs: Array.isArray(row.star_category_slugs) ? row.star_category_slugs.map(String) : [],
    weight_category_slugs: Array.isArray(row.weight_category_slugs) ? row.weight_category_slugs.map(String) : [],
    latex_color_families: Array.isArray(row.latex_color_families) ? row.latex_color_families.map(String) : [],
    latex_category_slugs: Array.isArray(row.latex_category_slugs) ? row.latex_category_slugs.map(String) : [],
    treatment_locked_on: !!row.treatment_locked_on,
  };
}

/**
 * LOCKED-IN #1 Standard Bouquet rule.
 * This is hardcoded so the Standard Bouquet configuration never drifts,
 * even if the database row is accidentally edited.
 */
export const STANDARD_BOUQUET_RULE: BouquetRule = {
  id: "153c77b4-89cd-4177-915e-057e030b2ef5",
  woo_product_id: 44049,
  product_slug: "1-standard-bouquet-2",
  template_slug: "standard-bouquet",
  allowed_slot_keys: ["topper", "latex", "weight", "bag"],
  max_balloons: null,
  min_balloons: null,
  allowed_color_families: [],
  allowed_balloon_types: [],
  notes: null,
  bag_woo_product_id: 53445,
  bag_count: 1,
  bag_unit_price: 1,
  bag_required: true,
  topper_count: 1,
  latex_count: 5,
  weight_count: 1,
  max_latex_colors: 3,
  topper_woo_ids: [
    60937, 61028, 41206, 60808, 41021, 40964, 60851, 40933, 40567, 41087,
    40589, 41129, 61023, 40814, 41178, 40631, 40591, 40536, 41190, 40681,
    40816, 40946, 40524, 40707, 41317, 40626, 40594, 40803, 40835, 40997,
    60815, 41135, 40733, 41070, 40742, 41311, 41299, 43809,
  ],
  latex_woo_ids: [
    45171, 45150, 45141, 45164, 53403, 45139, 53399, 45169, 53395, 45166,
    53387, 45137, 45148, 53397, 45152, 53405, 53411, 53409, 53413, 53393,
    45160, 45162, 45154, 45156, 45158, 45173, 53401, 45135, 53385, 53391,
    53389,
  ],
  weight_woo_ids: [
    40731, 60943, 38842, 40314, 39170, 38415, 41200, 39383, 41227, 40942,
    40817, 40295, 40065, 39393, 40370, 38625, 38112, 39447, 40279,
  ],
  treatment_enabled: true,
  treatment_flat_price: 0,
  treatment_per_balloon_price: 0.6,
  treatment_label: "Hi-Float treatment",
  treatment_helper: "Treated balloons stay afloat up to 3 days. Untreated last 6–8 hours.",
  description_md:
    "The Standard Bouquet is our most popular choice for making a statement without overwhelming the room. We anchor a high-quality, themed foil balloon atop a sturdy base of hand-inflated latex rounds. This construction ensures your arrangement stays upright and vibrant throughout the entire celebration, unlike grocery store helium bundles that tend to drift or tangle.\n\nEach bouquet is built by hand in our South Tampa shop using professional-grade materials designed for longevity. The weighted base makes it easy to place on gift tables, entryways, or as a centerpiece. Our team coordinates colors and textures to match your specific theme, providing a custom look that serves as the perfect backdrop for photos. It is a reliable, cheerful addition to any gathering.",
  what_you_get: [
    "One large themed foil balloon topper",
    "Hand-built latex balloon base",
    "Color-coordinated accent ribbons",
    "Internal weights for stability",
    "Professional-grade long-lasting materials",
  ],
  reviews: [
    {
      author: "Brenda M.",
      body: "Ordered this for my son's birthday at the park and it held up great even in the humidity. We picked it up from the shop in under five minutes.",
      date: "2023-11-12",
      rating: 5,
      title: "Perfect for South Tampa humidity",
    },
    {
      author: "Chris L.",
      body: "The colors were spot on for our graduation party. Much sturdier than expected and lasted for days after the event.",
      date: "2024-02-05",
      rating: 4,
      title: "Solid table centerpiece",
    },
    {
      author: "Jessica R.",
      body: "I loved not having to worry about helium tanks. This was ready right on time for my daughter's dance recital.",
      date: "2024-05-20",
      rating: 5,
      title: "Stress-free pickup",
    },
  ],
  content_status: "approved",
  content_generated_at: "2026-05-05T22:37:58.236Z",
  enabled: true,
  star_count: 0,
  star_woo_ids: [],
  topper_pick_mode: "single",
  topper_pool_labels: [],
  bag_included: true,
  fulfillment_modes: ["pickup", "delivery"],
  require_local_only: true,
  topper_category_slugs: ["standard", "standard-bouquet-toppers"],
  star_category_slugs: [],
  weight_category_slugs: ["balloon-weights"],
  latex_color_families: [
    "White", "Ivory", "Black", "Red", "Pink", "Hot Pink", "Orange",
    "Yellow", "Gold", "Green", "Mint", "Teal", "Blue", "Navy", "Purple",
    "Lavender", "Silver", "Rose Gold",
  ],
  latex_category_slugs: ["11-inch"],
};

/**
 * LOCKED-IN #2 Deluxe Occasion Bouquet rule.
 * Hardcoded so config never drifts from database edits.
 */
export const DELUXE_BOUQUET_RULE: BouquetRule = {
  id: "3f685105-5ebe-40aa-9712-3b450e9f9f8d",
  woo_product_id: 43786,
  product_slug: "2-deluxe-occasion-bouquet",
  template_slug: "super-or-number-bouquet",
  allowed_slot_keys: ["topper", "latex", "weight", "bag"],
  max_balloons: null,
  min_balloons: null,
  allowed_color_families: [],
  allowed_balloon_types: [],
  notes: null,
  bag_woo_product_id: 53445,
  bag_count: 1,
  bag_unit_price: 1,
  bag_required: true,
  topper_count: 1,
  latex_count: 6,
  weight_count: 1,
  max_latex_colors: 3,
  topper_woo_ids: [
    41098, 40981, 40969, 40812, 40664, 40303, 39194, 39700, 39509, 39484,
    39211, 38504, 38058, 37684, 44458, 44456, 44460, 44462, 44448, 44452,
    44142, 44144, 44150, 44136, 44152, 44140, 44138, 44134, 44148, 44146,
    44196, 44132, 40753, 44260, 44444, 44422, 44410, 44324, 44292, 62702,
    39703, 44164,
  ],
  latex_woo_ids: [
    45171, 45150, 45141, 45164, 53403, 45139, 53399, 45169, 53395, 45166,
    53387, 45137, 45148, 53397, 45152, 53405, 53411, 53409, 53413, 53393,
    45160, 45162, 45154, 45156, 45158, 45173, 53401, 45135, 53385, 53391,
    53389,
  ],
  weight_woo_ids: [
    40731, 60943, 38842, 40314, 39170, 38415, 41200, 39383, 41227, 40942,
    40817, 40295, 40065, 39393, 40370, 38625, 38112, 39447, 40279,
  ],
  treatment_enabled: true,
  treatment_flat_price: 0,
  treatment_per_balloon_price: 0.6,
  treatment_label: "Hi-Float treatment",
  treatment_helper: "Treated balloons stay afloat up to 3 days. Untreated last 6–8 hours.",
  description_md: null,
  what_you_get: [],
  reviews: [],
  content_status: "approved",
  content_generated_at: null,
  enabled: true,
  star_count: 0,
  star_woo_ids: [],
  topper_pick_mode: "single",
  topper_pool_labels: ["Super shape"],
  bag_included: true,
  fulfillment_modes: ["pickup", "delivery"],
  require_local_only: true,
  topper_category_slugs: ["super-shape", "number-balloons"],
  star_category_slugs: [],
  weight_category_slugs: ["balloon-weights"],
  latex_color_families: [
    "White", "Ivory", "Black", "Red", "Pink", "Hot Pink", "Orange",
    "Yellow", "Gold", "Green", "Mint", "Teal", "Blue", "Navy", "Purple",
    "Lavender", "Silver", "Rose Gold",
  ],
  latex_category_slugs: ["11-inch"],
};

const LOCKED_RULES: Record<number, BouquetRule> = {
  [STANDARD_BOUQUET_RULE.woo_product_id]: STANDARD_BOUQUET_RULE,
  [DELUXE_BOUQUET_RULE.woo_product_id]: DELUXE_BOUQUET_RULE,
  // Latex-only bouquets (#15–#22). Registered further below after the factory
  // that builds each rule, since ES module hoisting only lifts declarations.
};

/* ─────────────────  Mylar / number / super-shape bouquets  ───────────────── */

type MenuBouquetSpec = {
  id: string;
  woo_product_id: number;
  product_slug: string;
  /** Topper pool category slug(s). Empty => no topper step. */
  topper_slugs?: string[];
  topper_count?: number;
  topper_labels?: string[];
  /** "Star" step doubles as a grouped-qty mylar picker when star_slugs=['mylar']. */
  star_slugs?: string[];
  star_count?: number;
  latex_count?: number;
  weight_count?: number;
  /** Force treatment step off (e.g. bouquets with no latex). */
  treatment_enabled?: boolean;
};

function makeMenuBouquetRule(spec: MenuBouquetSpec): BouquetRule {
  const topperCount = spec.topper_count ?? 0;
  const starCount = spec.star_count ?? 0;
  const latexCount = spec.latex_count ?? 0;
  const weightCount = spec.weight_count ?? 1;
  const treatmentEnabled = spec.treatment_enabled ?? latexCount > 0;
  const sequential = topperCount > 1;
  return {
    id: spec.id,
    woo_product_id: spec.woo_product_id,
    product_slug: spec.product_slug,
    template_slug: null,
    allowed_slot_keys: [
      ...(topperCount ? ["topper"] : []),
      ...(starCount ? ["star"] : []),
      ...(latexCount ? ["latex"] : []),
      "weight",
      "bag",
    ],
    max_balloons: null,
    min_balloons: null,
    allowed_color_families: [],
    allowed_balloon_types: [],
    notes: null,
    bag_woo_product_id: 53445,
    bag_count: 1,
    bag_unit_price: 1,
    bag_required: true,
    topper_count: topperCount,
    latex_count: latexCount,
    weight_count: weightCount,
    max_latex_colors: 3,
    topper_woo_ids: [],
    latex_woo_ids: STANDARD_BOUQUET_RULE.latex_woo_ids,
    weight_woo_ids: STANDARD_BOUQUET_RULE.weight_woo_ids,
    treatment_enabled: treatmentEnabled,
    treatment_flat_price: 0,
    treatment_per_balloon_price: treatmentEnabled ? 0.6 : 0,
    treatment_label: "Hi-Float treatment",
    treatment_helper: "Treated balloons stay afloat up to 3 days. Untreated last 6–8 hours.",
    description_md: null,
    what_you_get: [],
    reviews: [],
    content_status: "approved",
    content_generated_at: null,
    enabled: true,
    star_count: starCount,
    star_woo_ids: [],
    topper_pick_mode: sequential ? "sequential" : "single",
    topper_pool_labels: spec.topper_labels ?? [],
    bag_included: true,
    fulfillment_modes: ["pickup", "delivery"],
    require_local_only: true,
    topper_category_slugs: spec.topper_slugs ?? [],
    star_category_slugs: spec.star_slugs ?? [],
    weight_category_slugs: ["balloon-weights"],
    latex_color_families: STANDARD_BOUQUET_RULE.latex_color_families,
    latex_category_slugs: latexCount > 0 ? ["11-inch"] : [],
  };
}

/** #3 Special Occasion — 2 sequential supershape toppers + 8 latex + weight + bag. */
export const SPECIAL_OCCASION_BOUQUET_RULE: BouquetRule = makeMenuBouquetRule({
  id: "menu-3-special-occasion",
  woo_product_id: 44056,
  product_slug: "3-special-occasion-bouquet",
  topper_slugs: ["super-shape"],
  topper_count: 2,
  topper_labels: ["Super shape #1", "Super shape #2"],
  latex_count: 8,
});

/** #5 Milestone — 2 sequential number toppers + 2 star mylars + 8 latex + weight + bag. */
export const MILESTONE_BOUQUET_RULE: BouquetRule = makeMenuBouquetRule({
  id: "menu-5-milestone",
  woo_product_id: 44068,
  product_slug: "5-milestone-bouquet",
  topper_slugs: ["number-balloons"],
  topper_count: 2,
  topper_labels: ["Number #1", "Number #2"],
  star_slugs: ["star"],
  star_count: 2,
  latex_count: 8,
});

/** #6 Golden Age — 2 sequential number toppers + 8 mylars (grouped-qty) + weight + bag. No latex. */
export const GOLDEN_AGE_BOUQUET_RULE: BouquetRule = makeMenuBouquetRule({
  id: "menu-6-golden-age",
  woo_product_id: 44072,
  product_slug: "6-golden-age-bouquet",
  topper_slugs: ["number-balloons"],
  topper_count: 2,
  topper_labels: ["Number #1", "Number #2"],
  star_slugs: ["mylar"],
  star_count: 8,
  latex_count: 0,
  treatment_enabled: false,
});

/** #25 Big Day Mylar Bundle — 25 mylars (grouped-qty) + 2 weights + bag. */
export const BIG_DAY_MYLAR_BOUQUET_RULE: BouquetRule = makeMenuBouquetRule({
  id: "menu-25-big-day-mylar",
  woo_product_id: 44081,
  product_slug: "25-big-day-latex-bundle",
  star_slugs: ["mylar"],
  star_count: 25,
  latex_count: 0,
  weight_count: 2,
  treatment_enabled: false,
});

LOCKED_RULES[SPECIAL_OCCASION_BOUQUET_RULE.woo_product_id] = SPECIAL_OCCASION_BOUQUET_RULE;
LOCKED_RULES[MILESTONE_BOUQUET_RULE.woo_product_id] = MILESTONE_BOUQUET_RULE;
LOCKED_RULES[GOLDEN_AGE_BOUQUET_RULE.woo_product_id] = GOLDEN_AGE_BOUQUET_RULE;
LOCKED_RULES[BIG_DAY_MYLAR_BOUQUET_RULE.woo_product_id] = BIG_DAY_MYLAR_BOUQUET_RULE;

/**
 * LOCKED-IN latex-only bouquets (#15 – #22).
 *
 * These SKUs share one config:
 *   • No topper, no star, no mylar, no number balloon
 *   • N latex balloons (varies per SKU) picked from up to 3 colors
 *   • Balloon weight required (1 pick)
 *   • Transport bag included automatically
 *   • Treatment step required: "No Treatment" or "Add Hi-Float Treatment"
 *   • Pickup only — no local delivery (follows the balloon-only rule)
 *
 * Only latex_count, woo_product_id, product_slug, id vary between rules.
 */
type LatexOnlyRuleSpec = {
  id: string;
  woo_product_id: number;
  product_slug: string;
  latex_count: number;
  /** Defaults to 1. #24 Big Day Latex Bundle requires 2 weights. */
  weight_count?: number;
  /**
   * When true, the treatment step is pre-selected as "Hi-Float" and rendered
   * as read-only. Used for the Hi-Float SKUs whose price already includes
   * the treatment cost.
   */
  treatment_locked_on?: boolean;
};

function makeLatexOnlyBouquetRule(spec: LatexOnlyRuleSpec): BouquetRule {
  return {
    id: spec.id,
    woo_product_id: spec.woo_product_id,
    product_slug: spec.product_slug,
    template_slug: null,
    allowed_slot_keys: ["latex", "weight", "bag"],
    max_balloons: null,
    min_balloons: null,
    allowed_color_families: [],
    allowed_balloon_types: ["latex"],
    notes: null,
    bag_woo_product_id: 53445,
    bag_count: 1,
    bag_unit_price: 1,
    bag_required: true,
    topper_count: 0,
    latex_count: spec.latex_count,
    weight_count: spec.weight_count ?? 1,
    max_latex_colors: 3,
    topper_woo_ids: [],
    latex_woo_ids: STANDARD_BOUQUET_RULE.latex_woo_ids,
    weight_woo_ids: STANDARD_BOUQUET_RULE.weight_woo_ids,
    treatment_enabled: true,
    treatment_flat_price: 0,
    // Hi-Float SKUs bake the treatment cost into the SKU price already, so
    // the in-builder surcharge is $0.
    treatment_per_balloon_price: spec.treatment_locked_on ? 0 : 0.6,
    treatment_label: "Hi-Float treatment",
    treatment_helper: "Hi-Float helps latex balloons last longer — up to 3 days vs 6–8 hours.",
    treatment_locked_on: !!spec.treatment_locked_on,
    description_md: null,
    what_you_get: [
      `${spec.latex_count} hand-inflated 11" latex balloons (up to 3 colors)`,
      spec.weight_count && spec.weight_count > 1
        ? `${spec.weight_count} balloon weights to anchor the bouquet`
        : "Balloon weight to anchor the bouquet",
      "Balloon transportation bag (included automatically)",
      spec.treatment_locked_on
        ? "Hi-Float treatment included (floats up to 3 days)"
        : "Optional Hi-Float treatment for longer float time",
    ],
    reviews: [],
    content_status: "approved",
    content_generated_at: null,
    enabled: true,
    star_count: 0,
    star_woo_ids: [],
    topper_pick_mode: "single",
    topper_pool_labels: [],
    bag_included: true,
    // Latex balloon bouquets are pickup-only per store policy (no local delivery).
    fulfillment_modes: ["pickup"],
    require_local_only: true,
    topper_category_slugs: [],
    star_category_slugs: [],
    weight_category_slugs: ["balloon-weights"],
    latex_color_families: [
      "White", "Ivory", "Black", "Red", "Pink", "Hot Pink", "Orange",
      "Yellow", "Gold", "Green", "Mint", "Teal", "Blue", "Navy", "Purple",
      "Lavender", "Silver", "Rose Gold",
    ],
    latex_category_slugs: ["11-inch"],
  };
}

const LATEX_ONLY_BOUQUET_SPECS: LatexOnlyRuleSpec[] = [
  { id: "latex-only-15-table-d",   woo_product_id: 67431, product_slug: "15-table-bouquet-d",                    latex_count: 3  },
  { id: "latex-only-16-floor-d",   woo_product_id: 67439, product_slug: "16-floor-bouquet-d",                    latex_count: 4  },
  { id: "latex-only-17-table-c",   woo_product_id: 67443, product_slug: "17-table-bouquet-c",                    latex_count: 5  },
  { id: "latex-only-18-table-a",   woo_product_id: 67441, product_slug: "18-table-bouquet-a",                    latex_count: 6  },
  { id: "latex-only-19-floor-c",   woo_product_id: 67433, product_slug: "19-floor-bouquet-c",                    latex_count: 7  },
  { id: "latex-only-20-floor-a",   woo_product_id: 67437, product_slug: "20-floor-bouquet-a",                    latex_count: 10 },
  { id: "latex-only-21-floor-b",   woo_product_id: 67435, product_slug: "21-floor-bouquet-b",                    latex_count: 11 },
  { id: "latex-only-22-dozen",     woo_product_id: 66051, product_slug: "22-standard-dozen-latex-balloon-deal",  latex_count: 12 },

  // #22 Standard half dozen + Hi-Float variants
  { id: "latex-only-22-half-dozen",         woo_product_id: 66053, product_slug: "22-standard-half-dozen-latex-balloon-deal",           latex_count: 6  },
  { id: "latex-only-22-half-dozen-hf",      woo_product_id: 66055, product_slug: "22-standard-half-dozen-latex-balloon-deal-hi-float", latex_count: 6,  treatment_locked_on: true },
  { id: "latex-only-22-dozen-hf",           woo_product_id: 66057, product_slug: "22-standard-dozen-latex-balloon-deal-hi-float",      latex_count: 12, treatment_locked_on: true },

  // #23 Premium (dozen + half dozen + Hi-Float variants)
  { id: "latex-only-23-premium-dozen",      woo_product_id: 66043, product_slug: "23-premium-dozen-latex-balloon-deal",                 latex_count: 12 },
  { id: "latex-only-23-premium-half",       woo_product_id: 66045, product_slug: "23-premium-half-dozen-latex-balloon-deal",            latex_count: 6  },
  { id: "latex-only-23-premium-dozen-hf",   woo_product_id: 66047, product_slug: "23-premium-dozen-latex-balloon-deal-hi-float",       latex_count: 12, treatment_locked_on: true },
  { id: "latex-only-23-premium-half-hf",    woo_product_id: 66049, product_slug: "23-premium-half-dozen-latex-balloon-deal-hi-float",  latex_count: 6,  treatment_locked_on: true },

  // #24 Big Day Latex Bundle — 25 latex + 2 weights
  { id: "latex-only-24-big-day",            woo_product_id: 44070, product_slug: "24-big-day-latex-bundle-2",                            latex_count: 25, weight_count: 2 },

  // #25 Big Day Mylar Bundle — configured as a latex bouquet per store owner:
  // 25 latex + 2 weights + bag + optional Hi-Float, up to 3 colors.
  { id: "latex-only-25-big-day-mylar",      woo_product_id: 44081, product_slug: "25-big-day-latex-bundle",                              latex_count: 25, weight_count: 2 },
];

for (const spec of LATEX_ONLY_BOUQUET_SPECS) {
  LOCKED_RULES[spec.woo_product_id] = makeLatexOnlyBouquetRule(spec);
}

/** Fetch rules for a single product by woo_id. */
export function useBouquetRule(wooProductId: number | undefined) {
  const [rule, setRule] = useState<BouquetRule | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!wooProductId) {
      setRule(null);
      return;
    }
    // LOCKED-IN bouquets bypass the database so their config cannot drift.
    const locked = LOCKED_RULES[wooProductId];
    if (locked) {
      setRule(locked);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data } = await supabase
        .from("bouquet_rules")
        .select("*")
        .eq("woo_product_id", wooProductId)
        .maybeSingle();
      if (cancelled) return;
      setRule(data ? rowToRule(data) : null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [wooProductId]);

  return { rule, loading };
}

/** Compute add-on totals from a rule + a treatment toggle + balloon count. */
export function calcBouquetExtras(
  rule: BouquetRule | null,
  opts: { treatmentOn: boolean; balloonCount: number; bagUnitPrice?: number },
) {
  if (!rule) return { bagTotal: 0, treatmentTotal: 0, total: 0 };
  const bagUnit = opts.bagUnitPrice ?? 1;
  const bagTotal = rule.bag_woo_product_id ? bagUnit * rule.bag_count : 0;
  const treatmentTotal =
    opts.treatmentOn && rule.treatment_enabled
      ? rule.treatment_flat_price + rule.treatment_per_balloon_price * Math.max(0, opts.balloonCount)
      : 0;
  return { bagTotal, treatmentTotal, total: bagTotal + treatmentTotal };
}
