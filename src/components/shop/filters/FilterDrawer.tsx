import { SlidersHorizontal, X } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import DynamicFilterSidebar, { type DynamicFiltersState } from "./DynamicFilterSidebar";
import CategorySidebar from "@/components/shop/CategorySidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

/**
 * Premium mobile/tablet filter bottom-sheet.
 *
 *  - Trigger: pill button in the sticky toolbar (lg:hidden).
 *  - Sheet:   slides up from the bottom, rounded top corners, drag handle.
 *  - Body:    scrollable filter accordions, max-h ~85vh.
 *  - Footer:  pinned — "Clear all" + "Show N products".
 */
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
          Filter
          {activeCount > 0 && (
            <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-sage px-1.5 text-[11px] font-bold text-sage-foreground">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="flex h-[88vh] max-h-[88vh] flex-col gap-0 rounded-t-3xl border-t border-header-border/60 bg-background p-0 shadow-[0_-12px_40px_-12px_rgba(15,30,25,0.25)]"
      >
        {/* Drag handle */}
        <div className="pointer-events-none flex flex-none justify-center pt-2.5">
          <span aria-hidden className="h-1.5 w-10 rounded-full bg-foreground/15" />
        </div>

        {/* Header */}
        <header className="flex flex-none items-center justify-between gap-3 px-5 pb-3 pt-2.5">
          <SheetTitle className="font-display text-[18px] font-semibold tracking-tight text-foreground">
            Filter Products
            {activeCount > 0 && (
              <span className="ml-2 inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-sage px-1.5 text-[11px] font-bold text-sage-foreground">
                {activeCount}
              </span>
            )}
          </SheetTitle>
          <SheetClose className="grid h-9 w-9 place-items-center rounded-full text-foreground/55 transition-colors hover:bg-sage-soft/60 hover:text-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close filters</span>
          </SheetClose>
        </header>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-header-border/50 px-5 pb-6 pt-4 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/10">
          <DynamicFilterSidebar
            facets={facets}
            value={value}
            onChange={onChange}
            onReset={onReset}
            loading={loading}
          />

          {/* Compact category browser at the bottom — never the focus on mobile,
              but still reachable without leaving the drawer. */}
          <div className="mt-6 rounded-2xl border border-header-border/60 bg-sage-soft/15 p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/55">
              Browse categories
            </p>
            <CategorySidebar activePath={activePath} />
          </div>
        </div>

        {/* Sticky footer */}
        <footer className="flex flex-none items-center gap-3 border-t border-header-border/60 bg-card/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <button
            type="button"
            onClick={onReset}
            disabled={activeCount === 0}
            className="inline-flex h-12 flex-none items-center justify-center rounded-full border border-header-border/80 bg-card px-5 text-[13px] font-semibold text-foreground/75 transition-all hover:border-sage hover:text-sage disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear all
          </button>
          <SheetClose asChild>
            <button
              type="button"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-sage px-4 text-[14px] font-bold tracking-tight text-sage-foreground shadow-[0_8px_22px_-10px_hsl(var(--sage)/0.6)] transition-transform active:scale-[0.98]"
            >
              Show {resultCount.toLocaleString()} {resultCount === 1 ? "product" : "products"}
            </button>
          </SheetClose>
        </footer>
      </SheetContent>
    </Sheet>
  );
};

export default FilterDrawer;
