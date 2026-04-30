import { useCategories } from "@/lib/woo";

export interface FiltersState {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  onSaleOnly?: boolean;
}

export const FilterSidebar = ({
  value,
  onChange,
  onReset,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
  onReset: () => void;
}) => {
  const categories = useCategories();

  const setCategory = (slug?: string) => onChange({ ...value, category: slug });

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h3 className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground/60">
          Categories
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => setCategory(undefined)}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-[14px] transition-colors ${
                !value.category
                  ? "bg-sage-soft font-semibold text-foreground"
                  : "text-foreground/75 hover:bg-sage-soft/60"
              }`}
            >
              <span>All products</span>
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => setCategory(c.slug)}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-[14px] transition-colors ${
                  value.category === c.slug
                    ? "bg-sage-soft font-semibold text-foreground"
                    : "text-foreground/75 hover:bg-sage-soft/60"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden>{c.emoji}</span>
                  {c.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground/60">
          Price
        </h3>
        <div className="flex items-center gap-2">
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] text-foreground/60">Min</span>
            <div className="flex items-center rounded-md border border-input bg-background px-2.5">
              <span className="text-[13px] text-foreground/50">$</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={value.minPrice ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    minPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="h-9 w-full bg-transparent px-1 text-[14px] focus:outline-none"
                placeholder="0"
              />
            </div>
          </label>
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] text-foreground/60">Max</span>
            <div className="flex items-center rounded-md border border-input bg-background px-2.5">
              <span className="text-[13px] text-foreground/50">$</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={value.maxPrice ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    maxPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="h-9 w-full bg-transparent px-1 text-[14px] focus:outline-none"
                placeholder="100"
              />
            </div>
          </label>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground/60">
          Offers
        </h3>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[14px] hover:bg-sage-soft/60">
          <input
            type="checkbox"
            checked={!!value.onSaleOnly}
            onChange={(e) => onChange({ ...value, onSaleOnly: e.target.checked })}
            className="h-4 w-4 rounded border-input accent-[hsl(var(--sage))]"
          />
          <span>On sale only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="self-start text-[13px] font-medium text-foreground/70 underline underline-offset-4 hover:text-foreground"
      >
        Reset filters
      </button>
    </div>
  );
};

export default FilterSidebar;