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
              className={`group relative flex h-[96px] min-w-[190px] sm:min-w-[220px] flex-1 items-center gap-4 overflow-hidden rounded-[14px] bg-card px-4 ring-1 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${
                active
                  ? "ring-sage shadow-card"
                  : "ring-header-border/80 shadow-soft hover:ring-sage/40 hover:shadow-card"
              }`}
            >
              {/* gradient wash on hover */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sage-soft/0 via-sage-soft/0 to-sage-soft/40 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <span
                aria-hidden
                className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-[26px] transition-all duration-500 ${
                  active
                    ? "bg-sage text-sage-foreground shadow-soft"
                    : "bg-sage-soft/60 group-hover:bg-sage-soft group-hover:scale-105"
                }`}
              >
                {c.emoji}
              </span>
              <span className="relative flex flex-col">
                <span className="font-display text-[17px] font-medium leading-tight text-foreground">
                  {c.label}
                </span>
                <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground/45 transition-colors group-hover:text-sage">
                  Shop now →
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;