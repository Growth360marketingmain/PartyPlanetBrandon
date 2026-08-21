import { useMemo } from "react";
import type { Category, Product, ProductsQuery } from "./types";
import { useDbProducts, dbRowToProduct, type DbQueryOpts } from "./useDbProducts";
import { useLiveWooCategories } from "./useLiveWooCategories";
import { decodeEntities } from "./decodeEntities";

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
          label: decodeEntities(c.name),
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

/**
 * Suggest similar items to upsell based on what's already in the cart.
 * Picks the primary category from the first cart item (preferring balloon
 * subcategories like weights/ribbons when the cart is balloon-heavy) and
 * returns up to `count` related products, excluding anything already in cart.
 */
export const useUpsellProducts = (
  cartItems: Array<{
    productId: string;
    category?: string;
    categorySlugs?: string[];
    variantSummary?: string;
  }>,
  count = 6,
): Product[] => {
  const excludeIds = cartItems.map((i) => i.productId);
  // Prefer a "balloon accessory" category when the cart contains balloons.
  const allSlugs = cartItems.flatMap((i) => i.categorySlugs ?? (i.category ? [i.category] : []));
  const hasBalloons = allSlugs.some((s) => /balloon/i.test(s));
  // Inflated balloons need a weight — surface weights first so shoppers
  // aren't charged for one in store at pickup.
  const hasInflated = cartItems.some((i) =>
    /(^|[^-])\binflated\b/i.test((i.variantSummary ?? "").replace(/non-inflated/gi, "")),
  );
  const accessoryCategory = allSlugs.find((s) =>
    /(weight|ribbon|accessor|pump|tassel|streamer)/i.test(s),
  );
  const seedCategory =
    (hasInflated ? "balloon-accessories" : undefined) ??
    accessoryCategory ??
    (hasBalloons ? "balloon-accessories" : undefined) ??
    cartItems[0]?.category ??
    cartItems[0]?.categorySlugs?.[0];


  const { rows: primary } = useDbProducts(
    seedCategory
      ? { category: seedCategory, includeChildren: true, perPage: count + excludeIds.length + 4, sort: "featured" }
      : { perPage: 0 },
  );
  // Fallback pool — featured items — so we always have something to show even
  // when the category lookup returns nothing.
  const { rows: fallback } = useDbProducts({ perPage: 12, sort: "featured" });

  return useMemo(() => {
    const seen = new Set(excludeIds);
    const pick = (rows: typeof primary) =>
      rows
        .map((r) => dbRowToProduct(r))
        .filter((p) => {
          if (seen.has(p.id)) return false;
          if (!p.inStock) return false;
          seen.add(p.id);
          return true;
        });
    const out = pick(primary);
    if (out.length < count) out.push(...pick(fallback).slice(0, count - out.length));
    return out.slice(0, count);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primary, fallback, excludeIds.join(","), count]);
};
