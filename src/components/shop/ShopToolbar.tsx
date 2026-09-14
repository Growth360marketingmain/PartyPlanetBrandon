import { LayoutGrid, List } from "lucide-react";
import SortDropdown, { type SortValue } from "@/components/shop/filters/SortDropdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

  return (
    <div className="sticky top-[var(--header-height,0px)] z-40 mb-4 overflow-hidden rounded-2xl border border-header-border/70 bg-card/95 backdrop-blur-md shadow-[0_1px_2px_rgba(15,30,25,0.04),0_10px_30px_-20px_rgba(15,30,25,0.18)] lg:top-24 lg:z-20">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
        {filterSlot}

        {/* Result count — always visible, compact on phones so shoppers
            always know how many items their filters returned. */}
        <p className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/65 sm:text-[13px]">
          {loading ? (
            <span className="inline-block h-4 w-28 animate-pulse rounded bg-sage-soft/60 align-middle sm:w-40" />
          ) : total === 0 ? (
            <>No products</>
          ) : (
            <>
              <span className="hidden sm:inline">
                Showing{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {start.toLocaleString()}–{end.toLocaleString()}
                </strong>{" "}
                of{" "}
              </span>
              <strong className="font-semibold text-foreground tabular-nums">
                {total.toLocaleString()}
              </strong>{" "}
              results
            </>
          )}
        </p>

        <div className="ml-auto flex items-center gap-2">
          {/* Per-page selector */}
          <Select value={String(perPage)} onValueChange={(v) => setPerPage(Number(v) as PerPage)}>
            <SelectTrigger className="h-10 w-[110px] rounded-full border-header-border/80 bg-card text-[13px] font-medium shadow-soft transition-colors hover:border-sage/50">
              <span className="mr-1 text-foreground/70">Show:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PER_PAGE_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)} className="text-[13px] font-medium">
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* View toggle */}
          <div className="hidden h-10 items-center rounded-full border border-header-border/80 bg-card p-1 shadow-soft sm:inline-flex">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all",
                view === "grid"
                  ? "bg-sage text-sage-foreground shadow-sm"
                  : "text-foreground/70 hover:text-foreground",
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all",
                view === "list"
                  ? "bg-sage text-sage-foreground shadow-sm"
                  : "text-foreground/70 hover:text-foreground",
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <SortDropdown value={sort} onChange={setSort} />
        </div>
      </div>
    </div>
  );
};

export default ShopToolbar;