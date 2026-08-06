import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isCallToOrder } from "@/config/callToOrderProducts";

export type CustomizerOption = {
  value: string;
  label: string;
  priceDelta?: number;
  swatch?: string;
};

export type CustomizerField = {
  id: string;
  field_key: string;
  label: string;
  help_text: string | null;
  field_type: "select" | "multiselect" | "text" | "textarea" | "number" | "date" | "color";
  required: boolean;
  position: number;
  enabled: boolean;
  options: CustomizerOption[];
  config: { min?: number; max?: number; placeholder?: string; [k: string]: unknown };
};

/**
 * Universal bouquet customizer eligibility:
 *   - Product is in the "Balloon Bouquets" category, AND
 *   - Product is NOT on the Call-to-Order list (those have fixed designs).
 *
 * Explicit Woo signals (tag `customizable-bouquet` or attribute
 * `customizable_bouquet=true`) still force the customizer on, even outside
 * the bouquets category — useful for edge cases.
 */
export function isCustomizableBouquet(p: {
  slug?: string;
  category?: string;
  categoryLabel?: string;
  category_slugs?: string[];
  category_names?: string[];
  tags?: string[];
  tags_norm?: string[];
  attributes?: Record<string, unknown> | Array<{ name?: string; options?: string[]; slug?: string }>;
  full_payload?: any;
}): boolean {
  // Hard exclusion: Call-to-Order products never get the customizer.
  if (isCallToOrder(p.slug)) return false;

  const tagList = [
    ...(p.tags ?? []),
    ...(p.tags_norm ?? []),
    ...((p.full_payload?.tags ?? []) as Array<{ slug?: string; name?: string }>).flatMap((t) => [
      t.slug ?? "",
      t.name ?? "",
    ]),
  ].map((t) => String(t).toLowerCase());
  const hasCustomTag = tagList.some((t) => t === "customizable-bouquet" || t === "customizable bouquet");

  // Check Woo attributes (object form OR array form from full_payload)
  let hasCustomAttr = false;
  const attrs = p.attributes ?? p.full_payload?.attributes;
  if (Array.isArray(attrs)) {
    hasCustomAttr = attrs.some((a: any) => {
      const name = String(a?.name ?? a?.slug ?? "").toLowerCase().replace(/\s+/g, "_");
      const opts = (a?.options ?? []).map((o: any) => String(o).toLowerCase());
      return (
        (name === "customizable_bouquet" || name === "pa_customizable_bouquet") &&
        opts.some((o) => o === "true" || o === "yes" || o === "1")
      );
    });
  } else if (attrs && typeof attrs === "object") {
    const v = (attrs as any)["customizable_bouquet"] ?? (attrs as any)["pa_customizable_bouquet"];
    hasCustomAttr = String(v).toLowerCase() === "true" || v === true;
  }

  // Category membership is the gate: ONLY products that live in a bouquets
  // category can require customization. Anything outside it (even if tagged
  // or attributed as customizable) checks out as a plain product.
  const slugs = [
    ...(p.category_slugs ?? []),
    ...(p.full_payload?.categories ?? []).map((c: any) => String(c?.slug ?? "")),
  ].map((s) => String(s).toLowerCase());
  const names = [
    ...(p.category_names ?? []),
    p.category ?? "",
    p.categoryLabel ?? "",
    ...(p.full_payload?.categories ?? []).map((c: any) => String(c?.name ?? "")),
  ].map((n) => String(n).toLowerCase());

  const inBouquets =
    slugs.some((s) => s === "balloon-bouquets" || s === "bouquets" || s.includes("bouquet")) ||
    names.some((n) => n.includes("bouquet"));

  if (!inBouquets) return false;

  // In-category: tag/attribute flags confirm it; otherwise the universal
  // bouquet template applies to everything in the category.
  void hasCustomTag;
  void hasCustomAttr;
  return true;
}

export function useCustomizerFields() {
  const [fields, setFields] = useState<CustomizerField[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("bouquet_customizer_config")
        .select("*")
        .eq("enabled", true)
        .order("position", { ascending: true });
      setFields((data ?? []) as unknown as CustomizerField[]);
      setLoading(false);
    })();
  }, []);
  return { fields, loading };
}

export type CustomizerValues = Record<string, string | string[] | number | null>;

export function calcAddOnTotal(fields: CustomizerField[], values: CustomizerValues): number {
  let total = 0;
  for (const f of fields) {
    const v = values[f.field_key];
    if (v == null || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    const opts = f.options ?? [];
    if (Array.isArray(v)) {
      for (const choice of v) {
        const o = opts.find((x) => x.value === choice);
        if (o?.priceDelta) total += o.priceDelta;
      }
    } else if (typeof v === "string") {
      const o = opts.find((x) => x.value === v);
      if (o?.priceDelta) total += o.priceDelta;
    }
  }
  return total;
}

export function valuesToCartMeta(
  fields: CustomizerField[],
  values: CustomizerValues,
): Array<{ key: string; label: string; value: string; priceDelta?: number }> {
  const out: Array<{ key: string; label: string; value: string; priceDelta?: number }> = [];
  for (const f of fields) {
    const v = values[f.field_key];
    if (v == null || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    let display: string;
    let priceDelta = 0;
    if (Array.isArray(v)) {
      display = v
        .map((choice) => {
          const o = f.options.find((x) => x.value === choice);
          if (o?.priceDelta) priceDelta += o.priceDelta;
          return o?.label ?? choice;
        })
        .join(", ");
    } else if (typeof v === "string" && f.options.length > 0) {
      const o = f.options.find((x) => x.value === v);
      if (o?.priceDelta) priceDelta += o.priceDelta;
      display = o?.label ?? v;
    } else {
      display = String(v);
    }
    out.push({
      key: f.field_key,
      label: f.label,
      value: display,
      ...(priceDelta ? { priceDelta } : {}),
    });
  }
  return out;
}

export function validateRequired(
  fields: CustomizerField[],
  values: CustomizerValues,
): string[] {
  const missing: string[] = [];
  for (const f of fields) {
    if (!f.required) continue;
    const v = values[f.field_key];
    const empty =
      v == null ||
      v === "" ||
      (Array.isArray(v) && v.length === 0);
    if (empty) missing.push(f.label);
  }
  return missing;
}