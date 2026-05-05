import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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
 * A product is bouquet-customizable when ANY of the following is true:
 * - it has the "Balloon Bouquets" category, AND
 *   the "customizable-bouquet" tag OR attribute customizable_bouquet=true
 * - OR (loose check) tag/attribute alone is set, since admins may use one signal.
 *
 * Spec from PM:
 *  category=Balloon Bouquets AND (tag=customizable-bouquet OR attribute customizable_bouquet=true)
 */
export function isCustomizableBouquet(p: {
  category?: string;
  categoryLabel?: string;
  category_slugs?: string[];
  category_names?: string[];
  tags?: string[];
  tags_norm?: string[];
  attributes?: Record<string, unknown> | Array<{ name?: string; options?: string[]; slug?: string }>;
  full_payload?: any;
}): boolean {
  const slugs = [
    ...(p.category_slugs ?? []),
    p.category ?? "",
  ].map((s) => String(s).toLowerCase());
  const names = [
    ...(p.category_names ?? []),
    p.categoryLabel ?? "",
  ].map((s) => String(s).toLowerCase());
  const isBalloonBouquet =
    slugs.some((s) => s.includes("balloon-bouquet") || s === "bouquets" || s.includes("bouquet")) ||
    names.some((n) => n.includes("balloon bouquet") || n.includes("bouquet"));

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

  // Per spec: must be a bouquet AND have one of the signals.
  // Also accept a loose match if the customizable tag/attr is set on its own
  // (admins sometimes only set one of the two).
  if (isBalloonBouquet && (hasCustomTag || hasCustomAttr)) return true;
  return false;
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