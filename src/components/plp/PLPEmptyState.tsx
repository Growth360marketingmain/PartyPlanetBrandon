import { SlidersHorizontal } from "lucide-react";

type Props = {
  variant: "no-products" | "no-results";
  categoryName?: string;
  onClear?: () => void;
  suggestions?: React.ReactNode;
};

const PLPEmptyState = ({ variant, categoryName, onClear, suggestions }: Props) => (
  <div className="rounded-3xl border-2 border-dashed border-header-border bg-card/40 p-12 text-center">
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft/60">
      <SlidersHorizontal className="h-6 w-6 text-foreground/60" />
    </div>
    {variant === "no-products" ? (
      <>
        <h3 className="text-lg font-semibold text-foreground">Coming soon</h3>
        <p className="mt-1 text-sm text-foreground/60">
          Products in {categoryName ? <span className="font-semibold text-foreground">{categoryName}</span> : "this collection"} will appear here.
        </p>
        {suggestions && <div className="mt-5 flex flex-wrap justify-center gap-2">{suggestions}</div>}
      </>
    ) : (
      <>
        <h3 className="text-lg font-semibold text-foreground">No products match your filters</h3>
        <p className="mt-1 text-sm text-foreground/60">Try removing a filter or two.</p>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="mt-5 inline-flex items-center rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background hover:opacity-90"
          >
            Clear filters
          </button>
        )}
      </>
    )}
  </div>
);

export default PLPEmptyState;