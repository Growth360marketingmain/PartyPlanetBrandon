import { useMemo, useRef } from "react";
import ProductCategorySection, {
  type CategoryProduct,
} from "@/components/ProductCategorySection";
import { useDbProducts, type DbQueryOpts } from "@/lib/woo/useDbProducts";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  title: string;
  /** Direct Woo category slug (e.g. "balloons"). */
  category?: string;
  /** Editorial slug — fans out across multiple Woo aliases. */
  editorial?: string;
  /** Optional override for the "All products" link. */
  seeAllHref?: string;
  /** Number of products to fetch from the DB (default 10). */
  perPage?: number;
  /** Sort order passed to useDbProducts (default "featured"). */
  sort?: DbQueryOpts["sort"];
  /** Shuffle the loaded products client-side before display. */
  shuffle?: boolean;
  /** Number of cards to render (defaults to perPage). */
  displayCount?: number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns a stable Fisher-Yates shuffle of `arr`.
 * Creates a new array — does not mutate the input.
 */
function shuffleArray<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Resolves the best display price from a raw WooCommerce product row. */
function resolveDisplayPrice(p: {
  sale_price?: string | number | null;
  regular_price?: string | number | null;
  price?: string | number | null;
}): string {
  const sale = p.sale_price && Number(p.sale_price) > 0 ? Number(p.sale_price) : null;
  const reg = Number(p.regular_price ?? 0) || Number(p.price ?? 0) || 0;
  const display = sale ?? reg;
  return display ? `$${display.toFixed(2)}` : "";
}

/** Builds the fallback shop URL from editorial or category slug. */
function buildFallbackHref(editorial?: string, category?: string): string {
  if (editorial) return `/shop/${editorial}`;
  if (category) return `/shop/${category}`;
  return "/shop";
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function CategorySkeleton({ count, title }: { count: number; title: string }) {
  return (
    <section aria-label={`${title} loading`} className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 py-7 sm:px-4 sm:py-9 md:px-6 md:py-11">
        <div className="mb-5 h-8 w-48 animate-pulse rounded bg-foreground/5" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {Array.from({ length: count }).map((_, i) => (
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

// ─── Component ────────────────────────────────────────────────────────────────

const WooProductCategorySection = ({
  title,
  category,
  editorial,
  seeAllHref,
  perPage = 10,
  sort = "featured",
  shuffle = false,
  displayCount,
}: Props) => {
  const editorialList = editorial
    ? EDITORIAL_TO_WOO[editorial as EditorialSlug]
    : undefined;

  const { rows: products, loading, error } = useDbProducts({
    category: editorialList ? undefined : category,
    categories: editorialList,
    includeChildren: true,
    sort,
    perPage,
  });

  const visibleCount = displayCount ?? perPage;

  // Shuffle is applied once when `products` reference changes.
  // Using a ref to track whether we've shuffled this batch prevents
  // re-shuffling on unrelated parent re-renders.
  const shuffledRef = useRef<typeof products>([]);
  const prevProductsRef = useRef<typeof products>([]);

  const items: CategoryProduct[] = useMemo(() => {
    let source = products;

    if (shuffle) {
      // Only re-shuffle when the products array identity changes (new fetch).
      if (products !== prevProductsRef.current) {
        shuffledRef.current = shuffleArray(products);
        prevProductsRef.current = products;
      }
      source = shuffledRef.current;
    }

    return source.slice(0, visibleCount).map((p) => ({
      name: p.name,
      image: p.main_image_url ?? "",
      priceRange: resolveDisplayPrice(p),
      href: `/product/${p.slug}`,
    }));
  }, [products, shuffle, visibleCount]);

  // Show skeleton only on the initial load before any items are available.
  if (loading && items.length === 0) {
    return <CategorySkeleton count={Math.min(visibleCount, 4)} title={title} />;
  }

  // Render nothing on error or empty — keeps the page clean.
  if (error || items.length === 0) return null;

  return (
    <ProductCategorySection
      title={title}
      seeAllHref={seeAllHref ?? buildFallbackHref(editorial, category)}
      products={items}
    />
  );
};

export default WooProductCategorySection;
