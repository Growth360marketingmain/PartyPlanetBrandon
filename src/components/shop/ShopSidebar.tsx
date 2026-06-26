import { useMemo } from "react";
import { LayoutGrid, SlidersHorizontal, X } from "lucide-react";
import CategorySidebar from "@/components/shop/CategorySidebar";
import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

/**
 * Two-section desktop sidebar (no tab toggle):
 *  1. "Shop by Category" — move around the store
 *  2. "Refine Results"  — narrow down the current page
 *
 * The two jobs stay visually separate so customers (and us) never have to
 * guess which mode the sidebar is in.
 */
/**
 * Premium desktop sidebar.
 *
 *  ┌──────────────────────────────┐
 *  │ Browse  ▾                    │   ← compact category nav (collapsible)
 *  ├──────────────────────────────┤
 *  │ Filters       (3)  Clear all │   ← active count + reset
 *  ├──────────────────────────────┤
 *  │ ▾ Color                      │
 *  │ ▾ Size                       │   ← scrolls internally if tall
 *  │ ▾ Price                      │
 *  └──────────────────────────────┘
 *
 *  Sticky inside the page column. The entire container scrolls as one unit so
 *  no accordion section can ever clip behind the footer.
 */
export const ShopSidebar = ({
  activePath,
  filters,
  setFilters,
  reset,
  facets,
  facetsLoading,
}: {
  activePath?: string[];
  filters: DynamicFiltersState;
  setFilters: (next: DynamicFiltersState) => void;
  reset: () => void;
  facets: FacetConfig[];
  facetsLoading?: boolean;
}) => {
  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.onSaleOnly) n++;
    if (filters.minPrice != null) n++;
    if (filters.maxPrice != null) n++;
    for (const arr of Object.values(filters.facets)) n += arr.length;
    return n;
  }, [filters]);

  return (
    <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-4">
      {/* Category browser — compact, sage accent */}
      <section className="overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(15,30,25,0.04),0_18px_40px_-26px_rgba(15,30,25,0.15)]">
        <header className="flex items-center gap-2 border-b border-header-border/50 bg-gradient-to-b from-sage-soft/30 to-card px-5 py-3">
          <span className="grid h-7 w-7 flex-none place-items-center rounded-md bg-sage-soft/70 text-sage">
            <LayoutGrid className="h-3.5 w-3.5" />
          </span>
          <p className="font-display text-[13.5px] font-semibold tracking-tight text-foreground">
            Browse Categories
          </p>
        </header>
        <div className="px-4 py-3 sm:px-5">
          <CategorySidebar activePath={activePath} />
        </div>
      </section>

      {/* Filters — premium card, internal scroll */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(15,30,25,0.04),0_18px_40px_-26px_rgba(15,30,25,0.15)]">
        <header className="flex flex-none items-center justify-between gap-2 border-b border-header-border/50 bg-gradient-to-b from-sage-soft/30 to-card px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 flex-none place-items-center rounded-md bg-sage-soft/70 text-sage">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            <p className="font-display text-[13.5px] font-semibold tracking-tight text-foreground">
              Filters
            </p>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sage px-1.5 text-[10.5px] font-bold text-sage-foreground">
                {activeFilterCount}
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-foreground/55 transition-colors hover:text-sage"
            >
              Clear all
              <X className="h-3 w-3" />
            </button>
          )}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2 sm:px-5 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/10 hover:[&::-webkit-scrollbar-thumb]:bg-foreground/20">
          <DynamicFilterSidebar
            facets={facets}
            value={filters}
            onChange={setFilters}
            onReset={reset}
            loading={facetsLoading}
          />
        </div>
      </section>
    </div>
  );
};

export default ShopSidebar;