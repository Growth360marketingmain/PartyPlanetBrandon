import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { CategoryNode } from "@/config/categories";
import { categoryHref } from "@/config/categories";
import { getSubcategoryImage } from "@/lib/subcategoryImages";
import { getProductsForCategory } from "@/lib/mockProducts";

type Props = {
  parent: CategoryNode;
  items: CategoryNode[];
  /** Tinted background HSL triplet (no hsl()) inherited from parent meta. */
  accentHsl?: string;
};

/**
 * Premium image-led rail of child categories.
 * Horizontal snap-scroll on mobile; flowing grid on lg+.
 */
const SubcategoryRail = ({ parent, items, accentHsl }: Props) => {
  if (items.length === 0) return null;
  const tint = accentHsl ? `hsl(${accentHsl} / 0.5)` : "hsl(var(--sage-soft))";

  return (
    <section className="mt-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-sage font-semibold mb-1.5">
            Browse
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Shop {parent.name}
          </h2>
        </div>
        <Link
          to={categoryHref(parent.slug)}
          className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
        >
          View all
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <ul className="rail-scroll flex gap-3 sm:gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory lg:grid lg:grid-cols-4 xl:grid-cols-5 lg:gap-5 lg:overflow-visible lg:mx-0 lg:px-0">
        {items.map((sub) => {
          const count = getProductsForCategory(sub.slug).length;
          const image = getSubcategoryImage(sub.slug);
          return (
            <li
              key={sub.slug}
              className="snap-start shrink-0 w-[58%] sm:w-[40%] md:w-[30%] lg:w-auto"
            >
              <Link
                to={categoryHref(sub.slug)}
                className="group card-lift block rounded-2xl overflow-hidden bg-card border border-header-border/60 hover:border-foreground/20"
              >
                <div
                  className="relative aspect-square overflow-hidden"
                  style={{ background: tint }}
                >
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: "linear-gradient(180deg, transparent 50%, hsl(220 15% 10% / 0.55) 100%)",
                    }}
                  />
                  {count > 0 && (
                    <span className="absolute top-3 right-3 rounded-full bg-background/90 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-semibold text-foreground">
                      {count}
                    </span>
                  )}
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-white drop-shadow-sm">
                      {sub.name}
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-foreground transition-transform group-hover:translate-x-0.5">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default SubcategoryRail;
