import { useMemo } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

/**
 * Filters-only sticky sidebar.
 *
 * Category browsing now lives in the toolbar (CategoryCommandMenu) and the
 * main mega nav. The sidebar's only job is faceted refinement of the active
 * category's products.
 *
 *  ┌──────────────────────────────────┐
 *  │ ⚙ Filters     [3]    Clear all × │  sticky header
 *  │ ─────────────────────────────────│
 *  │ Active: [Red ×] [Foil ×]         │  chips (hidden when none)
 *  │ ─────────────────────────────────│
 *  │  ▾ Color                         │
 *  │  ▾ Size                          │  internal scroll
 *  │  ▾ Price                         │
 *  └──────────────────────────────────┘
 */
export const ShopSidebar = ({
  filters,
  setFilters,
  reset,
  facets,
  facetsLoading,
}: {
  activePath?: string[]; // accepted for backwards compat; unused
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
    <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] min-h-0 flex-col overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(15,30,25,0.04),0_18px_40px_-26px_rgba(15,30,25,0.15)]">
      {/* Header */}
      <div className="flex flex-none items-center justify-between gap-2 bg-gradient-to-b from-sage-soft/30 to-card px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 flex-none place-items-center rounded-md bg-sage-soft/70 text-sage">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <p className="font-display text-[13.5px] font-semibold tracking-tight text-foreground">
            Filters
          </p>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sage px-1.5 text-[10.5px] font-bold text-sage-foreground duration-200 animate-in fade-in zoom-in-75">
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
      </div>

      {/* Active chips */}
      {activeFilterCount > 0 && (
        <div className="flex-none border-t border-header-border/50 bg-sage-soft/15 px-4 py-3 sm:px-5">
          <ActiveFilterChips value={filters} onChange={setFilters} facets={facets} />
        </div>
      )}

      {/* Facet body */}
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-header-border/50 px-4 py-2 sm:px-5 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/10 hover:[&::-webkit-scrollbar-thumb]:bg-foreground/20">
        <DynamicFilterSidebar
          facets={facets}
          value={filters}
          onChange={setFilters}
          onReset={reset}
          loading={facetsLoading}
        />
      </div>
    </div>
  );
};

export default ShopSidebar;