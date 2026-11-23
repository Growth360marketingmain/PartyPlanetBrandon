import { LayoutGrid, List } from "lucide-react";
import SortDropdown, { type SortValue } from "@/components/shop/filters/SortDropdown";
import { cn } from "@/lib/utils";

export type ViewMode = "grid" | "list";
export const PER_PAGE_OPTIONS = [16, 32, 64] as const;
export type PerPage = (typeof PER_PAGE_OPTIONS)[number];

type Props = {
  total: number;
  page: number;
  perPage: PerPage;
  setPerPage: (n: PerPage) => void;
  view: ViewMode;
  setView: (v: ViewMode) => void;
  sort: SortValue;
  setSort: (s: SortValue) => void;
  loading?: boolean;
  filterSlot?: React.ReactNode;
};

export const ShopToolbar = ({
  total,
  page,
  perPage,
  setPerPage,
  view,
  setView,
  sort,
  setSort,
  loading,
  filterSlot,
}: Props) => {
  const start = total === 0 ? 0 : (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);
  void setPerPage;

  const toggleBtn = (active: boolean) =>
    cn(
      "inline-flex h-8 w-8 items-center justify-center rounded-[5px] transition-colors",
      active ? "bg-background text-foreground shadow-sm ring-1 ring-border-subtle" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <div className="sticky top-[var(--header-height,0px)] z-40 mb-5 border-b border-border-subtle bg-background/95 backdrop-blur-md lg:top-24 lg:z-20">
      <div className="flex min-h-[56px] items-center gap-2 py-2.5 sm:gap-3">
        {/* View toggle */}
        <div className="hidden h-10 items-center gap-0.5 rounded-md bg-secondary p-1 sm:inline-flex">
          <button type="button" onClick={() => setView("list")} aria-label="List view" aria-pressed={view === "list"} className={toggleBtn(view === "list")}>
            <List className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button type="button" onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"} className={toggleBtn(view === "grid")}>
            <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <p className="hidden min-w-0 flex-1 truncate text-[13px] text-muted-foreground sm:block">
          {loading ? (
            <span className="inline-block h-4 w-32 animate-pulse rounded bg-secondary align-middle" />
          ) : total === 0 ? (
            <>No products</>
          ) : (
            <>
              Showing <span className="tabular-nums text-foreground">{start.toLocaleString()}–{end.toLocaleString()}</span> of{" "}
              <span className="tabular-nums text-foreground">{total.toLocaleString()}</span>
            </>
          )}
        </p>

        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          {filterSlot}
          <SortDropdown value={sort} onChange={setSort} />
        </div>
      </div>
    </div>
  );
};

export default ShopToolbar;