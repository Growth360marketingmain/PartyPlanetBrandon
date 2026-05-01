import { SlidersHorizontal } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import FilterSidebar, { type FiltersState } from "./FilterSidebar";
import CategorySidebar from "@/components/shop/CategorySidebar";

export const FilterDrawer = ({
  value,
  onChange,
  onReset,
  resultCount,
  activePath,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
  onReset: () => void;
  resultCount: number;
  activePath?: string[];
}) => (
  <Sheet>
    <SheetTrigger asChild>
      <button
        type="button"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-header-border bg-white px-4 text-[13px] font-medium text-foreground hover:bg-sage-soft lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters & Categories
      </button>
    </SheetTrigger>
    <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto bg-background p-5">
      <h2 className="mb-5 font-display text-[22px] font-medium tracking-tight">Browse</h2>
      <CategorySidebar activePath={activePath} />
      <div className="my-6 h-px bg-header-border/70" />
      <FilterSidebar value={value} onChange={onChange} onReset={onReset} activePath={activePath} />
      <div className="sticky bottom-0 -mx-5 mt-8 border-t border-header-border bg-background p-5">
        <SheetClose asChild>
          <button
            type="button"
            className="w-full rounded-full bg-sage py-3 text-[14px] font-semibold text-sage-foreground hover:bg-sage/90"
          >
            Show {resultCount} {resultCount === 1 ? "product" : "products"}
          </button>
        </SheetClose>
      </div>
    </SheetContent>
  </Sheet>
);

export default FilterDrawer;
