import { useMemo, useState } from "react";
import { ChevronDown, LayoutGrid, SlidersHorizontal, X } from "lucide-react";
import CategorySidebar from "@/components/shop/CategorySidebar";
import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

/**
 * Premium desktop sidebar — unified panel.
 *
 *  ┌──────────────────────────────────┐
 *  │ ▸ Browse Categories      [open]  │   header is a tap target
 *  │ ─────────────────────────────────│
 *  │   tree (max ~38vh, own scroll)   │   collapses SMOOTHLY now
 *  ├──────────────────────────────────┤
 *  │  Filters    [3]      Clear all × │   sticky header (counts + reset)
 *  │ ─────────────────────────────────│
 *  │  ▾ Color                         │
 *  │  ▾ Size                          │   independent scroll, always fills
 *  │  ▾ Price                         │   remaining viewport height
 *  └──────────────────────────────────┘
 *
 * Each pane still has its OWN scroll container with a hard max-height, so the
 * browse tree can never push filters off-screen.
 *
 * FEEL PASS (what changed vs. the previous version):
 *  - Browse Categories now animates open/closed via the grid-template-rows
 *    0fr↔1fr trick instead of mounting/unmounting. You can't transition
 *    height:auto, so this is the correct way to glide to an unknown content
 *    height. Motion is disabled for prefers-reduced-motion.
 *  - The toggle is wired up for a11y (aria-controls + region), and the panel
 *    goes `inert` when collapsed so hidden category links leave the tab order
 *    and the screen-reader tree.
 *  - The divider sits on the clipping layer so it collapses with the content
 *    (no stray hairline under the header when closed).
 *  - Subtle active/press state on the header for responsive touch feedback.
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
  const [browseOpen, setBrowseOpen] = useState(true);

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
      {/* ── Browse Categories ─────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setBrowseOpen((v) => !v)}
        aria-expanded={browseOpen}
        aria-controls="shop-sidebar-browse"
        className="group flex flex-none items-center justify-between gap-2 border-b border-header-border/50 bg-gradient-to-b from-sage-soft/30 to-card px-5 py-3 text-left transition-colors hover:from-sage-soft/50 active:from-sage-soft/60"
      >
        <span className="flex items-center gap-2">
          <span className="grid h-7 w-7 flex-none place-items-center rounded-md bg-sage-soft/70 text-sage">
            <LayoutGrid className="h-3.5 w-3.5" />
          </span>
          <span className="font-display text-[13.5px] font-semibold tracking-tight text-foreground">
            Browse Categories
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-foreground/55 transition-transform duration-300 ease-out motion-reduce:transition-none ${
            browseOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Collapsible region: grid-rows 0fr↔1fr animates to the content's
          natural height. The middle layer clips + carries the divider so the
          border collapses too. `inert` removes hidden links from tab/AT order. */}
      <div
        id="shop-sidebar-browse"
        role="region"
        aria-label="Browse categories"
        className={`grid flex-none transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          browseOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
        {...(!browseOpen ? { inert: "" } : {})}
      >
        <div className="min-h-0 overflow-hidden border-b border-header-border/50">
          <div
            className={`overflow-y-auto px-4 py-3 transition-opacity duration-200 motion-reduce:transition-none sm:px-5 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/10 hover:[&::-webkit-scrollbar-thumb]:bg-foreground/20 ${
              browseOpen ? "opacity-100" : "opacity-0"
            }`}
            style={{ maxHeight: "38vh" }}
          >
            <CategorySidebar activePath={activePath} />
          </div>
        </div>
      </div>

      {/* ── Filters ───────────────────────────────────────────── */}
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
