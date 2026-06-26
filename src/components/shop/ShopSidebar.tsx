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
    <div className="sticky top-24 flex flex-col gap-4">
      {/* Section 1 — Shop by Category. Bounded so a long tree never buries filters. */}
      <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(20,20,30,0.04),0_18px_40px_-22px_rgba(20,20,30,0.12)]">
        <SectionHeader
          icon={<LayoutGrid className="h-3.5 w-3.5" />}
          label="Shop by Category"
          hint="Browse the store"
        />
        <div
          className="min-h-0 overflow-y-auto px-4 py-4 sm:px-5 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/15 hover:[&::-webkit-scrollbar-thumb]:bg-foreground/25"
          style={{ maxHeight: "min(48vh, 520px)" }}
        >
          <CategorySidebar activePath={activePath} />
        </div>
      </section>

      {/* Section 2 — Refine Results */}
      <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(20,20,30,0.04),0_18px_40px_-22px_rgba(20,20,30,0.12)]">
        <SectionHeader
          icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
          label="Refine Results"
          hint="Narrow this page"
          badge={activeFilterCount > 0 ? activeFilterCount : undefined}
        />
        {activeFilterCount > 0 && (
          <div className="border-b border-header-border/60 bg-sage-soft/20 px-4 py-2 sm:px-5">
            <button
              type="button"
              onClick={reset}
              className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-header-border/60 bg-card px-3 py-1.5 text-[11.5px] font-semibold text-foreground/65 transition-all hover:border-sage hover:bg-sage-soft/40 hover:text-sage"
            >
              Clear {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <div
          className="min-h-0 overflow-y-auto px-4 py-4 sm:px-5 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/15 hover:[&::-webkit-scrollbar-thumb]:bg-foreground/25"
          style={{ maxHeight: "min(60vh, 720px)" }}
        >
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

const SectionHeader = ({
  icon,
  label,
  hint,
  badge,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  badge?: number;
}) => (
  <header className="flex items-center justify-between gap-2 border-b border-header-border/60 bg-gradient-to-b from-[hsl(45,42%,98%)] to-card px-4 py-3 sm:px-5">
    <div className="flex items-center gap-2">
      <span className="grid h-7 w-7 flex-none place-items-center rounded-md bg-sage-soft/60 text-sage">
        {icon}
      </span>
      <div className="leading-tight">
        <p className="font-display text-[13.5px] font-semibold tracking-tight text-foreground">
          {label}
        </p>
        <p className="text-[10.5px] uppercase tracking-[0.14em] text-foreground/50">
          {hint}
        </p>
      </div>
    </div>
    {badge != null && (
      <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-sage px-1.5 text-[10.5px] font-bold text-sage-foreground">
        {badge}
      </span>
    )}
  </header>
);

export default ShopSidebar;