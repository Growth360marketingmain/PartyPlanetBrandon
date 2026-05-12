import { useEffect, useId, useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import heroGraduation from "@/assets/hero-graduation.jpg";
import heroGraduationVideo from "@/assets/hero-graduation.mp4.asset.json";
import heroAmerica250 from "@/assets/hero-america-250.jpg";
import heroAmerica250Video from "@/assets/hero-america-250-bg.mp4.asset.json";
import heroBalloons from "@/assets/hero-balloons.jpg";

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
  "transition-transform duration-[1600ms] ease-out will-change-transform group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function useAutoplayVideo(extraSetup?: (video: HTMLVideoElement) => (() => void) | void) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Required for cross-browser autoplay (Safari/iOS especially).
    // Set both the property AND the attribute — Safari needs the attribute
    // present at the time `play()` is called.
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("disableRemotePlayback", "");

    let cancelled = false;

    const tryPlay = () => {
      if (cancelled || video.paused === false) return;
      // Re-assert muted right before play() — some extensions/devtools flip it.
      video.muted = true;
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Autoplay blocked — poster keeps the hero looking good.
          // We'll retry on the next user interaction or visibility change.
        });
      }
    };

    // Initial attempt + retries as the media becomes ready
    tryPlay();
    video.addEventListener("loadedmetadata", tryPlay);
    video.addEventListener("canplay", tryPlay);
    video.addEventListener("canplaythrough", tryPlay);

    // Retry on first user gesture (covers strict mobile autoplay policies)
    const onInteraction = () => tryPlay();
    const interactionOpts: AddEventListenerOptions = { once: true, passive: true };
    window.addEventListener("pointerdown", onInteraction, interactionOpts);
    window.addEventListener("touchstart", onInteraction, interactionOpts);
    window.addEventListener("keydown", onInteraction, interactionOpts);
    window.addEventListener("scroll", onInteraction, interactionOpts);

    // Pause when tab is hidden, resume when visible
    const onVisibility = () => {
      if (document.hidden) {
        if (!video.paused) video.pause();
      } else {
        tryPlay();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Pause when scrolled out of view; resume when back
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) tryPlay();
                else if (!video.paused) video.pause();
              }
            },
            { threshold: 0.15 },
          )
        : null;
    io?.observe(video);

    const cleanupExtra = extraSetup?.(video);

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", tryPlay);
      video.removeEventListener("canplay", tryPlay);
      video.removeEventListener("canplaythrough", tryPlay);
      window.removeEventListener("pointerdown", onInteraction);
      window.removeEventListener("touchstart", onInteraction);
      window.removeEventListener("keydown", onInteraction);
      window.removeEventListener("scroll", onInteraction);
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
      if (typeof cleanupExtra === "function") cleanupExtra();
    };
  }, [extraSetup]);

  return videoRef;
}

function HeroCta({
  children,
  variant = "light",
}: {
  children: ReactNode;
  variant?: "light" | "dark";
}) {
  const styles =
    variant === "light"
      ? "bg-white text-foreground"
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

const Hero = () => {
  const videoRef = useAutoplayVideo();
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <h2 id={headingId} className="sr-only">
        Featured collections
      </h2>

      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-10">
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-2 lg:[grid-template-columns:62fr_38fr] lg:h-[440px]">
          {/* Left: Memorial Day · America 250 video card */}
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <HeroCard
              href="#"
              label="Shop Memorial Day · America 250 collection"
              cta="Shop Memorial Day"
              backgroundClass="bg-[#0b1430]"
            >
              <video
                ref={videoRef}
                src={heroAmerica250Video.url}
                poster={heroAmerica250}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="Memorial Day — Honoring America's 250th anniversary"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              {/* Subtle radial vignette so overlaid type stays legible */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_30%,_rgba(11,20,48,0.55)_85%)]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1430]/70 via-transparent to-[#0b1430]/30" />

              {/* Overlaid America 250 / Memorial Day typography */}
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center">
                <p className="font-sans text-[clamp(9px,1.2vw,12px)] font-semibold uppercase tracking-[0.42em] text-amber-200/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                  ★ ★ ★ ★ ★
                </p>
                <p className="mt-2 font-sans text-[clamp(14px,2.4vw,22px)] font-bold uppercase tracking-[0.32em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
                  America
                </p>
                <p
                  className="mt-1 font-serif font-black leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)]"
                  style={{ fontSize: "clamp(56px, 11vw, 132px)" }}
                >
                  250
                </p>
                <div className="mt-3 h-px w-[min(72%,420px)] bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
                <p className="mt-3 font-sans text-[clamp(9px,1.1vw,12px)] font-semibold uppercase tracking-[0.32em] text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                  Celebrating 250 Years of <span className="text-amber-200">Freedom, Courage &amp; Unity</span>
                </p>
                <p className="mt-3 font-serif text-[clamp(16px,2.6vw,28px)] font-bold uppercase tracking-[0.28em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
                  Memorial Day
                </p>
                <p className="mt-1 font-sans text-[clamp(8px,0.95vw,11px)] uppercase tracking-[0.26em] text-white/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                  Honoring their sacrifice · Forever grateful
                </p>
              </div>
            </HeroCard>
          </div>

          {/* Right: Balloon Bouquets editorial card */}
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/product/balloon-bouquet"
              label="Shop balloon bouquets"
              cta="Build a bouquet"
              backgroundClass="bg-[#fae0d0]"
              delayClass="[animation-delay:120ms]"
            >
              <img
                src={heroBalloons}
                alt="Custom balloon bouquets — delivered for every occasion"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-right ${mediaMotion}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-black/5 to-transparent" />

              <div className="absolute left-0 right-0 top-[12%] z-10 px-4 sm:px-5 md:px-8 lg:px-10">
                <p className="font-serif italic text-white leading-[0.92] tracking-[-0.01em] text-[clamp(28px,7vw,60px)] lg:text-[60px] max-w-[10ch] drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]">
                  Balloon
                  <br />
                  Bouquets
                </p>
                <p className="mt-2 md:mt-3 text-[clamp(9px,1.4vw,12px)] lg:text-[12px] font-semibold uppercase tracking-[0.24em] text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
                  For every celebration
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
