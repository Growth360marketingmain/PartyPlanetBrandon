import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type BouquetSlot = {
  id: string;
  slot_key: string;
  label: string;
  slot_type: "topper" | "latex" | "foil" | "bag" | string;
  position: number;
  row_index: number;
  col_index: number;
  required: boolean;
  optional_label: string | null;
  helper_text: string | null;
};

export type SlotItem = {
  id: string;            // product uuid (or fallback woo id)
  woo_id: number;
  name: string;
  image: string | null;
  price: number | null;
  sku: string | null;
  color_family?: string[];
  color_exact?: string[];
};

export type SlotSelection = Record<string, SlotItem | null>;

/**
 * Loads the universal slot template + the items available for each slot.
 *
 * Item resolution per slot:
 *   1. If the slot has curated `bouquet_slot_items`, show only those products.
 *   2. Otherwise fall back to a category-based query (so the picker is never
 *      empty before an admin curates):
 *        - topper / foil → balloon-type = foil
 *        - latex         → balloon-type = latex
 *        - bag           → product whose name contains "bag" or "transport"
 */
export function useBouquetSlots() {
  const [slots, setSlots] = useState<BouquetSlot[]>([]);
  const [itemsBySlot, setItemsBySlot] = useState<Record<string, SlotItem[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: slotRows } = await supabase
        .from("bouquet_slots")
        .select("*")
        .eq("enabled", true)
        .order("position", { ascending: true });

      const slotList = (slotRows ?? []) as BouquetSlot[];
      if (cancelled) return;
      setSlots(slotList);

      // Fetch curated items
      const { data: curated } = await supabase
        .from("bouquet_slot_items")
        .select("slot_id, woo_product_id, position")
        .eq("enabled", true)
        .order("position", { ascending: true });

      const curatedBySlot = new Map<string, number[]>();
      for (const row of curated ?? []) {
        const arr = curatedBySlot.get(row.slot_id as string) ?? [];
        arr.push(Number(row.woo_product_id));
        curatedBySlot.set(row.slot_id as string, arr);
      }

      // Resolve products for each slot
      const out: Record<string, SlotItem[]> = {};
      await Promise.all(
        slotList.map(async (slot) => {
          const ids = curatedBySlot.get(slot.id);
          if (ids && ids.length) {
            const { data: prods } = await supabase
              .from("products")
              .select("id, woo_id, name, main_image_url, price, sku, color_family, color_exact")
              .in("woo_id", ids)
              .neq("stock_status", "outofstock");
            const map = new Map((prods ?? []).map((p: any) => [Number(p.woo_id), p]));
            out[slot.id] = ids
              .map((wid) => map.get(wid))
              .filter(Boolean)
              .map(toSlotItem);
            return;
          }

          // Fallback by slot_type
          let q = supabase
            .from("products")
            .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family, color_exact")
            .eq("status", "publish")
            .in("catalog_visibility", ["visible", "catalog"])
            .neq("stock_status", "outofstock")
            .limit(60);
          if (slot.slot_type === "topper" || slot.slot_type === "foil") {
            q = q.eq("balloon_type", "foil");
          } else if (slot.slot_type === "latex") {
            q = q.eq("balloon_type", "latex");
          } else if (slot.slot_type === "bag") {
            q = q.ilike("name", "%bag%");
          }
          const { data: prods } = await q;
          out[slot.id] = (prods ?? []).map(toSlotItem);
        }),
      );

      if (!cancelled) {
        setItemsBySlot(out);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { slots, itemsBySlot, loading };
}

function toSlotItem(p: any): SlotItem {
  return {
    id: String(p.id),
    woo_id: Number(p.woo_id),
    name: String(p.name ?? ""),
    image: p.main_image_url ?? null,
    price: p.price != null ? Number(p.price) : null,
    sku: p.sku ?? null,
    color_family: Array.isArray(p.color_family) ? p.color_family : [],
    color_exact: Array.isArray(p.color_exact) ? p.color_exact : [],
  };
}

/** Validate that every required slot has a pick. Returns missing slot labels. */
export function validateSlotSelection(
  slots: BouquetSlot[],
  selection: SlotSelection,
): string[] {
  return slots
    .filter((s) => s.required && !selection[s.slot_key])
    .map((s) => s.label);
}

export function selectionToCartMeta(
  slots: BouquetSlot[],
  selection: SlotSelection,
): Array<{ key: string; label: string; value: string }> {
  return slots
    .map((s) => {
      const pick = selection[s.slot_key];
      if (!pick) return null;
      return {
        key: s.slot_key,
        label: s.label,
        value: pick.sku ? `${pick.name} (${pick.sku})` : pick.name,
      };
    })
    .filter(Boolean) as Array<{ key: string; label: string; value: string }>;
}