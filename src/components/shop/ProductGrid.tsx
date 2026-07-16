import type { Product } from "@/lib/woo";
import { cn } from "@/lib/utils";
import ProductCard from "./ProductCard";
import MobileProductCard from "@/components/mobile/MobileProductCard";
import { useIsMobile } from "@/hooks/use-mobile";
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
  <div className="flex flex-col overflow-hidden rounded-[14px] bg-card ring-1 ring-header-border/80 shadow-soft">
    <div className="aspect-square w-full animate-pulse bg-sage-soft/50" />
    <div className="flex flex-col gap-2 p-4">
      <div className="h-3 w-1/3 animate-pulse rounded bg-sage-soft/70" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-sage-soft/70" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-sage-soft/70" />
      <div className="mt-2 h-10 w-full animate-pulse rounded-full bg-sage-soft/60" />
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
  const isMobile = useIsMobile();

  // Realtime stock subscriptions on grids fan out to every visitor and drive
  // Cloud Realtime credit usage. Grids show cached stock; live subscriptions
  // are limited to PDPs where accuracy matters most.
  const live: Record<number, { stockQuantity: number | null; stockStatus: string | null }> = {};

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
      {products.map((p, i) =>
        isMobile ? (
          <MobileProductCard
            key={p.id}
            product={p}
            priority={i < 4}
            liveStockQuantity={live[Number(p.id)]?.stockQuantity}
            liveStockStatus={live[Number(p.id)]?.stockStatus}
          />
        ) : (
          <ProductCard
            key={p.id}
            product={p}
            showCategory={showCategory}
            priority={i < 4}
            index={i}
            liveStockQuantity={live[Number(p.id)]?.stockQuantity}
            liveStockStatus={live[Number(p.id)]?.stockStatus}
          />
        ),
      )}
    </div>
  );
};

export default ProductGrid;