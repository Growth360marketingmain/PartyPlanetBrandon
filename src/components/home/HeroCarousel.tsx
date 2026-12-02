import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { homeHeroSlides } from "@/config/home-hero-slides";
import "./HeroCarousel.css";

const INTERVAL = 7000;

/** Two-theme homepage banner: liquid crossfade (opacity/transform/blur), autoplay with pause, arrows, dots, swipe. */
const HeroCarousel = () => {
  const slides = homeHeroSlides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || paused || stopped) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === "visible") go(index + 1);
    }, INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, stopped, go]);

  const pick = (i: number) => {
    setStopped(true);
    go(i);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured holiday collections"
      className="w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        className="pp-hero relative overflow-hidden rounded-2xl bg-secondary"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) pick(index + (dx < 0 ? 1 : -1));
        }}
      >
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              aria-hidden={!active}
              className={`pp-hero-slide ${active ? "is-active" : ""}`}
            >
              <picture className="pp-hero-media">
                <source media="(min-width: 768px)" srcSet={`${s.image.small} 952w, ${s.image.wide} 1904w`} sizes="(min-width: 1400px) 1352px, 100vw" />
                <img
                  src={s.image.phone}
                  alt={s.image.alt}
                  width={1904}
                  height={816}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </picture>
              <div className="pp-hero-copy">
                <p className="pp-hero-line text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{s.eyebrow}</p>
                <h2 className="pp-hero-line mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[44px] lg:text-[60px]">
                  {s.headline[0]}
                  <br />
                  {s.headline[1]}
                </h2>
                <p className="pp-hero-line mt-4 max-w-[34ch] text-[15px] leading-relaxed text-foreground/70 lg:text-[16px]">{s.body}</p>
                <div className="pp-hero-line mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    to={s.primary.href}
                    tabIndex={active ? 0 : -1}
                    className="btn-base btn-primary inline-flex h-12 items-center rounded-full px-7 text-[15px] font-semibold"
                  >
                    {s.primary.label}
                  </Link>
                  {s.secondary && (
                    <Link
                      to={s.secondary.href}
                      tabIndex={active ? 0 : -1}
                      className="text-[15px] font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
                    >
                      {s.secondary.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" aria-label="Previous slide" onClick={() => pick(index - 1)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground/70 transition-colors duration-200 hover:bg-secondary hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Show slide ${i + 1}: ${s.eyebrow}`}
              aria-current={i === index}
              onClick={() => pick(i)}
              className="group flex h-6 items-center"
            >
              <span className={`pp-hero-dot ${i === index ? "is-active" : ""}`} />
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next slide" onClick={() => pick(index + 1)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground/70 transition-colors duration-200 hover:bg-secondary hover:text-foreground">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};

export default HeroCarousel;
