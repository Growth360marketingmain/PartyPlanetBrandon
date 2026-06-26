import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { useCategories } from "@/lib/woo";

type SuggestedCategoriesProps = {
  heading?: string;
  limit?: number;
  className?: string;
  showArrow?: boolean;
};

/**
 * Reusable suggested category pill group.
 *
 * Improvements:
 * - Handles empty/loading-like states gracefully.
 * - Supports optional limit.
 * - Better focus states and tap targets.
 * - Cleaner heading semantics.
 * - More premium hover motion.
 */
export const SuggestedCategories = ({
  heading = "Popular categories",
  limit,
  className = "",
  showArrow = false,
}: SuggestedCategoriesProps) => {
  const categories = useCategories();
  const visibleCategories =
    typeof limit === "number" ? categories.slice(0, limit) : categories;

  if (!visibleCategories.length) {
    return null;
  }

  return (
    <section className={className} aria-labelledby="suggested-categories-heading">
      <h3
        id="suggested-categories-heading"
        className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground/60"
      >
        {heading}
      </h3>

      <div className="flex flex-wrap gap-2">
        {visibleCategories.map((category) => (
          <Link
            key={category.slug}
            to={`/shop/${category.slug}`}
            className="group inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-foreground shadow-sm ring-1 ring-black/[0.06] transition-all duration-200 hover:-translate-y-0.5 hover:text-party-green hover:ring-sage/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40 focus-visible:ring-offset-2"
          >
            {category.emoji && (
              <span aria-hidden="true" className="text-[15px] leading-none">
                {category.emoji}
              </span>
            )}

            <span>{category.label}</span>

            {showArrow && (
              <ArrowRight
                className="h-3.5 w-3.5 opacity-40 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-80"
                aria-hidden="true"
              />
            )}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default SuggestedCategories;
