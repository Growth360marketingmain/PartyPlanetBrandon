import { useMemo } from "react";
import { PRODUCTS, CATEGORIES, findProductBySlug } from "./placeholder";
import type { Product, ProductsQuery } from "./types";

/**
 * Placeholder-driven hooks. When `VITE_WOO_REST_URL` is configured these
 * should be swapped for real fetches against:
 *   GET /wp-json/wc/v3/products
 *   GET /wp-json/wc/v3/products?slug=...
 *   GET /wp-json/wc/v3/products/categories
 *   GET /wp-json/wc/store/v1/products
 * The return shapes already mirror the WooCommerce REST product schema in spirit.
 */

export const useCategories = () => CATEGORIES;

export const useProducts = (query: ProductsQuery = {}): { products: Product[]; total: number } => {
  return useMemo(() => {
    let list = [...PRODUCTS];
    if (query.category) list = list.filter((p) => p.category === query.category);
    if (query.search) {
      const q = query.search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    if (query.onSaleOnly) list = list.filter((p) => p.salePrice !== undefined);
    if (typeof query.minPrice === "number")
      list = list.filter((p) => (p.salePrice ?? p.price) >= query.minPrice!);
    if (typeof query.maxPrice === "number")
      list = list.filter((p) => (p.salePrice ?? p.price) <= query.maxPrice!);
    if (query.colors?.length) {
      const tokens = query.colors.map((c) => c.replace(/-/g, " ").toLowerCase());
      list = list.filter((p) => {
        const hay = `${p.name} ${p.description}`.toLowerCase();
        return tokens.some((t) => hay.includes(t));
      });
    }

    const sort = query.sort ?? "featured";
    const eff = (p: Product) => p.salePrice ?? p.price;
    if (sort === "price-asc") list.sort((a, b) => eff(a) - eff(b));
    if (sort === "price-desc") list.sort((a, b) => eff(b) - eff(a));
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    if (sort === "newest") list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));

    const total = list.length;
    const perPage = query.perPage ?? 24;
    const page = query.page ?? 1;
    const start = (page - 1) * perPage;
    return { products: list.slice(start, start + perPage), total };
  }, [
    query.category,
    query.search,
    query.sort,
    query.minPrice,
    query.maxPrice,
    query.onSaleOnly,
    query.colors?.join(","),
    query.page,
    query.perPage,
  ]);
};

export const useProduct = (slug: string | undefined): Product | undefined => {
  return useMemo(() => (slug ? findProductBySlug(slug) : undefined), [slug]);
};

export const useRelatedProducts = (product: Product | undefined, count = 4): Product[] => {
  return useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, count);
  }, [product, count]);
};

export const useUpsellProduct = (excludeIds: string[] = []): Product | undefined => {
  return useMemo(() => {
    const pool = PRODUCTS.filter((p) => !excludeIds.includes(p.id) && p.salePrice);
    return pool[0];
  }, [excludeIds.join(",")]);
};