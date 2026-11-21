import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

// Responsive next-gen variants (AVIF → WebP → JPEG) generated at build
// time by vite-imagetools. `as=picture` returns { sources, img } that
// the <Picture> helper renders as a full <picture> element.
import heroBalloonsPicture from "@/assets/hero-balloons.jpg?w=480;768;1200;1600&format=avif;webp;jpg&as=picture";
import heroBalloonsFallback from "@/assets/hero-balloons.jpg?w=1200&format=webp";
// Christmas-season variant of the bouquet card (swaps back automatically after the holidays)
import heroChristmasPicture from "@/assets/hero-christmas-snowman-bouquet.jpg?w=480;768;1200&format=avif;webp;jpg&as=picture";
import heroChristmasFallback from "@/assets/hero-christmas-snowman-bouquet.jpg?w=768&format=webp";
import { Picture } from "@/components/ui/Picture";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";
import ChristmasSceneHero, { CHRISTMAS_SCENE_POSTERS } from "@/components/christmas/ChristmasSceneHero";
import ShopTheScene from "@/components/christmas/ShopTheScene";

import heroVideoAsset from "@/assets/videos/evergreen_gold_holiday_web.mp4.asset.json";
import heroPosterAsset from "@/assets/videos/evergreen_gold_holiday_poster.jpg.asset.json";

// Evergreen & gold holiday balloon display (muted, compressed) + matching poster.
const HERO_VIDEO_SRC = heroVideoAsset.url;
const HERO_POSTER_SRC = heroPosterAsset.url;

type HeroCardProps = {
  href: string;
  label: string;
  cta: string;
  /** Tailwind bg utility for the card's fallback colour */
  backgroundClass: string;
  /** Animation delay class e.g. "[animation-delay:120ms]" */
  delayClass?: string;
  children: ReactNode;
};

const mediaMotion =
  "transition-transform duration-1600 ease-out will-change-transform group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";


function HeroCta({
  children,
  variant = "light",
}: {
  children: ReactNode;
  variant?: "light" | "dark";
}) {
  const styles =
    variant === "light"
      ? "bg-hw-ghost text-hw-bg"
      : "bg-foreground/90 text-white backdrop-blur-sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2.5 text-[11px] sm:text-[12px] md:text-[13px] font-semibold shadow-[0_10px_24px_-10px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:gap-2.5 group-hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.6)] ${styles}`}
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5 md:h-4 md:w-4 transition-transform duration-300 group-hover:rotate-45" />
    </span>
  );
}

function HeroCard({
  href,
  label,
  cta,
  backgroundClass,
  delayClass = "",
  children,
}: HeroCardProps) {
  return (
    <a
      href={href}
      aria-label={label}
      className={`group relative block h-full overflow-hidden rounded-[24px] ring-1 ring-black/10 outline outline-1 -outline-offset-[1px] outline-white/40 shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_18px_40px_-18px_rgba(15,23,42,0.35),0_4px_12px_-4px_rgba(15,23,42,0.18)] animate-fade-in transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_28px_60px_-20px_rgba(15,23,42,0.45),0_8px_18px_-6px_rgba(15,23,42,0.22)] hover:ring-black/15 ${backgroundClass} ${delayClass} ${focusRing}`}
    >
      {children}

      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 md:p-8 lg:p-10">
        <HeroCta>{cta}</HeroCta>
      </div>
    </a>
  );
}

/**
 * Poster-first hero video: the clip is only fetched once the card is
 * actually on screen (and never on data-saver / reduced-motion setups),
 * so the initial page load stays light.
 */
function HeroVideo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const saveData = (navigator as Navigator & {
      connection?: { saveData?: boolean };
    }).connection?.saveData;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (saveData || reduceMotion) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0">
      <img
        src={HERO_POSTER_SRC}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
      />
      {shouldLoad && (
        <video
          src={HERO_VIDEO_SRC}
          poster={HERO_POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
        />
      )}
    </div>
  );
}

const Hero = () => {
  const headingId = useId();
  const halloween = useHalloweenSeason();
  const christmas = useChristmasSeason();
  const isChristmas = christmas.active && !halloween.active;

  // Preload the LCP hero image as early as possible so it starts fetching
  // before React renders the <img>. Uses a plain link tag appended to <head>
  // to avoid pulling in a Helmet dependency for a single tag.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const existing = document.querySelector<HTMLLinkElement>(
      `link[rel="preload"][data-hero-lcp]`,
    );
    if (existing) return;
    if (isChristmas) {
      // The Christmas shop poster is the LCP: preload the right one per screen.
      const add = (href: string, media: string) => {
        const l = document.createElement("link");
        l.rel = "preload";
        l.as = "image";
        l.href = href;
        l.type = "image/webp";
        l.media = media;
        l.fetchPriority = "high";
        l.dataset.heroLcp = "1";
        document.head.appendChild(l);
      };
      add(CHRISTMAS_SCENE_POSTERS.wideSmall, "(max-width: 959px)");
      add(CHRISTMAS_SCENE_POSTERS.wide, "(min-width: 960px)");
      return;
    }
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    // Preload a mid-size WebP that matches what the browser is likely
    // to pick from the srcset — beats preloading the raw JPG.
    link.href = isChristmas ? heroChristmasFallback : heroBalloonsFallback;
    link.type = "image/webp";
    link.fetchPriority = "high";
    link.dataset.heroLcp = "1";
    document.head.appendChild(link);
  }, [isChristmas]);

  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <h1 id={headingId} className="sr-only">
        Christmas Party Supplies, Santa Suits &amp; Balloons at Party Planet Brandon, FL
      </h1>

      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-10">
        <div className={isChristmas
          ? "grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 xl:[grid-template-columns:68fr_32fr] xl:[grid-template-rows:auto_auto]"
          : "grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-2 lg:[grid-template-columns:62fr_38fr] lg:h-[440px]"}>
          {isChristmas ? (
            <>
              {/* Left: shoppable "Step Inside the Christmas Shop" scene */}
              <div className="order-1 xl:h-full">
                <ChristmasSceneHero />
              </div>
              {/* Directly below the scene: the products it features */}
              <div className="order-2 pt-3 sm:pt-4 xl:order-3 xl:col-span-2 xl:pt-5">
                <ShopTheScene />
              </div>
            </>
          ) : (
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/search?q=christmas"
              label="Christmas at Party Planet Brandon. Shop Christmas"
              cta="Shop Christmas"
              backgroundClass="bg-foreground"
            >
              <HeroVideo />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-14 sm:bottom-16 md:bottom-24 lg:bottom-28 z-10 px-4 sm:px-5 md:px-8 lg:px-10">
                <p className="font-sans text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.4em] text-white/80">
                  Party Planet Brandon
                </p>
                <p className="mt-1 max-w-[18ch] font-serif italic leading-[0.95] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] text-[clamp(22px,5vw,48px)]">
                  Make it a magical Christmas.
                </p>
              </div>
            </HeroCard>
          </div>
          )}

          {/* Right: Balloon Bouquets editorial card */}
          <div className={isChristmas ? "order-3 aspect-[16/10] md:aspect-[21/9] xl:order-2 xl:aspect-auto xl:h-full" : "aspect-[16/10] lg:aspect-auto lg:h-full"}>
            <HeroCard
              href="/shop/balloons/bouquets"
              label="Build a bouquet"
              cta="Build a bouquet"
              backgroundClass={isChristmas ? "bg-xm-cream" : "bg-[#f1e7d6]"}
              delayClass="[animation-delay:120ms]"
            >
              {isChristmas && <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_45%,hsl(var(--xm-gold)/0.22),transparent_60%)]" />}
              {/* Single full-bleed image — bouquet on the right, cream negative space on the left baked into the photo */}
              <Picture
                source={isChristmas ? heroChristmasPicture : heroBalloonsPicture}
                alt={isChristmas ? "Christmas snowman balloon bouquet with red, green, gold and white balloons and a red bow" : "Elegant black, gold and cream balloon bouquet"}
                sizes={isChristmas ? "(min-width: 1280px) 280px, 52vw" : "(min-width: 1024px) 550px, (min-width: 640px) 62vw, 100vw"}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                pictureClassName={isChristmas ? "absolute inset-y-1 right-0 w-[58%] sm:inset-y-2 sm:right-1" : "absolute inset-0 h-full w-full"}
                className={isChristmas ? "h-full w-full object-contain object-center scale-[1.16] mix-blend-multiply" : `h-full w-full object-cover object-center ${mediaMotion}`}
              />

              {/* Editorial copy block, left-aligned */}
              <div className={isChristmas ? "absolute inset-y-0 left-0 z-10 flex w-[48%] flex-col justify-center pb-12 px-4 sm:px-5 md:px-6" : "absolute inset-y-0 left-0 z-10 flex w-[55%] flex-col justify-center px-4 sm:px-5 md:px-8 lg:px-10"}>
                <p className={isChristmas ? "font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] text-xm-green" : "font-sans text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.42em] text-[#8a6a2a]"}>
                  {isChristmas ? "Holiday Collection" : "Signature"}
                </p>
                <p className={isChristmas ? "mt-2 font-serif italic text-xm-red leading-none tracking-normal text-[26px] sm:text-[40px] lg:text-[36px] xl:text-[40px]" : "mt-2 font-serif italic text-[#1a1208] leading-[0.92] tracking-[-0.01em] text-[clamp(30px,6.5vw,62px)] lg:text-[62px]"}>
                  Balloon
                  <br />
                  <span
                    className={isChristmas ? "text-xm-green" : "bg-clip-text text-transparent"}
                    style={isChristmas ? undefined : {
                      backgroundImage:
                        "linear-gradient(180deg,#caa15a 0%,#8a6a2a 100%)",
                    }}
                  >
                    Bouquets
                  </span>
                </p>
                <div className={isChristmas ? "mt-3 h-px w-12 bg-xm-gold/70" : "mt-3 h-px w-16 bg-gradient-to-r from-[#8a6a2a]/70 to-transparent"} />
                <p className={isChristmas ? "mt-3 max-w-[20ch] font-sans text-[11px] sm:text-[12px] leading-relaxed text-foreground/70" : "mt-3 max-w-[22ch] font-sans text-[clamp(10px,1.2vw,12px)] uppercase tracking-[0.28em] text-[#3b2c12]/80"}>
                  {isChristmas ? "Hand-built in Brandon. Delivered or ready for pickup." : "Hand-crafted for every celebration"}
                </p>
              </div>
            </HeroCard>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
