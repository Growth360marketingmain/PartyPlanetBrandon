import { Link } from "react-router-dom";
import { categoryHref } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import { prefetchCategoryProducts } from "@/lib/woo";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import balloonsImg from "@/assets/tile-balloons.jpg";
import birthdaysImg from "@/assets/tile-birthdays.jpg";
import costumesImg from "@/assets/tile-costumes.jpg";
import seasonalImg from "@/assets/tile-seasonal.jpg";
import partySuppliesImg from "@/assets/tile-party-supplies.jpg";
import themesImg from "@/assets/tile-themes.jpg";
import graduationImg from "@/assets/tile-graduation.jpg";

/**
 * Vibrant editorial rail of featured top-level categories.
 * Tall full-bleed tiles, color-blocked surface, name dominates,
 * shop CTA reveals on hover.
 */

type TileStyle = {
  /** Card fallback color shown until image loads. */
  base: string;
  /** Bottom gradient color used for legibility behind the title. */
  shadow: string;
  /** Small accent tone used for the reveal CTA. */
  accent: string;
  /** Hero photographic image source. */
  img: string;
};

const TILE_STYLE: Record<string, TileStyle> = {
  balloons: {
    base: "hsl(330 78% 52%)",
    shadow: "hsl(330 70% 14%)",
    accent: "hsl(46 96% 68%)",
    img: balloonsImg,
  },
  "balloon-bouquets": {
    base: "hsl(330 78% 52%)",
    shadow: "hsl(330 70% 14%)",
    accent: "hsl(46 96% 70%)",
    img: balloonsImg,
  },
  birthdays: {
    base: "hsl(345 78% 60%)",
    shadow: "hsl(345 60% 16%)",
    accent: "hsl(46 96% 72%)",
    img: birthdaysImg,
  },
  birthday: {
    base: "hsl(345 78% 60%)",
    shadow: "hsl(345 60% 16%)",
    accent: "hsl(46 96% 72%)",
    img: birthdaysImg,
  },
  graduation: {
    base: "hsl(220 60% 16%)",
    shadow: "hsl(220 70% 6%)",
    accent: "hsl(46 96% 64%)",
    img: graduationImg,
  },
  seasonal: {
    base: "hsl(160 55% 16%)",
    shadow: "hsl(160 65% 6%)",
    accent: "hsl(38 95% 68%)",
    img: seasonalImg,
  },
  "seasonal-holiday": {
    base: "hsl(160 55% 16%)",
    shadow: "hsl(160 65% 6%)",
    accent: "hsl(38 95% 68%)",
    img: seasonalImg,
  },
  costumes: {
    base: "hsl(265 55% 22%)",
    shadow: "hsl(265 60% 8%)",
    accent: "hsl(320 82% 72%)",
    img: costumesImg,
  },
  "party-supplies": {
    base: "hsl(38 78% 48%)",
    shadow: "hsl(28 70% 14%)",
    accent: "hsl(46 96% 64%)",
    img: partySuppliesImg,
  },
  "themes-occasions": {
    base: "hsl(335 70% 28%)",
    shadow: "hsl(335 70% 10%)",
    accent: "hsl(46 96% 70%)",
    img: themesImg,
  },
  "shop-by-color": {
    base: "hsl(0 0% 0%)", // overridden by gradient
    shadow: "hsl(0 0% 0%)",
    accent: "hsl(0 0% 100%)",
    img: themesImg,
  },
};

const FALLBACK: TileStyle = {
  base: "hsl(265 55% 22%)",
  shadow: "hsl(265 60% 8%)",
  accent: "hsl(46 96% 64%)",
  img: themesImg,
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
              className={`group relative isolate aspect-[3/4.4] overflow-hidden rounded-[1.75rem] shadow-[0_10px_24px_-14px_rgba(15,23,42,0.35)] transition-all duration-500
                          hover:-translate-y-1.5 hover:shadow-[0_28px_52px_-18px_rgba(15,23,42,0.5)]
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
                <>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-[18%] rounded-full border border-white/30 rotate-12 transition-transform duration-700 group-hover:rotate-0"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-[28%] rounded-full border border-white/40 -rotate-6 transition-transform duration-700 group-hover:rotate-0"
                  />
                </>
              )}

              {/* Full-bleed editorial photo */}
              {!isColorTile && (
                <img
                  src={style.img}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.08]"
                />
              )}

              {/* Bottom gradient for legibility */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, transparent 30%, ${isColorTile ? "hsl(0 0% 0% / 0.7)" : style.shadow} 100%)`,
                  opacity: 0.92,
                }}
              />

              {/* Top vignette for depth */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 opacity-40"
                style={{
                  background: "linear-gradient(180deg, hsl(0 0% 0% / 0.35), transparent)",
                }}
              />

              {/* Inner ring for premium edge */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/10"
              />

              {/* Content */}
              <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
                <span
                  className="self-start rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.22em] text-white backdrop-blur-md ring-1 ring-white/20"
                >
                  Shop
                </span>
                <div>
                  <h3 className="font-display text-[20px] sm:text-[22px] md:text-[24px] font-bold uppercase leading-[0.95] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1">
                    {cat.name}
                  </h3>
                  <span
                    className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] opacity-0 transition-all duration-300 translate-y-1 group-hover:translate-y-0 group-hover:opacity-100"
                    style={{ color: style.accent }}
                  >
                    Shop Now <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;
