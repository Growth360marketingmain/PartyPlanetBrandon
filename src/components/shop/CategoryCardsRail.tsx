import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { categoryHref } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import { prefetchCategoryProducts } from "@/lib/woo";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import balloonsImg from "@/assets/category-balloons.png";
import birthdaysImg from "@/assets/category-birthdays.png";
import costumesImg from "@/assets/category-costumes.png";
import seasonalImg from "@/assets/category-seasonal.png";
import partySuppliesImg from "@/assets/category-party-supplies.png";
import themesImg from "@/assets/category-themes.png";

/**
 * 6-tile editorial hero rail of featured top-level categories.
 * Driven by the catalog config (`featured: true` flag).
 */

const TILE_BG: Record<string, string> = {
  balloons: "hsl(var(--logo-pink) / 0.14)",
  "balloon-bouquets": "hsl(var(--logo-pink) / 0.10)",
  birthday: "hsl(var(--logo-yellow) / 0.16)",
  graduation: "hsl(var(--logo-blue) / 0.14)",
  "seasonal-holiday": "hsl(var(--logo-red) / 0.12)",
  costumes: "hsl(var(--logo-purple) / 0.14)",
  "party-supplies": "hsl(var(--logo-blue) / 0.14)",
  "themes-occasions": "hsl(var(--logo-green) / 0.14)",
};

const TILE_IMG: Record<string, string> = {
  balloons: balloonsImg,
  "balloon-bouquets": balloonsImg,
  birthday: birthdaysImg,
  graduation: birthdaysImg,
  "seasonal-holiday": seasonalImg,
  costumes: costumesImg,
  "party-supplies": partySuppliesImg,
  "themes-occasions": themesImg,
};

export const CategoryCardsRail = ({
  activeSlug,
}: {
  activeSlug?: string;
}) => {
  const { catalog } = useHydratedCatalog();
  const featured = catalog.filter((c) => c.featured);
  return (
    <div className="-mx-3 sm:-mx-4 md:-mx-6">
      <div className="rail-scroll grid auto-cols-[minmax(170px,1fr)] grid-flow-col gap-4 overflow-x-auto px-3 sm:px-4 md:px-6 pb-2 lg:grid-cols-6 lg:grid-flow-row lg:auto-cols-auto">
        {featured.map((cat) => {
          const bg = TILE_BG[cat.slug] ?? "hsl(var(--logo-yellow) / 0.14)";
          const img = TILE_IMG[cat.slug];
          const active = activeSlug === cat.slug;
          const warm = () => {
            const editorial = EDITORIAL_TO_WOO[cat.slug as EditorialSlug];
            if (editorial) {
              prefetchCategoryProducts({ categories: editorial, includeChildren: true });
            } else {
              prefetchCategoryProducts({ category: cat.slug, includeChildren: true });
            }
          };
          return (
            <Link
              key={cat.slug}
              to={categoryHref(cat.slug)}
              onMouseEnter={warm}
              onFocus={warm}
              onTouchStart={warm}
              className={`group relative flex h-full min-h-[200px] flex-col items-center justify-between gap-3 overflow-hidden rounded-2xl border bg-card px-4 pt-6 pb-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_20px_40px_-24px_rgba(15,23,42,0.28)] ${
                active ? "border-foreground/30 shadow-[0_8px_20px_-12px_rgba(15,23,42,0.25)]" : "border-foreground/10"
              }`}
            >
              {/* soft top color wash */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-24"
                style={{
                  background: `linear-gradient(180deg, ${bg}, transparent)`,
                }}
              />
              <span
                className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full ring-1 ring-foreground/5 transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: bg }}
              >
                <img
                  src={img}
                  alt=""
                  loading="lazy"
                  width={80}
                  height={80}
                  className="h-14 w-14 object-contain"
                />
              </span>
              <h3 className="relative line-clamp-2 min-h-[2.4em] font-display text-[14px] font-semibold leading-tight tracking-tight text-foreground">
                {cat.name}
              </h3>
              <span className="relative inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55 transition-colors group-hover:text-sage">
                Shop
                <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;
