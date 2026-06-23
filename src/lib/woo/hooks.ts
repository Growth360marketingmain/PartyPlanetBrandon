import { useMemo } from "react";
import type { Category, Product, ProductsQuery } from "./types";
import { useDbProducts, dbRowToProduct, type DbQueryOpts } from "./useDbProducts";
import { useLiveWooCategories } from "./useLiveWooCategories";

/**
 * Real-data hooks backed by `public.products` and `public.woo_categories`.
 * All previous placeholder/demo data has been removed.
 */

const SORT_MAP: Record<NonNullable<ProductsQuery["sort"]>, DbQueryOpts["sort"]> = {
  featured: "featured",
  "price-asc": "price_asc",
  "price-desc": "price_desc",
  newest: "newest",
  rating: "popular",
};

const EMOJI_BY_SLUG: Record<string, string> = {
  balloons: "🎈",
  costumes: "🎭",
  birthdays: "🎂",
  "themes-occasions": "🎉",
  "shop-by-color": "🎨",
  seasonal: "🍂",
  "party-supplies": "🎊",
  graduation: "🎓",
  weddings: "💍",
  baby: "👶",
};

export const useCategories = (): Category[] => {
  const { tree } = useLiveWooCategories();
  return useMemo(
    () =>
      tree
        .filter((c) => c.descendant_product_count > 0 && c.slug !== "uncategorized")
        .slice(0, 12)
        .map((c) => ({
          slug: c.slug,
          label: c.name.replace(/&amp;/g, "&"),
          emoji: EMOJI_BY_SLUG[c.slug] ?? "✨",
        })),
    [tree],
  );
};

export const useProducts = (
  query: ProductsQuery = {},
): { products: Product[]; total: number } => {
  const opts: DbQueryOpts = {
    category: query.category,
    search: query.search,
    onSale: query.onSaleOnly,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    page: query.page,
    perPage: query.perPage ?? 24,
    sort: SORT_MAP[query.sort ?? "featured"],
    facets: query.colors?.length ? { color_family: query.colors } : undefined,
  };
  const { rows, total } = useDbProducts(opts);
  const products = useMemo(() => rows.map((r) => dbRowToProduct(r)), [rows]);
  return { products, total };
};

/** Legacy hook — placeholder lookup is gone; PDP resolves via useDbProductBySlug. */
export const useProduct = (_slug: string | undefined): Product | undefined => undefined;

export const useRelatedProducts = (
  product: Product | undefined,
  count = 4,
): Product[] => {
  const { rows } = useDbProducts(
    product?.category
      ? { category: product.category, includeChildren: true, perPage: count + 4, sort: "featured" }
      : { perPage: 0 },
  );
  return useMemo(
    () =>
      rows
        .map((r) => dbRowToProduct(r))
        .filter((p) => p.id !== product?.id)
        .slice(0, count),
    [rows, product?.id, count],
  );
};

export const useUpsellProduct = (excludeIds: string[] = []): Product | undefined => {
  const { rows } = useDbProducts({ onSale: true, perPage: 8, sort: "featured" });
  return useMemo(() => {
    const mapped = rows.map((r) => dbRowToProduct(r));
    return mapped.find((p) => !excludeIds.includes(p.id) && p.salePrice);
  }, [rows, excludeIds.join(",")]);
};