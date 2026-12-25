import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { homeHeroSlides } from "@/config/home-hero-slides";
import { useNewYearState } from "@/lib/season/new-year";
import NewYearFireworks from "./NewYearFireworks";
import "./HeroCarousel.css";

const INTERVAL = 7000;

/** Homepage banner with optional crossfade and a dated, banner-only New Year celebration. */
const HeroCarousel = () => {
  const slides = homeHeroSlides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [fireworksPaused, setFireworksPaused] = useState(false);
  const newYear = useNewYearState();
  const [effectsVisible, setEffectsVisible] = useState(true);
  const effectsRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = effectsRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setEffectsVisible(entry.isIntersecting));
    const visibility = () => {
      const bounds = node.getBoundingClientRect();
      setEffectsVisible(document.visibilityState === "visible" && bounds.bottom > 0 && bounds.top < window.innerHeight);
    };
    observer.observe(node);
    document.addEventListener("visibilitychange", visibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, []);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (slides.length < 2 || reduce || paused || stopped) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === "visible") go(index + 1);
    }, INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, stopped, go, slides.length]);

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
        ref={effectsRef}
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
          // Dark imagery (the crimson peppermint set) needs ivory copy instead of the site's navy ink.
          const light = (s.tone ?? "dark") === "light";
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              aria-hidden={!active}
              className={`pp-hero-slide ${active ? "is-active" : ""} ${light ? "pp-hero-slide--light" : ""} ${s.id === "new-years" ? "pp-hero-slide--midnight" : ""}`}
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
              {light && <div aria-hidden className="pp-hero-scrim" />}
              <div className="pp-hero-copy">
                {s.id === "new-years" && newYear && <div className={`pp-ny-effects ${newYear.fading ? "is-fading" : ""}`}>
                  <NewYearFireworks paused={fireworksPaused || !effectsVisible || !active} celebrating={newYear.celebrating} />
                </div>}
                <p className={`pp-hero-line text-[12px] font-semibold uppercase tracking-[0.16em] ${light ? "text-white/70" : "text-muted-foreground"}`}>{s.id === "new-years" && newYear?.celebrating ? "Hello, 2027" : s.id === "new-years" && !newYear ? "Make every moment a party" : s.eyebrow}</p>
                <h2 className={`pp-hero-line mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[44px] lg:text-[60px] ${light ? "text-white" : "text-foreground"}`}>
                  {s.id === "new-years" && newYear?.celebrating ? <>Happy New Year<br />2027!</> : s.id === "new-years" && !newYear ? <>Let’s celebrate<br />your next party.</> : <>{s.headline[0]}<br />{s.headline[1]}</>}
                </h2>
                {s.id === "new-years" && newYear && <div className={`pp-ny-countdown ${newYear.fading ? "is-fading" : ""}`}>
                  {newYear.celebrating ? <p role="status" className="pp-ny-greeting">Here’s to a bright year of celebrations.</p> : <div role="group" aria-label="Countdown to 2027, Eastern time" className="pp-ny-clock">
                    {([['Days', newYear.days], ['Hours', newYear.hours], ['Mins', newYear.minutes], ['Secs', newYear.seconds]] as const).map(([label, value]) => <span key={label}><strong>{String(value).padStart(2, '0')}</strong><small>{label}</small></span>)}
                  </div>}
                </div>}
                <p className={`pp-hero-line mt-4 max-w-[34ch] text-[15px] leading-relaxed lg:text-[16px] ${light ? "text-white/80" : "text-foreground/70"}`}>{s.id === "new-years" && (newYear?.celebrating || !newYear) ? "Keep the celebration going with balloons, sparkling decor and custom bouquets. Shop online whenever inspiration strikes." : s.body}</p>
                <div className="pp-hero-line mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    to={s.primary.href}
                    tabIndex={active ? 0 : -1}
                    className={`btn-base inline-flex h-12 items-center rounded-full px-7 text-[15px] font-semibold ${light ? "btn-inverse" : "btn-primary"}`}
                  >
                    {s.primary.label}
                  </Link>
                  {s.secondary && (
                    <Link
                      to={s.secondary.href}
                      tabIndex={active ? 0 : -1}
                      className={`text-[15px] font-medium underline underline-offset-4 transition-colors duration-200 ${light ? "text-white decoration-white/40 hover:decoration-white" : "text-foreground decoration-foreground/30 hover:decoration-foreground"}`}
                    >
                      {s.secondary.label}
                    </Link>
                  )}
                </div>
                {s.id === "new-years" && newYear && <button type="button" className="pp-ny-motion-toggle" onClick={() => {
                  const next = !fireworksPaused;
                  setFireworksPaused(next);
                  window.dispatchEvent(new CustomEvent("partyplanet:seasonal-motion", { detail: next }));
                }} aria-pressed={fireworksPaused}>{fireworksPaused ? "Play effects" : "Pause effects"}</button>}
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 && <div className="mt-4 flex items-center justify-center gap-4">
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
      </div>}
    </section>
  );
};

export default HeroCarousel;
