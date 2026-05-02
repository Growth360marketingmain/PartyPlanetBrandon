import { useEffect, useId, useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import heroGraduation from "@/assets/hero-graduation.jpg";
import heroGraduationVideo from "@/assets/hero-graduation.mp4.asset.json";
import heroBalloons from "@/assets/hero-balloons.jpg";

type HeroCardProps = {
  href: string;
  label: string;
  eyebrow: string;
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

function useAutoplayVideo() {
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
    };
  }, []);

  return videoRef;
}

function HeroEyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-black/40 px-2.5 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-white backdrop-blur-md ring-1 ring-white/20">
      <span className="h-1.5 w-1.5 rounded-full bg-sage" />
      {children}
    </span>
  );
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
      className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2 sm:px-5 sm:py-2.5 text-[12px] sm:text-[13px] font-semibold shadow-[0_10px_24px_-10px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:gap-3 group-hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.6)] ${styles}`}
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:rotate-45" />
    </span>
  );
}

function HeroCard({
  href,
  label,
  eyebrow,
  cta,
  backgroundClass,
  delayClass = "",
  children,
}: HeroCardProps) {
  return (
    <a
      href={href}
      aria-label={label}
      className={`group relative block h-full overflow-hidden rounded-[20px] shadow-card ring-1 ring-foreground/5 animate-fade-in transition-all duration-500 hover:shadow-card-hover hover:-translate-y-0.5 ${backgroundClass} ${delayClass} ${focusRing}`}
    >
      {children}

      <div className="absolute left-4 top-4 sm:left-6 sm:top-6 md:left-9 md:top-9 z-10">
        <HeroEyebrow>{eyebrow}</HeroEyebrow>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6 md:p-10">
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
          {/* Left: Graduation video card */}
          <div className="aspect-[16/10] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full">
            <HeroCard
              href="#"
              label="Shop graduation collection"
              eyebrow="Class of 2026"
              cta="Shop the collection"
              backgroundClass="bg-[#0b1430]"
            >
              <video
                ref={videoRef}
                src={heroGraduationVideo.url}
                poster={heroGraduation}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="Congratulations 2026 Graduates"
                className={`absolute inset-0 h-full w-full object-cover object-[center_45%] sm:object-[center_40%] md:object-[center_35%] ${mediaMotion}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
            </HeroCard>
          </div>

          {/* Right: Balloon Bouquets editorial card */}
          <div className="aspect-[16/10] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/product/balloon-bouquet"
              label="Shop balloon bouquets"
              eyebrow="Bestseller"
              cta="Build a bouquet"
              backgroundClass="bg-[#fae0d0]"
              delayClass="[animation-delay:120ms]"
            >
              <img
                src={heroBalloons}
                alt="Custom balloon bouquets — delivered for every occasion"
                className={`absolute inset-0 h-full w-full object-cover object-right ${mediaMotion}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-black/5 to-transparent" />

              <div className="absolute left-0 right-0 top-[3.25rem] sm:top-[3.75rem] md:top-[4.5rem] z-10 px-4 sm:px-6 md:px-10">
                <p className="font-serif italic text-white leading-[0.92] tracking-[-0.01em] text-[28px] sm:text-[40px] md:text-[52px] lg:text-[60px] max-w-[10ch] drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]">
                  Balloon
                  <br />
                  Bouquets
                </p>
                <p className="mt-1.5 sm:mt-3 text-[9px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.22em] sm:tracking-[0.28em] text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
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
