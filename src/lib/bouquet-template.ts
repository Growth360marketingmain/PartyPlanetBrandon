import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { SteppedSelection } from "@/components/shop/pdp/SteppedBouquetBuilder";

export type SlotAccepts = "topper" | "latex" | "weight" | "foil_side";
export type ClipShape = "circle" | "ellipse" | "rounded" | null;

export type BouquetSlot = {
  id: string;
  slot_key: string;
  accepts: SlotAccepts;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  z_index: number;
  clip_shape: ClipShape;
  position: number;
  mask_rx_pct: number;
  mask_ry_pct: number;
  mask_cx_pct: number;
  mask_cy_pct: number;
  mask_rotation: number;
};

export type BouquetTemplate = {
  id: string;
  slug: string;
  name: string;
  base_image_url: string;
  overlay_image_url: string | null;
  canvas_w: number;
  canvas_h: number;
  slots: BouquetSlot[];
};

/** Load a template + slots by slug. Returns null if slug is empty/missing. */
export function useBouquetTemplate(slug: string | null | undefined) {
  const [template, setTemplate] = useState<BouquetTemplate | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) {
      setTemplate(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data: tpl } = await supabase
        .from("bouquet_templates")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!tpl) {
        if (!cancelled) {
          setTemplate(null);
          setLoading(false);
        }
        return;
      }
      const { data: slots } = await supabase
        .from("bouquet_template_slots")
        .select("*")
        .eq("template_id", tpl.id)
        .order("position", { ascending: true });
      if (cancelled) return;
      setTemplate({
        id: tpl.id,
        slug: tpl.slug,
        name: tpl.name,
        base_image_url: tpl.base_image_url,
        overlay_image_url: (tpl as any).overlay_image_url ?? null,
        canvas_w: tpl.canvas_w,
        canvas_h: tpl.canvas_h,
        slots: (slots ?? []).map((s: any) => ({
          id: s.id,
          slot_key: s.slot_key,
          accepts: s.accepts,
          x: s.x,
          y: s.y,
          w: s.w,
          h: s.h,
          rotation: Number(s.rotation ?? 0),
          z_index: s.z_index ?? 0,
          clip_shape: (s.clip_shape ?? null) as ClipShape,
          position: s.position ?? 0,
          mask_rx_pct: Number(s.mask_rx_pct ?? 50),
          mask_ry_pct: Number(s.mask_ry_pct ?? 50),
          mask_cx_pct: Number(s.mask_cx_pct ?? 50),
          mask_cy_pct: Number(s.mask_cy_pct ?? 50),
          mask_rotation: Number(s.mask_rotation ?? 0),
        })),
      });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { template, loading };
}

export type FilledSlot = {
  slot: BouquetSlot;
  assetUrl: string | null;
  assetName: string;
};

/**
 * Map the customer's selection onto the template's slots.
 * - Topper slots fill from selection.topper in order.
 * - Latex slots fill from selection.latex (already expanded by quantity).
 * - Weight slots fill from selection.weight in order.
 * Empty slots are still returned (assetUrl=null) so the renderer can show hints.
 */
export function assignSelectionToSlots(
  template: BouquetTemplate,
  selection: SteppedSelection,
): FilledSlot[] {
  const byKind: Record<SlotAccepts, BouquetSlot[]> = {
    topper: [],
    latex: [],
    weight: [],
    foil_side: [],
  };
  for (const s of template.slots) byKind[s.accepts]?.push(s);
  for (const k of Object.keys(byKind) as SlotAccepts[]) {
    byKind[k].sort((a, b) => a.position - b.position);
  }

  const out: FilledSlot[] = [];
  const fill = (slots: BouquetSlot[], items: { name: string; image: string | null }[]) => {
    for (let i = 0; i < slots.length; i++) {
      const item = items[i];
      out.push({
        slot: slots[i],
        assetUrl: item?.image ?? null,
        assetName: item?.name ?? "",
      });
    }
  };
  fill(byKind.topper, selection.topper);
  fill(byKind.latex, selection.latex.map((c) => ({ name: c, image: null })));
  fill(byKind.weight, selection.weight);
  // foil_side currently has no source; render empty.
  fill(byKind.foil_side, []);

  // Sort by z_index ascending so later items paint on top.
  return out.sort((a, b) => a.slot.z_index - b.slot.z_index);
}
