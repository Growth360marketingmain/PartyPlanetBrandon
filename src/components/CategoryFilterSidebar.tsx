import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { FilterState } from "@/lib/mockProducts";

/**
 * Left filter sidebar for category pages. Stateless — parent owns
 * `filters` and applies them to the product grid in real time.
 *
 * `available` lets us hide groups that have no values in the current
 * product set, so we don't show empty filter sections.
 */
type Props = {
  filters: FilterState;
  available: { gender: string[]; size: string[]; season: string[] };
  onToggle: (group: keyof FilterState, value: string) => void;
  onClear: () => void;
  totalCount: number;
  visibleCount: number;
};

const groupLabels: Record<keyof FilterState, string> = {
  gender: "Gender / Age",
  size: "Size",
  season: "Season",
};

const CategoryFilterSidebar = ({
  filters,
  available,
  onToggle,
  onClear,
  totalCount,
  visibleCount,
}: Props) => {
  const activeCount =
    filters.gender.size + filters.size.size + filters.season.size;

  return (
    <aside className="w-full">
      <div className="rounded-2xl border border-header-border bg-card p-4 md:p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Filters</h2>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 text-xs font-medium text-sage hover:underline"
            >
              <X className="h-3 w-3" />
              Clear ({activeCount})
            </button>
          )}
        </div>

        <p className="mt-1 text-xs text-header-muted">
          Showing <span className="font-semibold text-foreground">{visibleCount}</span> of {totalCount}
        </p>

        {(Object.keys(groupLabels) as Array<keyof FilterState>).map((group) => {
          const values = available[group];
          if (values.length === 0) return null;
          return (
            <div key={group} className="mt-5 border-t border-header-border pt-4">
              <h3 className="text-sm font-semibold text-foreground">
                {groupLabels[group]}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {values.map((value) => {
                  const id = `flt-${group}-${value}`;
                  const checked = filters[group].has(value);
                  return (
                    <li key={value}>
                      <label
                        htmlFor={id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm text-foreground hover:bg-sage-soft/50"
                      >
                        <Checkbox
                          id={id}
                          checked={checked}
                          onCheckedChange={() => onToggle(group, value)}
                        />
                        <span className="select-none">{value}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        {available.gender.length === 0 &&
          available.size.length === 0 &&
          available.season.length === 0 && (
            <p className="mt-4 text-sm text-header-muted">
              No filters available for this category yet.
            </p>
          )}
      </div>
    </aside>
  );
};

export default CategoryFilterSidebar;