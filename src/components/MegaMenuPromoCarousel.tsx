import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { categoryHref } from "@/config/categories";
import { MEGA_MENU_PROMOS, type Promo } from "@/config/megaMenuPromos";

/**
 * Rotating promo carousel for the mega menu's featured panel.
 *
 * - Auto-advances every `intervalMs` (default 5s)
 * - Pauses on hover so users can read / click without it sliding away
 * - Dot indicators below double as click targets to jump to a slide
 * - Each slide deep-links to its category branch via React Router `<Link>`
 *
 * Stateless from the menu's perspective — drop it into the right panel.
 */
const MegaMenuPromoCarousel = ({
  onNavigate,
  intervalMs = 5000,
}: {
  onNavigate: () => void;
  intervalMs?: number;
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = MEGA_MENU_PROMOS.length;

  // Auto-advance unless paused (hover) or user prefers reduced motion.
  useEffect(() => {
    if (paused || total <= 1) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, total, intervalMs]);

  if (total === 0) return null;

  return (
    <div
      className="relative h-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured promotions"
    >
      {/* Slides — stacked, fade between */}
      <div className="relative h-full overflow-hidden rounded-2xl shadow-md">
        {MEGA_MENU_PROMOS.map((promo, i) => (
          <PromoSlide
            key={promo.id}
            promo={promo}
            active={i === index}
            onNavigate={onNavigate}
          />
        ))}

        {/* Dot indicators */}
        {total > 1 && (
          <div
            role="tablist"
            aria-label="Promo slides"
            className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-foreground/40 backdrop-blur px-2.5 py-1.5"
          >
            {MEGA_MENU_PROMOS.map((p, i) => {
              const isActive = i === index;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show promo ${i + 1}: ${p.title}`}
                  onClick={() => setIndex(i)}
                  className={[
                    "h-1.5 rounded-full transition-all duration-300",
                    isActive
                      ? "w-5 bg-background"
                      : "w-1.5 bg-background/60 hover:bg-background/90",
                  ].join(" ")}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const PromoSlide = ({
  promo,
  active,
  onNavigate,
}: {
  promo: Promo;
  active: boolean;
  onNavigate: () => void;
}) => {
  return (
    <Link
      to={categoryHref(promo.slug)}
      onClick={onNavigate}
      tabIndex={active ? 0 : -1}
      aria-hidden={!active}
      className={[
        "group absolute inset-0 block transition-opacity duration-500 ease-out",
        active ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none",
      ].join(" ")}
    >
      <img
        src={promo.image}
        alt={promo.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        loading="lazy"
      />
      {/* Legibility gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-foreground/10" />

      {/* Eyebrow chip */}
      <div
        className="absolute top-4 left-4 inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-background"
        style={{
          backgroundColor: promo.accent
            ? `hsl(${promo.accent})`
            : "hsl(var(--sage))",
        }}
      >
        {promo.eyebrow}
      </div>

      {/* Bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-5 pb-10 text-background">
        <h3 className="text-xl font-extrabold tracking-tight leading-tight">
          {promo.title}
        </h3>
        <p className="mt-1.5 text-xs text-background/90 leading-snug line-clamp-2">
          {promo.tagline}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1.5 text-[11px] font-semibold text-foreground transition-transform group-hover:translate-x-0.5">
          {promo.ctaLabel}
          <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
};

export default MegaMenuPromoCarousel;
