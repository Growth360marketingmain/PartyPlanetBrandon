import { Link } from "react-router-dom";
import { useLiveWooCategories } from "@/lib/woo/useLiveWooCategories";
import { cn } from "@/lib/utils";

/**
 * Top-level Woo category tiles shown at the top of the new Shop layout.
 * Mobile: horizontal snap-scroll. md+: 6-column grid.
 */
export const TopCategoryGrid = ({ className }: { className?: string }) => {
  const { tree, loading } = useLiveWooCategories();

  const tops = tree
    .filter((n) => !n.force_hidden && (n.visible_on_frontend ?? true))
    .filter((n) => (n.descendant_product_count ?? n.product_count ?? 0) > 0)
    .slice(0, 12);

  if (loading) {
    return (
      <div className={cn("grid grid-cols-3 gap-3 md:grid-cols-6", className)}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-2xl bg-foreground/5" />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 md:pb-0",
        className,
      )}
    >
      {tops.map((cat) => (
        <Link
          key={cat.id}
          to={`/shop/${cat.slug}`}
          className="group flex w-[112px] shrink-0 snap-start flex-col items-center gap-2 md:w-auto"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-header-border/70 bg-sage-soft/40 shadow-[0_1px_2px_rgba(15,30,25,0.04),0_10px_24px_-18px_rgba(15,30,25,0.18)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-sage/40 group-hover:shadow-[0_4px_10px_-4px_rgba(15,30,25,0.08),0_20px_40px_-20px_rgba(15,30,25,0.25)]">
            <div className="absolute inset-0 flex items-center justify-center text-center">
              <span className="px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/70 line-clamp-3">
                {cat.name}
              </span>
            </div>
          </div>
          <p className="line-clamp-1 text-center text-[11.5px] font-semibold text-foreground/80 md:text-[12.5px]">
            {cat.name}
          </p>
        </Link>
      ))}
    </div>
  );
};

export default TopCategoryGrid;