import type { Product } from "./types";
import type { WooProduct } from "./useWooProducts";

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
  const primary = p.primary_category ?? p.categories?.[0];
  return {
    id: String(p.id),
    slug: p.slug,
    name: p.name,
    category: primary?.slug && primary.slug !== "uncategorized" ? primary.slug : "",
    categoryLabel: primary?.name && primary.name.toLowerCase() !== "uncategorized" ? primary.name : "",
    categorySlugs: p.category_slugs ?? p.categories?.map((c) => c.slug) ?? [],
    categoryIds: p.category_ids ?? p.categories?.map((c) => c.id) ?? [],
    categoryNames: p.category_names ?? p.categories?.map((c) => c.name) ?? [],
    categoryPaths: p.category_paths ?? [],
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