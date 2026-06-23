import { Link } from "react-router-dom";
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
 * Vibrant editorial rail of featured top-level categories.
 * Tall full-bleed tiles, color-blocked surface, name dominates,
 * shop CTA reveals on hover.
 */

type TileStyle = {
  /** Solid card surface base color (rich, saturated). */
  base: string;
  /** Gradient overlay base (bottom) — hex without alpha. */
  shadow: string;
  /** Small accent tone used for CTA + eyebrow on hover. */
  accent: string;
  /** PNG illustration source. */
  img: string;
  /** Blend mode applied to the illustration. */
  blend: "mix-blend-multiply" | "mix-blend-overlay" | "mix-blend-screen";
};

const TILE_STYLE: Record<string, TileStyle> = {
  balloons: {
    base: "hsl(340 78% 56%)",
    shadow: "hsl(340 70% 18%)",
    accent: "hsl(46 96% 64%)",
    img: balloonsImg,
    blend: "mix-blend-multiply",
  },
  "balloon-bouquets": {
    base: "hsl(330 82% 60%)",
    shadow: "hsl(330 65% 20%)",
    accent: "hsl(46 96% 70%)",
    img: balloonsImg,
    blend: "mix-blend-multiply",
  },
  birthdays: {
    base: "hsl(38 95% 56%)",
    shadow: "hsl(20 70% 18%)",
    accent: "hsl(0 0% 100%)",
    img: birthdaysImg,
    blend: "mix-blend-multiply",
  },
  birthday: {
    base: "hsl(38 95% 56%)",
    shadow: "hsl(20 70% 18%)",
    accent: "hsl(0 0% 100%)",
    img: birthdaysImg,
    blend: "mix-blend-multiply",
  },
  graduation: {
    base: "hsl(220 70% 30%)",
    shadow: "hsl(220 65% 12%)",
    accent: "hsl(46 96% 64%)",
    img: birthdaysImg,
    blend: "mix-blend-screen",
  },
  seasonal: {
    base: "hsl(160 65% 28%)",
    shadow: "hsl(160 65% 10%)",
    accent: "hsl(38 95% 64%)",
    img: seasonalImg,
    blend: "mix-blend-screen",
  },
  "seasonal-holiday": {
    base: "hsl(160 65% 28%)",
    shadow: "hsl(160 65% 10%)",
    accent: "hsl(38 95% 64%)",
    img: seasonalImg,
    blend: "mix-blend-screen",
  },
  costumes: {
    base: "hsl(258 60% 32%)",
    shadow: "hsl(258 55% 12%)",
    accent: "hsl(330 82% 70%)",
    img: costumesImg,
    blend: "mix-blend-screen",
  },
  "party-supplies": {
    base: "hsl(202 80% 48%)",
    shadow: "hsl(202 70% 16%)",
    accent: "hsl(46 96% 64%)",
    img: partySuppliesImg,
    blend: "mix-blend-multiply",
  },
  "themes-occasions": {
    base: "hsl(295 60% 38%)",
    shadow: "hsl(295 60% 14%)",
    accent: "hsl(46 96% 68%)",
    img: themesImg,
    blend: "mix-blend-screen",
  },
  "shop-by-color": {
    base: "hsl(0 0% 0%)", // overridden by gradient
    shadow: "hsl(0 0% 0%)",
    accent: "hsl(0 0% 100%)",
    img: themesImg,
    blend: "mix-blend-overlay",
  },
};

const FALLBACK: TileStyle = {
  base: "hsl(258 60% 32%)",
  shadow: "hsl(258 55% 12%)",
  accent: "hsl(46 96% 64%)",
  img: themesImg,
  blend: "mix-blend-screen",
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
      <div
        className="rail-scroll grid auto-cols-[minmax(180px,1fr)] grid-flow-col gap-3 overflow-x-auto px-3 sm:px-4 md:px-6 pb-2 sm:gap-4
                   md:grid-cols-4 md:grid-flow-row md:auto-cols-auto md:overflow-visible
                   lg:grid-cols-6
                   xl:grid-cols-8"
      >
        {featured.map((cat) => {
          const style = TILE_STYLE[cat.slug] ?? FALLBACK;
          const active = activeSlug === cat.slug;
          const isColorTile = cat.slug === "shop-by-color";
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
              aria-label={`Shop ${cat.name}`}
              className={`group relative isolate aspect-[3/4.4] overflow-hidden rounded-[1.75rem] transition-all duration-500
                          hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-20px_rgba(15,23,42,0.45)]
                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2
                          ${active ? "ring-2 ring-foreground/60 ring-offset-2" : ""}`}
              style={{
                background: isColorTile
                  ? "linear-gradient(135deg, hsl(0 85% 58%) 0%, hsl(330 82% 60%) 35%, hsl(280 70% 58%) 65%, hsl(46 96% 60%) 100%)"
                  : style.base,
              }}
            >
              {/* Decorative ring for Shop by Color */}
              {isColorTile && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-[14%] rounded-2xl border-2 border-white/25 rotate-12 transition-transform duration-700 group-hover:rotate-0"
                />
              )}

              {/* Full-bleed illustration with blend */}
              {!isColorTile && (
                <img
                  src={style.img}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-110 ${style.blend}`}
                />
              )}

              {/* Bottom shadow gradient for legibility */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, transparent 35%, ${isColorTile ? "hsl(0 0% 0% / 0.85)" : style.shadow} 100%)`,
                  opacity: 0.85,
                }}
              />

              {/* Top sheen */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-1/3 opacity-50"
                style={{
                  background: "linear-gradient(180deg, hsl(0 0% 100% / 0.18), transparent)",
                }}
              />

              {/* Content */}
              <div className="relative z-10 flex h-full flex-col justify-end p-4 sm:p-5">
                <h3
                  className="font-display text-[20px] sm:text-[22px] font-bold uppercase leading-[0.95] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:-translate-y-1"
                >
                  {cat.name}
                </h3>
                <span
                  className="mt-2 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.22em] opacity-0 transition-all duration-300 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100"
                  style={{ color: style.accent }}
                >
                  Shop Now <span aria-hidden>→</span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;
