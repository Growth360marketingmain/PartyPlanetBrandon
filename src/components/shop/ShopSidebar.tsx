import { useMemo } from "react";
import { SlidersHorizontal, X } from "lucide-react";

import DynamicFilterSidebar, {
  countActiveFilters,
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
  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const hasActiveFilters = activeFilterCount > 0;
  const hasFacets = facets.length > 0;

  return (
    <aside aria-label="Product filters" className="sticky top-24 hidden self-start lg:block">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-medium text-foreground">
          Filter
          {hasActiveFilters && (
            <span className="ml-1.5 text-[13px] font-normal text-muted-foreground tabular-nums">({activeFilterCount})</span>
          )}
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 text-[13px] text-sage transition-colors hover:text-foreground"
          >
            Clear all
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {hasActiveFilters && (
        <div className="mb-3 rounded-lg border border-border-subtle bg-card p-3">
          <ActiveFilterChips value={filters} onChange={setFilters} facets={facets} />
        </div>
      )}

      <div className="max-h-[calc(100vh-8.5rem)] overflow-y-auto pb-2 pr-1 [scrollbar-width:thin]">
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
    </aside>
  );
};

const FilterLoadingState = () => {
  return (
    <div className="space-y-2" aria-label="Loading filters">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="h-[52px] animate-pulse rounded-lg border border-border-subtle bg-card" />
      ))}
    </div>
  );
};

const FilterEmptyState = () => {
  return (
    <div className="rounded-lg border border-border-subtle bg-card px-4 py-6 text-center">
      <SlidersHorizontal className="mx-auto mb-2 h-4 w-4 text-muted-foreground" />
      <p className="text-[13px] font-medium text-foreground">No filters available</p>
      <p className="mx-auto mt-1 max-w-[13rem] text-[12px] leading-5 text-muted-foreground">
        This category does not have enough product data to show refinements yet.
      </p>
    </div>
  );
};

export default ShopSidebar;
