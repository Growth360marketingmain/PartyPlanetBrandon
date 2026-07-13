/**
 * Pure DB regression: for every top-level Woo category, the menu badge count
 * (woo_categories.descendant_product_count) must equal the shop-page count
 * (v_storefront_category_counts.shop_descendant_count). Runs against the
 * live project database via the public anon key so it can execute in CI
 * without any admin credentials.
 */
import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url =
  import.meta.env.VITE_SUPABASE_URL ??
  "https://reqbruiygikwbtduuxpw.supabase.co";
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  "";

const supabase = createClient(url, key);

const HIDDEN = new Set([
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
  "latex-balloons-builder",
  "balloon-weights",
  "balloon-weights-bouquet",
  "uncategorized",
]);

describe("Menu dropdown vs shop-page counts", () => {
  it("match for every visible top-level category", async () => {
    const [{ data: cats, error: catErr }, { data: shop, error: shopErr }] =
      await Promise.all([
        supabase
          .from("woo_categories")
          .select("id, slug, name, parent_id, descendant_product_count")
          .is("parent_id", null),
        supabase
          .from("v_storefront_category_counts")
          .select("slug, shop_descendant_count"),
      ]);
    expect(catErr, catErr?.message).toBeNull();
    expect(shopErr, shopErr?.message).toBeNull();

    const shopBySlug = new Map<string, number>();
    for (const r of shop ?? []) {
      shopBySlug.set((r as any).slug, (r as any).shop_descendant_count ?? 0);
    }

    const mismatches: string[] = [];
    for (const c of cats ?? []) {
      const row = c as any;
      if (HIDDEN.has(row.slug)) continue;
      const shopCount = shopBySlug.get(row.slug) ?? 0;
      if (shopCount !== row.descendant_product_count) {
        mismatches.push(
          `${row.name} (/${row.slug}): menu=${row.descendant_product_count} shop=${shopCount}`,
        );
      }
    }
    expect(mismatches, `Menu vs shop count drift:\n${mismatches.join("\n")}`).toEqual([]);
  });
});