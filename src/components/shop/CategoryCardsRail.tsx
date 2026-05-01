import { Link } from "react-router-dom";
import { useCategories } from "@/lib/woo";

/**
 * Horizontal rail of category cards (matches reference screenshot).
 * Used at the top of Shop / Category / Search pages.
 */
export const CategoryCardsRail = ({
  activeSlug,
}: {
  activeSlug?: string;
}) => {
  const categories = useCategories();
  return (
    <div className="-mx-3 sm:-mx-4 md:-mx-6">
      <div className="rail-scroll flex gap-3 overflow-x-auto px-3 sm:px-4 md:px-6 pb-1">
        {categories.map((c) => {
          const active = activeSlug === c.slug;
          return (
            <Link
              key={c.slug}
              to={`/shop?category=${c.slug}`}
              className={`group flex h-[88px] min-w-[180px] sm:min-w-[210px] flex-1 items-center gap-3 rounded-[10px] bg-card px-4 ring-1 transition-all hover:-translate-y-0.5 ${
                active
                  ? "ring-sage shadow-[0_4px_10px_-4px_rgba(0,0,0,0.08)]"
                  : "ring-header-border hover:ring-sage/40"
              }`}
            >
              <span
                aria-hidden
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sage-soft/60 text-2xl"
              >
                {c.emoji}
              </span>
              <span className="text-[15px] font-semibold text-foreground/85 group-hover:text-foreground">
                {c.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;