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
  };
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