import { LayoutGrid, Rows3, SlidersHorizontal } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SORT_OPTIONS, type SortKey } from "@/lib/mockProducts";

type Props = {
  visibleCount: number;
  totalCount: number;
  sort: SortKey;
  onSortChange: (s: SortKey) => void;
  density: "comfortable" | "compact";
  onDensityChange: (d: "comfortable" | "compact") => void;
  hasFilters: boolean;
  activeFilterCount: number;
  mobileFilterPanel?: React.ReactNode;
  mobileOpen: boolean;
  onMobileOpenChange: (o: boolean) => void;
};

const PLPToolbar = ({
  visibleCount,
  totalCount,
  sort,
  onSortChange,
  density,
  onDensityChange,
  hasFilters,
  activeFilterCount,
  mobileFilterPanel,
  mobileOpen,
  onMobileOpenChange,
}: Props) => (
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-header-border/60 pb-4">
    <div className="flex items-center gap-3">
      {hasFilters && (
        <div className="md:hidden">
          <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-header-border bg-card px-4 py-2 text-sm font-medium text-foreground"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 text-[11px] font-bold text-background">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto bg-background p-4">
              <div className="mt-2">{mobileFilterPanel}</div>
            </SheetContent>
          </Sheet>
        </div>
      )}
      <p className="text-sm text-foreground/60">
        <span className="font-semibold text-foreground">{visibleCount}</span>{" "}
        {visibleCount === 1 ? "product" : "products"}
        {visibleCount !== totalCount && <span className="text-foreground/40"> of {totalCount}</span>}
      </p>
    </div>

    <div className="flex items-center gap-3">
      <div className="hidden md:inline-flex h-9 items-center rounded-full border border-header-border bg-card p-1">
        <button
          type="button"
          onClick={() => onDensityChange("comfortable")}
          aria-label="Comfortable view"
          aria-pressed={density === "comfortable"}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
            density === "comfortable" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDensityChange("compact")}
          aria-label="Compact view"
          aria-pressed={density === "compact"}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
            density === "compact" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"
          }`}
        >
          <Rows3 className="h-3.5 w-3.5" />
        </button>
      </div>

      <Select value={sort} onValueChange={(v) => onSortChange(v as SortKey)}>
        <SelectTrigger className="h-9 w-[180px] rounded-full border-header-border bg-card text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </div>
);

export default PLPToolbar;