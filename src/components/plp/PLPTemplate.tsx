import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import PLPFilterRail from "./PLPFilterRail";
import PLPFilterChips, { buildChips } from "./PLPFilterChips";
import PLPToolbar from "./PLPToolbar";
import PLPGrid from "./PLPGrid";
import PLPEmptyState from "./PLPEmptyState";
import {
  applyFilters,
  collectAvailableTags,
  computePriceBounds,
  countActiveFilters,
  emptyFilters,
  filtersFromParams,
  filtersToParams,
  sortProducts,
  type FilterState,
  type MockProduct,
  type SortKey,
} from "@/lib/mockProducts";
import { recordTagSelection } from "@/lib/userTagPreferences";

const cloneFilters = (prev: FilterState): FilterState => ({
  gender: new Set(prev.gender),
  size: new Set(prev.size),
  season: new Set(prev.season),
  brand: new Set(prev.brand),
  rating: prev.rating,
  priceMin: prev.priceMin,
  priceMax: prev.priceMax,
  onSale: prev.onSale,
  bestseller: prev.bestseller,
  newOnly: prev.newOnly,
});

const collectBrands = (products: MockProduct[]) => {
  const set = new Set<string>();
  products.forEach((p) => set.add(p.brand));
  return [...set].sort();
};

type Props = {
  /** Hero element rendered above sections. */
  hero: React.ReactNode;
  /** Optional editorial sections rendered between hero and product grid. */
  topSections?: React.ReactNode;
  /** Optional editorial sections rendered below the product grid. */
  bottomSections?: React.ReactNode;
  /** Source product list to filter, sort, and display. */
  products: MockProduct[];
  /** Whether to show the faceted filter rail. */
  showFilters?: boolean;
  /** Empty-state config used when products is empty (pre-filter). */
  emptyState?: { categoryName?: string; suggestions?: React.ReactNode };
  /** Whether to also persist filter/sort to URL params. */
  syncUrl?: boolean;
  /** Resets state when this changes (e.g. category slug or search query). */
  resetKey?: string;
};

/**
 * Reusable Shopify-grade Product Listing Page template.
 * Owns: filter state, sort, density, URL sync, mobile filter sheet.
 */
const PLPTemplate = ({
  hero,
  topSections,
  bottomSections,
  products,
  showFilters = true,
  emptyState,
  syncUrl = true,
  resetKey,
}: Props) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initial = useMemo(
    () => filtersFromParams(searchParams),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resetKey],
  );
  const [filters, setFilters] = useState<FilterState>(initial.filters);
  const [sort, setSort] = useState<SortKey>(initial.sort);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");

  // Re-seed when reset key changes (slug / query change).
  useEffect(() => {
    const seeded = filtersFromParams(new URLSearchParams(window.location.search));
    setFilters(seeded.filters);
    setSort(seeded.sort);
  }, [resetKey]);

  const available = useMemo(() => {
    const tags = collectAvailableTags(products);
    return { ...tags, brand: collectBrands(products) };
  }, [products]);
  const priceBounds = useMemo(() => computePriceBounds(products), [products]);

  const visibleProducts = useMemo(
    () => sortProducts(applyFilters(products, filters), sort),
    [products, filters, sort],
  );

  // Persist filters/sort to URL.
  useEffect(() => {
    if (!syncUrl) return;
    const next = filtersToParams(filters, sort, searchParams);
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sort, syncUrl]);

  const toggleTag = useCallback((group: "gender" | "size" | "season" | "brand", value: string) => {
    setFilters((prev) => {
      const next = cloneFilters(prev);
      if (next[group].has(value)) next[group].delete(value);
      else {
        next[group].add(value);
        if (group === "gender" || group === "size" || group === "season") {
          recordTagSelection(group, value);
        }
      }
      return next;
    });
  }, []);
  const setRating = useCallback((rating: number) => setFilters((prev) => ({ ...cloneFilters(prev), rating })), []);
  const setPrice = useCallback(
    (priceMin: number | null, priceMax: number | null) =>
      setFilters((prev) => ({ ...cloneFilters(prev), priceMin, priceMax })),
    [],
  );
  const toggleFlag = useCallback(
    (flag: "onSale" | "bestseller" | "newOnly") =>
      setFilters((prev) => ({ ...cloneFilters(prev), [flag]: !prev[flag] })),
    [],
  );
  const clearFilters = useCallback(() => setFilters(emptyFilters()), []);

  const hasFilters =
    showFilters &&
    (available.gender.length + available.size.length + available.season.length + available.brand.length > 0
      || priceBounds[1] > priceBounds[0]);

  const activeCount = countActiveFilters(filters);
  const chips = buildChips(filters);

  const filterRail = (
    <PLPFilterRail
      filters={filters}
      available={available}
      priceBounds={priceBounds}
      onToggleTag={toggleTag}
      onSetRating={setRating}
      onSetPrice={setPrice}
      onToggleFlag={toggleFlag}
      onClear={clearFilters}
      totalCount={products.length}
      visibleCount={visibleProducts.length}
    />
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-8">
        {hero}
        {topSections}

        <section className="mt-12">
          <PLPToolbar
            visibleCount={visibleProducts.length}
            totalCount={products.length}
            sort={sort}
            onSortChange={setSort}
            density={density}
            onDensityChange={setDensity}
            hasFilters={hasFilters}
            activeFilterCount={activeCount}
            mobileFilterPanel={filterRail}
            mobileOpen={mobileFilterOpen}
            onMobileOpenChange={setMobileFilterOpen}
          />

          <PLPFilterChips
            chips={chips}
            onRemove={(chip) =>
              setFilters((prev) => {
                const next = cloneFilters(prev);
                chip.clear(next);
                return next;
              })
            }
            onClearAll={clearFilters}
          />

          <div
            className={[
              "grid gap-6 items-start",
              hasFilters && sidebarOpen ? "md:grid-cols-[260px_1fr]" : "md:grid-cols-[auto_1fr]",
            ].join(" ")}
          >
            {hasFilters && (
              <div className="hidden md:block">
                {sidebarOpen ? (
                  <div className="sticky top-4">
                    <div className="mb-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Collapse filters"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-foreground/60 hover:text-foreground hover:bg-sage-soft/50"
                      >
                        <PanelLeftClose className="h-4 w-4" />
                        Hide
                      </button>
                    </div>
                    {filterRail}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Show filters"
                    className="sticky top-4 inline-flex flex-col items-center gap-2 rounded-2xl border border-header-border bg-card px-2 py-3 text-xs font-medium text-foreground hover:border-foreground/40"
                  >
                    <PanelLeftOpen className="h-4 w-4" />
                    <span className="[writing-mode:vertical-rl] rotate-180">
                      Filters{activeCount > 0 ? ` (${activeCount})` : ""}
                    </span>
                  </button>
                )}
              </div>
            )}

            <div>
              {visibleProducts.length === 0 ? (
                <PLPEmptyState
                  variant={products.length === 0 ? "no-products" : "no-results"}
                  categoryName={emptyState?.categoryName}
                  suggestions={emptyState?.suggestions}
                  onClear={clearFilters}
                />
              ) : (
                <PLPGrid products={visibleProducts} density={density} />
              )}
            </div>
          </div>
        </section>

        {bottomSections}
      </main>

      <Footer />
    </div>
  );
};

export default PLPTemplate;