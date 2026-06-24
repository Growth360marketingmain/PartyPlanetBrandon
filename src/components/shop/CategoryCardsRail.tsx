import { useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { categoryHref } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import { prefetchCategoryProducts } from "@/lib/woo";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import { iconForHub } from "@/lib/nav/hubIcons";

/**
 * Vibrant editorial rail of featured top-level categories.
 * Tall full-bleed tiles, color-blocked surface, name dominates,
 * shop CTA reveals on hover.
 * Horizontal scroll with optional drag on all screen sizes.
 */

type TileStyle = {
  /** Card fallback color shown until image loads. */
  base: string;
  /** Bottom gradient color used for legibility behind the title. */
  shadow: string;
  /** Small accent tone used for the reveal CTA. */
  accent: string;
};

const TILE_STYLE: Record<string, TileStyle> = {
  balloons:           { base: "hsl(330 78% 52%)", shadow: "hsl(330 70% 14%)", accent: "hsl(46 96% 68%)" },
  "balloon-bouquets": { base: "hsl(330 78% 52%)", shadow: "hsl(330 70% 14%)", accent: "hsl(46 96% 70%)" },
  birthdays:          { base: "hsl(345 78% 60%)", shadow: "hsl(345 60% 16%)", accent: "hsl(46 96% 72%)" },
  birthday:           { base: "hsl(345 78% 60%)", shadow: "hsl(345 60% 16%)", accent: "hsl(46 96% 72%)" },
  graduation:         { base: "hsl(220 60% 16%)", shadow: "hsl(220 70% 6%)",  accent: "hsl(46 96% 64%)" },
  seasonal:           { base: "hsl(160 55% 16%)", shadow: "hsl(160 65% 6%)",  accent: "hsl(38 95% 68%)" },
  "seasonal-holiday": { base: "hsl(160 55% 16%)", shadow: "hsl(160 65% 6%)",  accent: "hsl(38 95% 68%)" },
  costumes:           { base: "hsl(265 55% 22%)", shadow: "hsl(265 60% 8%)",  accent: "hsl(320 82% 72%)" },
  "party-supplies":   { base: "hsl(38 78% 48%)",  shadow: "hsl(28 70% 14%)",  accent: "hsl(46 96% 64%)" },
  "themes-occasions": { base: "hsl(335 70% 28%)", shadow: "hsl(335 70% 10%)", accent: "hsl(46 96% 70%)" },
  "shop-by-color":    { base: "hsl(0 0% 0%)",      shadow: "hsl(0 0% 0%)",     accent: "hsl(0 0% 100%)" },
};

const FALLBACK: TileStyle = { base: "hsl(265 55% 22%)", shadow: "hsl(265 60% 8%)", accent: "hsl(46 96% 64%)" };

function useDragScroll() {
  const ref = useRef<HTMLDivElement | null>(null);
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStarted = useRef(false);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    isDown.current = true;
    dragStarted.current = false;
    startX.current = e.pageX - ref.current.offsetLeft;
    scrollLeft.current = ref.current.scrollLeft;
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDown.current || !ref.current) return;
    const x = e.pageX - ref.current.offsetLeft;
    const walk = (x - startX.current) * 1.2;
    if (Math.abs(walk) > 3) {
      dragStarted.current = true;
      setIsDragging(true);
    }
    ref.current.scrollLeft = scrollLeft.current - walk;
  }, []);

  const onMouseUpOrLeave = useCallback(() => {
    isDown.current = false;
    setIsDragging(false);
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (!ref.current) return;
    isDown.current = true;
    dragStarted.current = false;
    startX.current = e.touches[0].pageX - ref.current.offsetLeft;
    scrollLeft.current = ref.current.scrollLeft;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDown.current || !ref.current) return;
    const x = e.touches[0].pageX - ref.current.offsetLeft;
    const walk = (x - startX.current) * 1.2;
    if (Math.abs(walk) > 3) {
      dragStarted.current = true;
      setIsDragging(true);
    }
    ref.current.scrollLeft = scrollLeft.current - walk;
  }, []);

  const onTouchEnd = useCallback(() => {
    isDown.current = false;
    setIsDragging(false);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (dragStarted.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  return {
    ref,
    isDragging,
    handlers: {
      onMouseDown,
      onMouseMove,
      onMouseUp: onMouseUpOrLeave,
      onMouseLeave: onMouseUpOrLeave,
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      handleClick,
    },
  };
}

export const CategoryCardsRail = ({
  activeSlug,
}: {
  activeSlug?: string;
}) => {
  const { catalog } = useHydratedCatalog();
  const featured = catalog.filter((c) => c.featured);
  const { ref, handlers, isDragging } = useDragScroll();

  return (
    <div className="-mx-3 sm:-mx-4 md:-mx-6">
      <div
        ref={ref}
        {...handlers}
        className="rail-scroll grid auto-cols-[minmax(220px,1fr)] grid-flow-col gap-4 overflow-x-auto px-3 sm:px-4 md:px-6 pb-3 sm:gap-5 md:gap-6 select-none
                   sm:auto-cols-[minmax(240px,1fr)]
                   md:auto-cols-[minmax(260px,1fr)]"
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
              onClick={handlers.handleClick}
              draggable={false}
              aria-label={`Shop ${cat.name}`}
              className={`group relative isolate aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_18px_40px_-22px_rgba(15,23,42,0.45)] transition-all duration-500
                          hover:-translate-y-2 hover:shadow-[0_36px_60px_-22px_rgba(15,23,42,0.55)]
                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2
                          ${active ? "ring-2 ring-foreground/60 ring-offset-2" : ""}
                          ${isDragging ? "pointer-events-none" : ""}`}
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

              {/* Big decorative hub icon */}
              {!isColorTile && (() => {
                const Icon = iconForHub(cat.slug);
                return (
                  <Icon
                    aria-hidden
                    strokeWidth={1.25}
                    className="pointer-events-none absolute -right-6 -bottom-6 h-[68%] w-[68%] text-white/15 transition-transform duration-[900ms] ease-out group-hover:scale-110 group-hover:-rotate-6"
                  />
                );
              })()}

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
                className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/10"
              />

              {/* Content */}
              <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6 md:p-7">
                <span
                  className="self-start rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.24em] text-white backdrop-blur-md ring-1 ring-white/20"
                >
                  Shop
                </span>
                <div>
                  <h3 className="font-display text-[24px] sm:text-[28px] md:text-[30px] font-bold uppercase leading-[0.95] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1">
                    {cat.name}
                  </h3>
                  <span
                    className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.24em] opacity-90 transition-all duration-300 group-hover:translate-x-1"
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
