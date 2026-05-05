import { useEffect, useState } from "react";
import type { Product } from "./types";

export type DbProductRow = {
  id: string;
  woo_id: number;
  name: string;
  slug: string;
  product_type: string | null;
  stock_status: string | null;
  price: number | null;
  regular_price: number | null;
  sale_price: number | null;
  on_sale: boolean;
  featured: boolean;
  main_image_url: string | null;
  main_image_alt: string | null;
  category_ids: number[];
  category_slugs: string[];
  category_names: string[];
  category_paths: string[];
  primary_category_id: number | null;
  primary_category_slug: string | null;
  date_created: string | null;
  size_norm?: string[] | null;
  color_family?: string[] | null;
  color_exact?: string[] | null;
  balloon_type?: string | null;
};

export type DbQueryOpts = {
  category?: string;
  /** Multi-category roll-up (editorial top-level) — server matches any */
  categories?: string[];
  includeChildren?: boolean;
  onSale?: boolean;
  search?: string;
  sort?:
    | "popular"
    | "newest"
    | "price_asc"
    | "price_desc"
    | "name_asc"
    | "name_desc"
    | "in_stock"
    | "on_sale"
    | "updated"
    | "best_sellers"
    | "featured";
  page?: number;
  perPage?: number;
  minPrice?: number;
  maxPrice?: number;
  /** facet_key -> selected values */
  facets?: Record<string, string[]>;
};

const isUncategorized = (s?: string | null) =>
  !!s && s.trim().toLowerCase() === "uncategorized";

export function dbRowToProduct(r: DbProductRow, opts?: { matchedSize?: string }): Product {
  // For variable products, regular_price is often 0 — fall back to current price.
  const regular = Number(r.regular_price ?? 0) || 0;
  const current = Number(r.price ?? 0) || 0;
  const price = regular > 0 ? regular : current;
  const sale = r.on_sale && r.sale_price != null && Number(r.sale_price) > 0
    ? Number(r.sale_price)
    : undefined;
  // Strip "Uncategorized" from anything customer-facing.
  const cleanSlugs = (r.category_slugs ?? []).filter((s) => !isUncategorized(s));
  const cleanNames = (r.category_names ?? []).filter((n) => !isUncategorized(n));
  const cleanPaths = (r.category_paths ?? []).filter((p) => !isUncategorized(p?.split(">").pop()?.trim()));
  const primarySlug = isUncategorized(r.primary_category_slug)
    ? cleanSlugs[0]
    : r.primary_category_slug ?? cleanSlugs[0];
  const primaryLabel = cleanNames[0];
  return {
    id: String(r.woo_id ?? r.id),
    slug: r.slug,
    name: r.name,
    category: primarySlug ?? "",
    categoryLabel: primaryLabel ?? "",
    categorySlugs: cleanSlugs,
    categoryIds: r.category_ids ?? [],
    categoryNames: cleanNames,
    categoryPaths: cleanPaths,
    categoryLineages: [],
    primaryCategoryPath: undefined,
    primaryCategoryLineage: undefined,
    price,
    salePrice: sale,
    rating: 0,
    reviewCount: 0,
    images: r.main_image_url ? [r.main_image_url] : [],
    shortDescription: "",
    description: "",
    inStock: r.stock_status !== "outofstock",
    sizes: Array.isArray(r.size_norm) ? r.size_norm : undefined,
    matchedSize: opts?.matchedSize,
  };
}

type State = { rows: DbProductRow[]; total: number; loading: boolean; error: string | null };

export function useDbProducts(opts: DbQueryOpts): State {
  const key = JSON.stringify(opts);
  const [state, setState] = useState<State>({ rows: [], total: 0, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    (async () => {
      try {
        const p = new URLSearchParams();
        if (opts.category) p.set("category", opts.category);
        if (opts.categories?.length) p.set("categories", opts.categories.join(","));
        if (opts.includeChildren) p.set("include_children", "1");
        if (opts.onSale) p.set("on_sale", "1");
        if (opts.search) p.set("search", opts.search);
        if (opts.sort) p.set("sort", opts.sort);
        if (opts.page) p.set("page", String(opts.page));
        if (opts.perPage) p.set("per_page", String(opts.perPage));
        if (opts.minPrice != null) p.set("min_price", String(opts.minPrice));
        if (opts.maxPrice != null) p.set("max_price", String(opts.maxPrice));
        for (const [k, vals] of Object.entries(opts.facets ?? {})) {
          if (vals?.length) p.set(`f_${k}`, vals.join(","));
        }
        const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/products-list`;
        const res = await fetch(`${base}?${p.toString()}`, {
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        setState({
          rows: Array.isArray(data?.products) ? data.products : [],
          total: Number(data?.total ?? 0),
          loading: false,
          error: data?.error ?? null,
        });
      } catch (err) {
        if (cancelled) return;
        setState({ rows: [], total: 0, loading: false, error: err instanceof Error ? err.message : "Failed" });
      }
    })();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}