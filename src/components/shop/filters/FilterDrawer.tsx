import { SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import FilterSidebar, { type FiltersState } from "./FilterSidebar";

export const FilterDrawer = ({
  value,
  onChange,
  onReset,
  resultCount,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
  onReset: () => void;
  resultCount: number;
}) => (
  <Sheet>
    <SheetTrigger asChild>
      <button
        type="button"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-header-border bg-white px-4 text-[13px] font-medium text-foreground hover:bg-sage-soft lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters
      </button>
    </SheetTrigger>
    <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto bg-background p-5">
      <h2 className="mb-5 text-[18px] font-bold tracking-tight">Filters</h2>
      <FilterSidebar value={value} onChange={onChange} onReset={onReset} />
      <div className="sticky bottom-0 -mx-5 mt-8 border-t border-header-border bg-background p-5">
        <button
          type="button"
          className="w-full rounded-full bg-sage py-3 text-[14px] font-semibold text-sage-foreground hover:bg-sage/90"
          onClick={(e) => {
            const closeBtn = (e.currentTarget.closest("[role='dialog']") as HTMLElement | null)?.querySelector(
              "[data-radix-dialog-close]",
            ) as HTMLButtonElement | null;
            closeBtn?.click();
          }}
        >
          Show {resultCount} {resultCount === 1 ? "product" : "products"}
        </button>
      </div>
    </SheetContent>
  </Sheet>
);

export default FilterDrawer;