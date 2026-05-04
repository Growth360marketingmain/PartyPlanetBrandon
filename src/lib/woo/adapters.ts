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
    category: primary?.slug ?? "uncategorized",
    categoryLabel: primary?.name ?? "Uncategorized",
    categorySlugs: p.category_slugs ?? p.categories?.map((c) => c.slug) ?? [],
    categoryPaths: p.category_paths ?? [],
    primaryCategoryPath: p.primary_category?.path,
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