import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import { bouquetLatexOptions } from "@/lib/bouquet-latex-options";

export type PoolKind = "topper" | "star" | "weight" | "latex";
export type BouquetPools = Record<PoolKind, SlotItem[]>;

type ProductRow = {
  id: string | number;
  woo_id: string | number | null;
  name: string | null;
  main_image_url: string | null;
  price: string | number | null;
  sku: string | null;
  balloon_type: string | null;
  color_family: string[] | null;
  category_slugs: string[] | null;
};

/** Live category fetch — pulls whatever Woo currently has in the given category slugs. */
async function fetchProductsFromCategories(slugs: string[]): Promise<SlotItem[]> {
  const cleanSlugs = [...new Set((slugs ?? []).map((slug) => slug.trim()).filter(Boolean))];
  if (cleanSlugs.length === 0) return [];

  const { data, error } = await supabase
    .from("products")
    .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family, category_slugs")
    .eq("status", "publish")
    .neq("stock_status", "outofstock")
    .overlaps("category_slugs", cleanSlugs)
    .order("name", { ascending: true })
    .limit(500);

  if (error) {
    throw new Error(`Unable to load products for ${cleanSlugs.join(", ")}: ${error.message}`);
  }

  const unique = new Map<string, SlotItem>();
  for (const row of (data ?? []) as ProductRow[]) {
    const item = toSlotItem(row);
    if (item.woo_id > 0 && item.name) unique.set(item.id, item);
  }
  return [...unique.values()];
}

function toSlotItem(p: ProductRow): SlotItem {
  return {
    id: String(p.id),
    woo_id: Number(p.woo_id),
    name: String(p.name ?? ""),
    image: p.main_image_url ?? null,
    price: p.price != null ? Number(p.price) : null,
    sku: p.sku ?? null,
    color_family: Array.isArray(p.color_family) ? p.color_family : [],
  } as SlotItem;
}

/** Keep only $1.99 weights so the bouquet builder shows the standard option set. */
function filterWeightPool(items: SlotItem[]): SlotItem[] {
  return items.filter((p) => p.price != null && Math.abs(p.price - 1.99) < 0.005);
}

/** Exclude assortments, message/printed balloons, and items without an image from the latex pool. */
const LATEX_EXCLUDE_PATTERNS = [
  /assort/i,
  /assortment/i,
  /\bmixed\b/i,
  /\bvariety\b/i,
  /\bmulti[\s-]?pack\b/i,
  /happy birthday/i,
  /\bbirthday\b/i,
  /congrat/i,
  /anniversary/i,
  /thank you/i,
  /get well/i,
  /welcome/i,
  /retire/i,
  /graduat/i,
  /\bbaby\b.*(shower|boy|girl)/i,
];

/**
 * All bouquet builders must source latex from the 11-inch category only,
 * regardless of what the rule row specifies. Store rule: latex = 11" only.
 */
const LATEX_CATEGORY_SLUGS_OVERRIDE = ["11-inch"];

function filterImageless(items: SlotItem[]): SlotItem[] {
  return items.filter((p) => !!p.image);
}

/**
 * Per-rule topper pool overrides. Some bouquets require a specific size
 * within the topper category (e.g. Deluxe uses only 34" number balloons).
 */
const TOPPER_NAME_INCLUDE_BY_SLUG: Record<string, RegExp> = {
  "2-deluxe-occasion-bouquet": /\b34["'']?\b|\b34[-\s]?inch\b/i,
};

function filterTopperPool(items: SlotItem[], productSlug: string): SlotItem[] {
  // Keep items even without a main image — the picker renders a text tile so
  // shoppers still see every in-stock topper option.
  const re = TOPPER_NAME_INCLUDE_BY_SLUG[productSlug];
  if (!re) return items;
  return items.filter((p) => re.test(p.name || ""));
}

function filterLatexPool(items: SlotItem[]): SlotItem[] {
  return bouquetLatexOptions(items.filter((p) => {
    if (!p.image) return false;
    const name = p.name || "";
    // Hard-require 11-inch category tag if we have category info on the row.
    const cats = (p as any).category_slugs;
    if (Array.isArray(cats) && cats.length && !cats.includes("11-inch")) return false;
    return !LATEX_EXCLUDE_PATTERNS.some((re) => re.test(name));
  }));
}

/** Standard mylar pool: only 17" or 18" foil balloons (no clear, high school, or number balloons). */
function isStandardMylarName(name?: string | null): boolean {
  const s = String(name ?? "");
  if (/\b(clear|bubble|high\s*school|number)\b/i.test(s)) return false;
  const m = /(\d{1,3})\s*(?:''|["\u201d\u2033]|['\u2032]|\s?in\b|\s?inch\b|\s?inches\b)/i.exec(s);
  if (!m) return false;
  const inches = Number(m[1]);
  return inches === 17 || inches === 18;
}

/** Loads every in-stock option the bouquet rule allows (toppers, stars, latex, weights). */
export function useBouquetPools(rule: BouquetRule) {
  const [items, setItems] = useState<BouquetPools>({ topper: [], star: [], weight: [], latex: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const categoryKey = useMemo(
    () => [
      rule.topper_category_slugs.join(","),
      rule.star_category_slugs.join(","),
      rule.weight_category_slugs.join(","),
      String(rule.star_count),
      rule.product_slug,
    ].join("|"),
    [rule.topper_category_slugs, rule.star_category_slugs, rule.weight_category_slugs, rule.star_count, rule.product_slug],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [toppers, stars, weights, latex] = await Promise.all([
          rule.topper_count > 0 ? fetchProductsFromCategories(rule.topper_category_slugs) : Promise.resolve([]),
          rule.star_count > 0 ? fetchProductsFromCategories(rule.star_category_slugs) : Promise.resolve([]),
          rule.weight_count > 0 ? fetchProductsFromCategories(rule.weight_category_slugs) : Promise.resolve([]),
          rule.latex_count > 0 ? fetchProductsFromCategories(LATEX_CATEGORY_SLUGS_OVERRIDE) : Promise.resolve([]),
        ]);
        if (cancelled) return;
        setItems({
          topper: filterTopperPool(toppers, rule.product_slug),
          star: rule.star_category_slugs.includes("mylar")
            ? filterImageless(stars).filter((p) => isStandardMylarName(p?.name))
            : filterImageless(stars),
          weight: filterWeightPool(filterImageless(weights)),
          latex: filterLatexPool(latex),
        });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Unable to load bouquet options.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryKey, reloadKey, rule.topper_count, rule.weight_count, rule.latex_count]);

  return { items, loading, error, reload: () => setReloadKey((k) => k + 1) };
}
