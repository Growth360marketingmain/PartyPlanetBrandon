import { useMemo } from "react";
import ProductCategorySection, {
  type CategoryProduct,
} from "@/components/ProductCategorySection";
import { useDbProducts } from "@/lib/woo/useDbProducts";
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

  const items: CategoryProduct[] = useMemo(() => {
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

    return filled.slice(0, target).map((p) => {
      const sale = p.sale_price && Number(p.sale_price) > 0 ? Number(p.sale_price) : null;
      const reg = Number(p.regular_price ?? 0) || Number(p.price ?? 0) || 0;
      const display = sale ?? reg;
      return {
        name: p.name,
        image: p.main_image_url ?? "",
        priceRange: display ? `$${display.toFixed(2)}` : "",
        href: `/product/${p.slug}`,
      };
    });
  }, [products, backupProducts, needsBackup, shuffle, target, nameIncludes]);


  if (loading && items.length === 0) {
    return (
      <section
        aria-label={`${title} loading`}
        className="w-full bg-background"
      >
        <div className="mx-auto w-full max-w-[1450px] px-3 py-7 sm:px-4 sm:py-9 md:px-6 md:py-11">
          <div className="mb-5 h-8 w-48 animate-pulse rounded bg-foreground/5" />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card"
              >
                <div className="aspect-square w-full animate-pulse bg-foreground/5" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-foreground/5" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-foreground/5" />
                  <div className="mt-2 h-11 w-full animate-pulse rounded-full bg-foreground/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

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
    />
  );
};

export default WooProductCategorySection;