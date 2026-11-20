import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Pause, Play } from "lucide-react";
import wideVideo from "@/assets/christmas-scene/christmas_shop_scene_wide.mp4.asset.json";
import portraitVideo from "@/assets/christmas-scene/christmas_shop_scene_portrait.mp4.asset.json";
import poster1600 from "@/assets/christmas-scene/christmas_shop_poster_1600.webp.asset.json";
import poster960 from "@/assets/christmas-scene/christmas_shop_poster_960.webp.asset.json";
import posterPortrait from "@/assets/christmas-scene/christmas_shop_poster_portrait.webp.asset.json";
import { CHRISTMAS_SHOP_HREF } from "@/config/christmas-scene";

export const CHRISTMAS_SCENE_POSTERS = {
  wide: poster1600.url,
  wideSmall: poster960.url,
  portrait: posterPortrait.url,
};

const PORTRAIT_QUERY = "(max-width: 639px)";

function prefersStill(): boolean {
  if (typeof window === "undefined") return true;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return !!saveData || !!reduce;
}

/**
 * "Step Inside the Christmas Shop" — a 10-second rendered loop of real catalog
 * balloons in a holiday shop set. The poster shows instantly; the clip loads
 * only when the hero is on screen, plays muted inline, pauses offscreen, and is
 * skipped entirely for reduced-motion / data-saver visitors. Headline and
 * button are live HTML so they work before (and while) the video loads.
 */
const ChristmasSceneHero = () => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [still] = useState(prefersStill);
  const [portrait, setPortrait] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.(PORTRAIT_QUERY).matches,
  );
  const [inView, setInView] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.(PORTRAIT_QUERY);
    if (!mq) return;
    const onChange = () => setPortrait(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || still) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      setShouldLoad(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setShouldLoad(true);
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  // Play only while visible and not paused by the shopper.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (inView && !userPaused) {
      v.play().catch(() => setPlaying(false));
    } else {
      v.pause();
    }
  }, [inView, userPaused, shouldLoad, portrait]);

  const src = portrait ? portraitVideo.url : wideVideo.url;

  return (
    <div
      ref={wrapRef}
      className="relative flex h-full flex-col overflow-hidden rounded-[24px] bg-xm-red-deep ring-1 ring-black/10 shadow-[0_18px_40px_-18px_hsl(var(--xm-red-deep)/0.55)]"
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[2/1] xl:aspect-auto xl:h-full">
        <picture>
          <source media={PORTRAIT_QUERY} srcSet={posterPortrait.url} />
          <img
            src={poster1600.url}
            srcSet={`${poster960.url} 960w, ${poster1600.url} 1600w`}
            sizes="(min-width: 1280px) 900px, 100vw"
            alt="Opal Christmas tree, Christmas truck and Christmas elves balloons displayed in a holiday shop"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[right_center]"
          />
        </picture>
        {!still && shouldLoad && (
          <video
            key={src}
            ref={videoRef}
            src={src}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className={`absolute inset-0 h-full w-full object-cover object-[right_center] transition-opacity duration-700 ${playing || userPaused ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {/* Readability scrim behind the headline (tablet/desktop overlay only) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-xm-red-deep/85 from-0% via-xm-red-deep/35 via-22% to-transparent to-40% md:block"
        />
        {!still && shouldLoad && (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Play Christmas shop video" : "Pause Christmas shop video"}
            aria-pressed={userPaused}
            className="absolute bottom-3 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-xm-red-deep/55 text-xm-cream ring-1 ring-xm-cream/20 backdrop-blur-sm transition hover:bg-xm-red-deep/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-gold"
          >
            {userPaused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
          </button>
        )}
      </div>

      <div className="relative z-10 px-5 pb-6 pt-5 sm:px-7 md:absolute md:inset-y-0 md:left-0 md:flex md:w-[42%] md:flex-col md:justify-center md:px-9 md:py-0 xl:w-[36%] xl:px-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-xm-gold sm:text-[11px]">
          Party Planet Brandon
        </p>
        <h2 className="mt-2 font-display text-[clamp(28px,7vw,34px)] font-semibold leading-[1.02] tracking-tight text-xm-cream md:text-[clamp(30px,3.6vw,42px)] xl:text-[clamp(30px,2.5vw,38px)]">
          Step Inside the Christmas Shop
        </h2>
        <p className="mt-3 max-w-[30ch] text-[14px] leading-relaxed text-xm-cream/80 md:text-[15px]">
          Trees, trucks and elves you can take home today.
        </p>
        <div className="mt-5">
          <Link
            to={CHRISTMAS_SHOP_HREF}
            className="btn-base inline-flex h-12 items-center gap-2 rounded-full bg-xm-gold px-6 text-[15px] font-semibold text-xm-red-deep shadow-[0_10px_24px_-12px_hsl(var(--xm-gold)/0.8)] hover:-translate-y-px hover:bg-xm-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-cream focus-visible:ring-offset-2 focus-visible:ring-offset-xm-red-deep"
          >
            Shop Christmas
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ChristmasSceneHero;
