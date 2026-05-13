import { useMemo, useState } from "react";
import { LayoutGrid, SlidersHorizontal, X } from "lucide-react";
import CategorySidebar from "@/components/shop/CategorySidebar";
import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

/**
 * Premium sidebar shell with two tabs (Browse / Refine). Each tab owns its
 * own scroll area so accordions and long lists never get clipped by the
 * sticky viewport. The shell stays sticky; only the active panel scrolls.
 */
export const SidebarTabs = ({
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
  const [tab, setTab] = useState<"browse" | "refine">("browse");

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.onSaleOnly) n++;
    if (filters.minPrice != null) n++;
    if (filters.maxPrice != null) n++;
    for (const arr of Object.values(filters.facets)) n += arr.length;
    return n;
  }, [filters]);

  return (
    <div
      className="sticky top-24 flex flex-col overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(20,20,30,0.04),0_18px_40px_-20px_rgba(20,20,30,0.14)]"
      style={{ height: "calc(100vh - 7rem)" }}
    >
      {/* Tab switcher */}
      <div className="flex-none border-b border-header-border/60 bg-gradient-to-b from-[hsl(45,42%,98%)] to-card p-2">
        <div
          role="tablist"
          aria-label="Sidebar mode"
          className="relative grid grid-cols-2 gap-1 rounded-xl bg-sage-soft/40 p-1"
        >
          <TabButton
            active={tab === "browse"}
            onClick={() => setTab("browse")}
            icon={<LayoutGrid className="h-3.5 w-3.5" />}
            label="Browse"
          />
          <TabButton
            active={tab === "refine"}
            onClick={() => setTab("refine")}
            icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
            label="Refine"
            badge={activeFilterCount > 0 ? activeFilterCount : undefined}
          />
        </div>

        {tab === "refine" && activeFilterCount > 0 && (
          <button
            type="button"
            onClick={reset}
            className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-header-border/60 bg-card px-3 py-1.5 text-[11.5px] font-semibold text-foreground/65 transition-all hover:border-sage hover:bg-sage-soft/40 hover:text-sage"
          >
            Clear {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Scrollable panel — each tab owns its own scroll context */}
      <div
        className="min-h-0 flex-1 overflow-y-auto px-5 py-5
                   [scrollbar-width:thin] [scrollbar-color:hsl(var(--sage)/0.3)_transparent]"
      >
        {tab === "browse" ? (
          <CategorySidebar activePath={activePath} />
        ) : (
          <DynamicFilterSidebar
            facets={facets}
            value={filters}
            onChange={setFilters}
            onReset={reset}
            loading={facetsLoading}
          />
        )}
      </div>
    </div>
  );
};

const TabButton = ({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={active}
    onClick={onClick}
    className={`relative inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
      active
        ? "bg-card text-foreground shadow-[0_2px_4px_rgba(20,20,30,0.08),0_8px_18px_-10px_rgba(20,20,30,0.18)] ring-1 ring-header-border/50"
        : "text-foreground/55 hover:text-foreground"
    }`}
  >
    {icon}
    <span>{label}</span>
    {badge != null && (
      <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sage px-1.5 text-[10.5px] font-bold text-sage-foreground">
        {badge}
      </span>
    )}
  </button>
);

export default SidebarTabs;