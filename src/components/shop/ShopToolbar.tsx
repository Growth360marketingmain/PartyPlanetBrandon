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
    <div className="sticky top-[var(--header-height,0px)] z-40 mb-4 border-b border-foreground/10 bg-background/95 backdrop-blur-md lg:top-24 lg:z-20">
      <div className="flex min-h-14 items-center gap-3 px-0.5 py-2.5 sm:px-1 lg:px-2">
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground/65">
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

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {filterSlot}

          {/* Per-page selector */}
          <Select value={String(perPage)} onValueChange={(v) => setPerPage(Number(v) as PerPage)}>
            <SelectTrigger className="hidden h-11 w-[108px] rounded-lg border-foreground/12 bg-background text-[13px] font-semibold shadow-none transition-colors hover:border-foreground/30 sm:flex">
              <span className="mr-1 text-foreground/55">Show</span>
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
          <div className="hidden h-11 items-center rounded-lg border border-foreground/12 bg-background p-1 sm:inline-flex">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all",
                view === "grid"
                  ? "bg-primary text-primary-foreground shadow-sm"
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
                  ? "bg-primary text-primary-foreground shadow-sm"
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