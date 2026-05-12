import type { Product } from "./types";
import type { WooProduct } from "./useWooProducts";
import {
  filterVisibleStorefrontCategories,
  resolvePrimaryStorefrontCategory,
} from "./storefrontCategories";

/** Convert a WooCommerce Store API product into the storefront's Product shape. */
export function wooToProduct(p: WooProduct): Product {
  const minor = Math.max(0, p.prices?.currency_minor_unit ?? 2);
  const toMajor = (raw: string | undefined) => {
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) ? n / 10 ** minor : 0;
  };
  const regular = toMajor(p.prices?.regular_price);
  const price = toMajor(p.prices?.price);
  const onSale = p.on_sale && regular > 0 && price < regular;
  const visibleCategories = filterVisibleStorefrontCategories([
    ...(p.primary_category
      ? [{
          slug: p.primary_category.slug,
          name: p.primary_category.name,
          path: p.primary_category.path,
        }]
      : []),
    ...((p.categories ?? []).map((category) => ({
      slug: category.slug,
      name: category.name,
      path: category.path,
    }))),
    ...((p.category_slugs ?? []).map((slug, index) => ({
      slug,
      name: p.category_names?.[index],
      path: p.category_paths?.[index],
    }))),
  ]);
  const primary = resolvePrimaryStorefrontCategory(p.primary_category?.slug, visibleCategories);
  return {
    id: String(p.id),
    slug: p.slug,
    name: p.name,
    category: primary?.slug ?? "",
    categoryLabel: primary?.name ?? "",
    categorySlugs: visibleCategories.map((category) => category.slug),
    categoryIds: p.category_ids ?? p.categories?.map((c) => c.id) ?? [],
    categoryNames: visibleCategories.map((category) => category.name),
    categoryPaths: visibleCategories.map((category) => category.path).filter(Boolean) as string[],
    categoryLineages:
      p.category_lineages ??
      p.categories?.map((c) => c.lineage ?? [{ id: c.id, name: c.name, slug: c.slug }]) ??
      [],
    primaryCategoryPath: p.primary_category?.path,
    primaryCategoryLineage: p.primary_category?.lineage,
    price: regular || price,
    salePrice: onSale ? price : undefined,
    rating: p.average_rating ? Number(p.average_rating) : 0,
    reviewCount: p.review_count ?? 0,
    images: p.images.map((i) => i.src).filter(Boolean),
    shortDescription: stripHtml(p.short_description ?? ""),
    description: stripHtml(p.short_description ?? ""),
    inStock: p.is_in_stock,
  };
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}