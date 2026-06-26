import { SlidersHorizontal } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import DynamicFilterSidebar, { type DynamicFiltersState } from "./DynamicFilterSidebar";
import CategorySidebar from "@/components/shop/CategorySidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

export const FilterDrawer = ({
  value,
  onChange,
  onReset,
  resultCount,
  activePath,
  facets,
  loading,
}: {
  value: DynamicFiltersState;
  onChange: (next: DynamicFiltersState) => void;
  onReset: () => void;
  resultCount: number;
  activePath?: string[];
  facets: FacetConfig[];
  loading?: boolean;
}) => {
  const activeCount =
    (value.onSaleOnly ? 1 : 0) +
    (value.minPrice != null ? 1 : 0) +
    (value.maxPrice != null ? 1 : 0) +
    Object.values(value.facets).reduce((n, a) => n + a.length, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="relative inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-header-border bg-card px-4 text-[13px] font-semibold text-foreground shadow-sm transition-all hover:border-sage hover:bg-sage-soft/60 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter & Sort
          {activeCount > 0 && (
            <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-sage px-1.5 text-[11px] font-bold text-sage-foreground">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[92vw] max-w-md flex-col bg-background p-0">
        <div className="flex items-center justify-between border-b border-header-border/70 px-5 py-4">
          <h2 className="font-display text-[20px] font-medium tracking-tight">Filter & Sort</h2>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-[12px] font-semibold text-sage hover:underline"
            >
              Clear all ({activeCount})
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <CategorySidebar activePath={activePath} />
          <div className="my-6 h-px bg-header-border/70" />
          <DynamicFilterSidebar facets={facets} value={value} onChange={onChange} onReset={onReset} loading={loading} />
        </div>
        <div className="border-t border-header-border bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <SheetClose asChild>
            <button
              type="button"
              className="w-full rounded-full bg-sage py-3 text-[14px] font-semibold text-sage-foreground shadow-sm transition-all hover:bg-sage/90"
            >
              Show {resultCount.toLocaleString()} {resultCount === 1 ? "product" : "products"}
            </button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default FilterDrawer;
