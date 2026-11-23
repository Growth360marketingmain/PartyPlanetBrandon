import { useMemo } from "react";
import ProductCategorySection, { ProductRowSkeleton } from "@/components/ProductCategorySection";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import type { Product } from "@/lib/woo";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";

type Props = {
  title: string;
  /** Direct Woo category slug (e.g. "balloons"). */
  category?: string;
  /** Editorial slug — fans out across multiple Woo aliases. */
  editorial?: string;
  /** Optional override for the "All products" link. */
  seeAllHref?: string;
  /** Number of products to load (default 10). */
  perPage?: number;
  /** Sort order (default "featured"). */
  sort?: Parameters<typeof useDbProducts>[0]["sort"];
  /** Shuffle the loaded products client-side before display. */
  shuffle?: boolean;
  /** How many cards to show (defaults to perPage). */
  displayCount?: number;
  /** If provided, only products whose name contains one of these terms (case-insensitive) are shown. */
  nameIncludes?: string[];
  /** Server-side name/description search term, applied before paging. */
  search?: string;
  /** Only show name matches; never top up with unrelated products. */
  strict?: boolean;
  /** Render only the grid, without the row heading. */
  bare?: boolean;
};

/**
 * Fetches up to `perPage` live WooCommerce products for a category and renders
 * them through the existing `ProductCategorySection` UI. Falls back to a
 * lightweight skeleton while loading and renders nothing if the category has
 * no products (or errors), keeping the homepage clean.
 */
const WooProductCategorySection = ({
  title,
  category,
  editorial,
  seeAllHref,
  perPage = 10,
  sort = "featured",
  shuffle = false,
  displayCount,
  nameIncludes,
  search,
  strict = false,
  bare = false,
}: Props) => {
  const editorialList = editorial ? EDITORIAL_TO_WOO[editorial as EditorialSlug] : undefined;
  const target = displayCount ?? perPage;

  // Primary (optionally search-scoped) pool.
  const { rows: products, loading, error } = useDbProducts({
    category: !editorialList ? category : undefined,
    categories: editorialList,
    includeChildren: true,
    search,
    sort,
    perPage,
  });

  // Backup pool from the same category without the search term, so a row never
  // collapses to fewer cards when search/sort results shift.
  const needsBackup = !strict && !!(search || (nameIncludes && nameIncludes.length > 0));
  const { rows: backupProducts } = useDbProducts({
    category: !editorialList && needsBackup ? category : undefined,
    categories: needsBackup ? editorialList : undefined,
    includeChildren: true,
    sort,
    perPage: needsBackup ? Math.max(perPage, 60) : 1,
  });

  const items: Product[] = useMemo(() => {
    const seen = new Set<string>();
    const pool = [...products, ...(needsBackup ? backupProducts : [])].filter((p) => {
      if (!p.main_image_url || seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    });
    const ordered = shuffle ? [...pool].sort(() => Math.random() - 0.5) : pool;

    const matchesName = (name: string) =>
      !nameIncludes ||
      nameIncludes.length === 0 ||
      nameIncludes.some((term) => name.toLowerCase().includes(term.toLowerCase()));

    const preferred = ordered.filter((p) => matchesName(p.name));
    // Top up with the rest of the category so the row always fills its grid.
    const filled =
      strict || preferred.length >= target
        ? preferred
        : [...preferred, ...ordered.filter((p) => !matchesName(p.name))];

    return filled.slice(0, target).map((p) => dbRowToProduct(p));
  }, [products, backupProducts, needsBackup, shuffle, target, nameIncludes]);


  if (loading && items.length === 0) return <ProductRowSkeleton count={target > 4 ? 4 : target} bare={bare} />;

  if (error || items.length === 0) return null;

  const fallbackHref = editorial
    ? `/shop/${encodeURIComponent(editorial)}`
      : category
        ? `/shop/${encodeURIComponent(category)}`
        : "/shop";

  return (
    <ProductCategorySection
      title={title}
      seeAllHref={seeAllHref ?? fallbackHref}
      products={items}
      bare={bare}
    />
  );
};

export default WooProductCategorySection;