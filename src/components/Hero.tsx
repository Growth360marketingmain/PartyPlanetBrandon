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

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");

    const play = () => {
      video.play().catch(() => {
        // Autoplay can be blocked by the browser.
        // The poster image still keeps the hero looking polished.
      });
    };

    play();

    video.addEventListener("loadedmetadata", play);
    video.addEventListener("canplay", play);

    const playAfterInteraction = () => play();
    window.addEventListener("pointerdown", playAfterInteraction, { once: true });
    window.addEventListener("keydown", playAfterInteraction, { once: true });

    const handleVisibilityChange = () => {
      if (!document.hidden) play();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      video.removeEventListener("loadedmetadata", play);
      video.removeEventListener("canplay", play);
      window.removeEventListener("pointerdown", playAfterInteraction);
      window.removeEventListener("keydown", playAfterInteraction);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return videoRef;
}

function HeroEyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md ring-1 ring-white/20">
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
      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold shadow-[0_10px_24px_-10px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:gap-3 group-hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.6)] ${styles}`}
    >
      {children}
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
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

      <div className="absolute left-5 top-5 sm:left-7 sm:top-7 md:left-9 md:top-9 z-10">
        <HeroEyebrow>{eyebrow}</HeroEyebrow>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 md:p-10">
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
          <div className="aspect-[16/9] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full">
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
                className={`absolute inset-0 h-full w-full object-cover object-[center_35%] ${mediaMotion}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
            </HeroCard>
          </div>

          {/* Right: Balloon Bouquets editorial card */}
          <div className="aspect-[3/2] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/product/balloon-bouquet"
              label="Shop balloon bouquets"
              eyebrow="Bestseller"
              cta="Build a bouquet"
              backgroundClass="bg-[#5b2230]"
              delayClass="[animation-delay:120ms]"
            >
              <img
                src={heroBalloons}
                alt="Custom balloon bouquets — delivered for every occasion"
                className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/45" />

              <div className="absolute left-0 right-0 top-[3.75rem] sm:top-[4.25rem] md:top-[4.75rem] z-10 px-5 sm:px-7 md:px-10">
                <p className="font-serif italic text-[#f6ead6] leading-[0.92] tracking-[-0.01em] text-[32px] sm:text-[44px] md:text-[52px] lg:text-[60px] max-w-[10ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                  Balloon
                  <br />
                  Bouquets
                </p>
                <p className="mt-2 sm:mt-3 text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.28em] text-[#f6ead6]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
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
