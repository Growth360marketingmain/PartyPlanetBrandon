import type { Product } from "@/lib/woo";
import { cn } from "@/lib/utils";
import ShopProductCard from "./ShopProductCard";
import EmptyState from "./EmptyState";

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  showCategory?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Max columns at the largest breakpoint. Lower breakpoints scale down sensibly. */
  columns?: 2 | 3 | 4;
  className?: string;
}

const SkeletonCard = () => (
  <div className="flex flex-col">
    <div className="aspect-[4/5] w-full animate-pulse rounded-lg bg-secondary" />
    <div className="flex flex-col gap-2 pt-3">
      <div className="h-3 w-1/3 animate-pulse rounded bg-secondary" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-secondary" />
      <div className="h-4 w-1/4 animate-pulse rounded bg-secondary" />
    </div>
  </div>
);

const gridClassByColumns = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
} as const;

// Tighter gap on mobile (12px) — matches the mobile product card padding.
const GRID_CLASS = "grid gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-10 lg:gap-x-6";

export const ProductGrid = ({
  products,
  isLoading = false,
  showCategory = true,
  emptyTitle,
  emptyDescription,
  columns = 4,
  className,
}: ProductGridProps) => {
  const gridClass = gridClassByColumns[columns];
  void showCategory;
  // Grids show cached stock; live stock subscriptions are limited to PDPs
  // (realtime on grids fans out to every visitor and drives credit usage).

  if (isLoading) {
    const count = columns === 2 ? 4 : columns === 3 ? 6 : 8;
    return (
      <div className={cn(GRID_CLASS, gridClass, className)}>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        title={emptyTitle ?? "No products found"}
        description={
          emptyDescription ?? "Try adjusting your filters or browse our full catalog."
        }
      />
    );
  }

  return (
    <div className={cn(GRID_CLASS, gridClass, className)}>
      {products.map((p, i) => (
        <ShopProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
};

export default ProductGrid;