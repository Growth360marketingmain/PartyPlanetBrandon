import { useMemo } from "react";
import {
  SlidersHorizontal,
  X,
  Sparkles,
  RotateCcw,
  Loader2,
} from "lucide-react";

import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

type ShopSidebarProps = {
  activePath?: string[];
  filters: DynamicFiltersState;
  setFilters: (next: DynamicFiltersState) => void;
  reset: () => void;
  facets: FacetConfig[];
  facetsLoading?: boolean;
};

export const ShopSidebar = ({
  filters,
  setFilters,
  reset,
  facets,
  facetsLoading,
}: ShopSidebarProps) => {
  const activeFilterCount = useMemo(() => {
    let count = 0;

    if (filters.onSaleOnly) count += 1;
    if (filters.minPrice != null) count += 1;
    if (filters.maxPrice != null) count += 1;

    for (const selectedValues of Object.values(filters.facets)) {
      count += selectedValues.length;
    }

    return count;
  }, [filters]);

  const hasActiveFilters = activeFilterCount > 0;
  const hasFacets = facets.length > 0;

  return (
    <aside
      aria-label="Product filters"
      className="
        sticky top-24 hidden max-h-[calc(100vh-7rem)] min-h-0 overflow-hidden
        rounded-[1.35rem] border border-black/5 bg-white shadow-[0_18px_60px_-42px_rgba(15,23,42,0.45)]
        ring-1 ring-black/[0.025] lg:flex lg:flex-col
      "
    >
      {/* Top header */}
      <div
        className="
          relative flex flex-none items-start justify-between gap-4 overflow-hidden
          border-b border-black/5 bg-gradient-to-br from-white via-white to-sage-soft/35
          px-5 py-5
        "
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-sage/10 blur-2xl" />

        <div className="relative flex min-w-0 items-start gap-3">
          <div
            className="
              grid h-10 w-10 flex-none place-items-center rounded-2xl
              bg-sage text-sage-foreground shadow-sm
            "
          >
            <SlidersHorizontal className="h-4.5 w-4.5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-[15px] font-bold tracking-tight text-foreground">
                Refine Products
              </h2>

              {hasActiveFilters && (
                <span
                  className="
                    inline-flex h-5 min-w-5 items-center justify-center rounded-full
                    bg-foreground px-1.5 text-[11px] font-bold leading-none text-white
                  "
                >
                  {activeFilterCount}
                </span>
              )}
            </div>

            <p className="mt-1 text-[12px] leading-4 text-foreground/55">
              Narrow results by price, style, color, size, and availability.
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={reset}
            className="
              relative inline-flex flex-none items-center gap-1.5 rounded-full border border-black/5
              bg-white/85 px-3 py-1.5 text-[11.5px] font-bold text-foreground/65 shadow-sm
              transition-all duration-200 hover:-translate-y-0.5 hover:border-sage/25
              hover:text-sage hover:shadow-md active:translate-y-0
            "
          >
            Clear
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Active chips */}
      {hasActiveFilters && (
        <div className="flex-none border-b border-black/5 bg-sage-soft/15 px-5 py-4">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/45">
            <Sparkles className="h-3.5 w-3.5" />
            Active filters
          </div>

          <ActiveFilterChips value={filters} onChange={setFilters} facets={facets} />
        </div>
      )}

      {/* Body */}
      <div
        className="
          min-h-0 flex-1 overflow-y-auto px-5 py-4
          [scrollbar-width:thin]
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-foreground/10
          hover:[&::-webkit-scrollbar-thumb]:bg-foreground/20
        "
      >
        {facetsLoading ? (
          <FilterLoadingState />
        ) : hasFacets ? (
          <DynamicFilterSidebar
            facets={facets}
            value={filters}
            onChange={setFilters}
            onReset={reset}
            loading={facetsLoading}
          />
        ) : (
          <FilterEmptyState />
        )}
      </div>

      {/* Bottom action bar */}
      <div
        className="
          flex flex-none items-center justify-between gap-3 border-t border-black/5
          bg-gradient-to-b from-white to-sage-soft/20 px-5 py-4
        "
      >
        <div className="text-[12px] leading-4 text-foreground/55">
          {hasActiveFilters ? (
            <>
              <span className="font-bold text-foreground">{activeFilterCount}</span>{" "}
              filter{activeFilterCount === 1 ? "" : "s"} applied
            </>
          ) : (
            <>No filters applied</>
          )}
        </div>

        <button
          type="button"
          onClick={reset}
          disabled={!hasActiveFilters}
          className="
            inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-bold
            transition-all duration-200
            enabled:bg-foreground enabled:text-white enabled:shadow-sm enabled:hover:-translate-y-0.5 enabled:hover:shadow-md
            disabled:cursor-not-allowed disabled:bg-black/[0.04] disabled:text-foreground/30
          "
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </aside>
  );
};

const FilterLoadingState = () => {
  return (
    <div className="space-y-5 py-2">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-foreground/60">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading filters
      </div>

      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="space-y-3">
          <div className="h-4 w-24 animate-pulse rounded-full bg-black/[0.06]" />
          <div className="space-y-2">
            <div className="h-9 animate-pulse rounded-xl bg-black/[0.045]" />
            <div className="h-9 animate-pulse rounded-xl bg-black/[0.035]" />
            <div className="h-9 w-4/5 animate-pulse rounded-xl bg-black/[0.035]" />
          </div>
        </div>
      ))}
    </div>
  );
};

const FilterEmptyState = () => {
  return (
    <div className="rounded-2xl border border-dashed border-black/10 bg-black/[0.015] px-4 py-6 text-center">
      <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-sm">
        <SlidersHorizontal className="h-4 w-4 text-foreground/45" />
      </div>

      <p className="text-[13px] font-bold text-foreground">No filters available</p>
      <p className="mx-auto mt-1 max-w-[13rem] text-[12px] leading-5 text-foreground/50">
        This category does not have enough product data to show refinements yet.
      </p>
    </div>
  );
};

export default ShopSidebar;
