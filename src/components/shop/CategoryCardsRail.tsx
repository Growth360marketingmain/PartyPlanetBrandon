import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { categoryHref } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import { prefetchCategoryProducts } from "@/lib/woo";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import { iconForHub } from "@/lib/nav/hubIcons";
import { useDragScroll } from "@/hooks/useDragScroll";
import { cn } from "@/lib/utils";
import pirateAsset from "@/assets/pirate.png.asset.json";
import balloonsAsset from "@/assets/balloons.png.asset.json";
import cakeAsset from "@/assets/cake.png.asset.json";
import rugbyAsset from "@/assets/rugby-ball.png.asset.json";

/**
 * Editorial rail of featured top-level categories.
 * - Drag-to-scroll (shared hook), native momentum on touch
 * - Lightweight hover (color + ring, no layout-shifting translate/shadow)
 * - Optional hero illustration per hub; falls back to outline icon
 * - Edge fades + reveal-on-overflow arrows
 */

type Tone = { from: string; to: string; accent: string };

const TONE: Record<string, Tone> = {
  balloons:           { from: "hsl(330 80% 55%)", to: "hsl(345 70% 38%)", accent: "hsl(46 96% 70%)" },
  "balloon-bouquets": { from: "hsl(330 80% 55%)", to: "hsl(345 70% 38%)", accent: "hsl(46 96% 70%)" },
  birthdays:          { from: "hsl(20 90% 60%)",  to: "hsl(345 75% 42%)", accent: "hsl(46 96% 74%)" },
  birthday:           { from: "hsl(20 90% 60%)",  to: "hsl(345 75% 42%)", accent: "hsl(46 96% 74%)" },
  graduation:         { from: "hsl(222 60% 32%)", to: "hsl(222 70% 14%)", accent: "hsl(46 96% 66%)" },
  seasonal:           { from: "hsl(162 55% 32%)", to: "hsl(162 70% 14%)", accent: "hsl(38 95% 68%)" },
  "seasonal-holiday": { from: "hsl(162 55% 32%)", to: "hsl(162 70% 14%)", accent: "hsl(38 95% 68%)" },
  costumes:           { from: "hsl(268 55% 38%)", to: "hsl(268 65% 16%)", accent: "hsl(320 82% 74%)" },
  "party-supplies":   { from: "hsl(38 90% 55%)",  to: "hsl(28 75% 30%)",  accent: "hsl(46 96% 76%)" },
  "themes-occasions": { from: "hsl(335 72% 44%)", to: "hsl(335 70% 18%)", accent: "hsl(46 96% 72%)" },
  "shop-by-color":    { from: "hsl(0 85% 58%)",   to: "hsl(280 70% 40%)", accent: "hsl(0 0% 100%)" },
};

const FALLBACK_TONE: Tone = { from: "hsl(265 55% 36%)", to: "hsl(265 60% 14%)", accent: "hsl(46 96% 68%)" };

const HERO_IMAGE: Record<string, string> = {
  costumes: pirateAsset.url,
  balloons: balloonsAsset.url,
  "balloon-bouquets": balloonsAsset.url,
  birthdays: cakeAsset.url,
  birthday: cakeAsset.url,
  "themes-occasions": rugbyAsset.url,
};

export const CategoryCardsRail = ({ activeSlug }: { activeSlug?: string }) => {
  const { catalog } = useHydratedCatalog();
  const featured = catalog.filter((c) => c.featured);
  const { scrollerRef, dragHandlers } = useDragScroll();
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateBounds = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, [scrollerRef]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateBounds();
    el.addEventListener("scroll", updateBounds, { passive: true });
    const ro = new ResizeObserver(updateBounds);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateBounds);
      ro.disconnect();
    };
  }, [scrollerRef, updateBounds, featured.length]);

  if (!featured.length) return null;

  const scrollBy = (dx: number) => {
    scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  };

  return (
    <div className="relative -mx-3 sm:-mx-4 md:-mx-6 group/rail">
      {/* Edge fades */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-0 top-0 bottom-0 w-10 md:w-20 z-10 bg-gradient-to-r from-card via-card/80 to-transparent transition-opacity duration-300",
          canLeft ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-0 top-0 bottom-0 w-10 md:w-20 z-10 bg-gradient-to-l from-card via-card/80 to-transparent transition-opacity duration-300",
          canRight ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Arrows (desktop) */}
      <button
        type="button"
        aria-label="Scroll categories left"
        onClick={() => scrollBy(360)}
        // Note: left arrow scrolls negative; keep handlers consistent
        className="sr-only"
      />
      <ArrowButton
        direction="left"
        show={canLeft}
        onClick={() => scrollBy(-360)}
      />
      <ArrowButton
        direction="right"
        show={canRight}
        onClick={() => scrollBy(360)}
      />

      <div
        ref={scrollerRef}
        {...dragHandlers}
        className="flex gap-4 sm:gap-5 md:gap-6 overflow-x-auto overscroll-x-contain px-3 sm:px-4 md:px-6 pb-3 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing select-none"
      >
        {featured.map((cat) => {
          const tone = TONE[cat.slug] ?? FALLBACK_TONE;
          const heroSrc = HERO_IMAGE[cat.slug];
          const Icon = iconForHub(cat.slug);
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
              draggable={false}
              aria-label={`Shop ${cat.name}`}
              className={cn(
                "group relative isolate shrink-0 snap-start overflow-hidden rounded-3xl",
                "w-[240px] sm:w-[260px] md:w-[280px] aspect-[4/5]",
                "shadow-[0_10px_30px_-18px_rgba(15,23,42,0.5)] ring-1 ring-black/5",
                "transition-[transform,box-shadow] duration-300 ease-out will-change-transform",
                "hover:shadow-[0_22px_40px_-22px_rgba(15,23,42,0.55)] hover:ring-black/10",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2",
                active && "ring-2 ring-foreground/60",
              )}
              style={{
                background: `linear-gradient(155deg, ${tone.from} 0%, ${tone.to} 100%)`,
              }}
            >
              {/* Hero image or large outline icon */}
              {heroSrc ? (
                <img
                  src={heroSrc}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none absolute -right-4 -bottom-4 h-[78%] w-auto object-contain opacity-95 drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-rotate-2"
                />
              ) : isColorTile ? (
                <>
                  <span aria-hidden className="pointer-events-none absolute inset-[18%] rounded-full border border-white/30 rotate-12 transition-transform duration-700 group-hover:rotate-0" />
                  <span aria-hidden className="pointer-events-none absolute inset-[28%] rounded-full border border-white/40 -rotate-6 transition-transform duration-700 group-hover:rotate-0" />
                </>
              ) : (
                <Icon
                  aria-hidden
                  strokeWidth={1.25}
                  className="pointer-events-none absolute -right-6 -bottom-6 h-[68%] w-[68%] text-white/15 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-rotate-3"
                />
              )}

              {/* Bottom legibility gradient */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
                style={{ background: `linear-gradient(180deg, transparent 0%, ${tone.to} 95%)`, opacity: 0.85 }}
              />
              {/* Subtle inner ring */}
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />

              {/* Content */}
              <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
                <span className="self-start rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md ring-1 ring-white/20">
                  Shop
                </span>
                <div>
                  <h3 className="font-display text-[22px] sm:text-[26px] md:text-[28px] font-bold uppercase leading-[0.95] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                    {cat.name}
                  </h3>
                  <span
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.22em] transition-transform duration-300 group-hover:translate-x-1"
                    style={{ color: tone.accent }}
                  >
                    Shop Now
                    <ArrowRight aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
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

const ArrowButton = ({
  direction,
  show,
  onClick,
}: {
  direction: "left" | "right";
  show: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-label={`Scroll categories ${direction}`}
    onClick={onClick}
    className={cn(
      "hidden md:flex absolute top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-header-border/70 bg-card/95 backdrop-blur text-foreground/75 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.25)] transition-all duration-200 hover:text-foreground hover:border-sage hover:bg-card hover:scale-105 active:scale-95",
      direction === "left" ? "left-2" : "right-2",
      show ? "opacity-100" : "opacity-0 pointer-events-none",
    )}
  >
    {direction === "left" ? (
      <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
    ) : (
      <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
    )}
  </button>
);

export default CategoryCardsRail;