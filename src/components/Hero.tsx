import { useEffect, useId, useRef, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";

import heroBalloons from "@/assets/hero-balloons.jpg";
import heroAmerica250 from "@/assets/hero-america-250.jpg";
import heroAmerica250Video from "@/assets/hero-america-250.mp4.asset.json";

type HeroCardProps = {
  href: string;
  label: string;
  eyebrow?: string;
  title?: ReactNode;
  description?: string;
  cta: string;
  secondaryCta?: string;
  backgroundClass: string;
  delayClass?: string;
  overlayClassName?: string;
  children: ReactNode;
};

type HeroCtaProps = {
  children: ReactNode;
  variant?: "light" | "dark" | "gold";
};

const trustItems = [
  "Same-day balloon options",
  "Local Tampa Bay pickup",
  "Custom bouquets",
];

const mediaMotion =
  "transition-transform duration-[1800ms] ease-out will-change-transform group-hover:scale-[1.045] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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
    video.setAttribute("webkit-playsinline", "");

    const tryPlay = () => {
      video.muted = true;
      video.play().catch(() => {
        // Autoplay can be blocked on some browsers. Poster image remains visible.
      });
    };

    tryPlay();

    video.addEventListener("canplay", tryPlay);

    const retryOnInteraction = () => tryPlay();
    window.addEventListener("pointerdown", retryOnInteraction, {
      once: true,
      passive: true,
    });

    return () => {
      video.removeEventListener("canplay", tryPlay);
      window.removeEventListener("pointerdown", retryOnInteraction);
    };
  }, []);

  return videoRef;
}

function HeroCta({ children, variant = "light" }: HeroCtaProps) {
  const styles = {
    light: "bg-white text-foreground shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)]",
    dark: "bg-foreground/90 text-white shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)] backdrop-blur-sm",
    gold: "bg-[linear-gradient(135deg,#f7d073,#a8751f)] text-[#170f05] shadow-[0_16px_34px_-16px_rgba(168,117,31,0.75)]",
  };

  return (
    <span
      className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-[12px] font-black uppercase tracking-[0.12em] transition-all duration-300 group-hover:gap-3 md:px-5 md:py-2.5 md:text-[13px] ${styles[variant]}`}
    >
      {children}
      <ArrowUpRight
        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45 md:h-4 md:w-4"
        aria-hidden="true"
      />
    </span>
  );
}

function HeroCard({
  href,
  label,
  eyebrow,
  title,
  description,
  cta,
  secondaryCta,
  backgroundClass,
  delayClass = "",
  overlayClassName = "bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent",
  children,
}: HeroCardProps) {
  return (
    <a
      href={href}
      aria-label={label}
      className={`group relative block h-full overflow-hidden rounded-[30px] border border-white/60 ring-1 ring-black/10 shadow-[0_1px_0_0_rgba(255,255,255,0.7)_inset,0_24px_60px_-28px_rgba(15,23,42,0.55),0_8px_20px_-12px_rgba(15,23,42,0.24)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.7)_inset,0_34px_80px_-30px_rgba(15,23,42,0.68),0_12px_28px_-16px_rgba(15,23,42,0.32)] ${backgroundClass} ${delayClass} ${focusRing}`}
    >
      {children}

      <div aria-hidden="true" className={`absolute inset-0 z-[1] ${overlayClassName}`} />

      {(eyebrow || title || description) && (
        <div className="absolute inset-x-0 top-0 z-10 p-5 sm:p-6 md:p-8 lg:p-10">
          {eyebrow && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {eyebrow}
            </p>
          )}

          {title && (
            <div className="mt-3 max-w-[12ch] font-display text-[clamp(34px,5vw,70px)] font-black leading-[0.92] tracking-[-0.045em] text-white drop-shadow-sm">
              {title}
            </div>
          )}

          {description && (
            <p className="mt-4 max-w-[34ch] text-sm font-medium leading-6 text-white/82 md:text-[15px]">
              {description}
            </p>
          )}
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6 md:p-8 lg:p-10">
        <HeroCta>{cta}</HeroCta>

        {secondaryCta && (
          <span className="hidden items-center gap-1.5 text-[12px] font-black uppercase tracking-[0.16em] text-white/80 transition-colors group-hover:text-white sm:inline-flex">
            {secondaryCta}
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        )}
      </div>
    </a>
  );
}

function TrustStrip() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 px-1 md:mt-5">
      {trustItems.map((item) => (
        <span
          key={item}
          className="inline-flex items-center gap-1.5 rounded-full border border-header-border/70 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-foreground/65 shadow-sm backdrop-blur"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-party-green" aria-hidden="true" />
          {item}
        </span>
      ))}
    </div>
  );
}

const Hero = () => {
  const headingId = useId();
  const videoRef = useAutoplayVideo();

  return (
    <section
      aria-labelledby={headingId}
      className="relative isolate w-full overflow-hidden bg-[radial-gradient(circle_at_12%_8%,hsl(var(--gold)/0.16),transparent_32%),radial-gradient(circle_at_88%_12%,hsl(var(--sage)/0.14),transparent_34%),linear-gradient(180deg,hsl(var(--background))_0%,#fbfcff_100%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-header-border to-transparent"
      />

      <div className="mx-auto w-full max-w-[1450px] px-3 py-4 sm:px-4 sm:py-6 md:px-6 md:py-10">
        <div className="mb-4 flex flex-col gap-3 md:mb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-header-border bg-white/80 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-party-green shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Party Planet Brandon
            </p>

            <h1
              id={headingId}
              className="mt-3 max-w-3xl font-display text-[clamp(34px,5vw,72px)] font-black leading-[0.95] tracking-[-0.055em] text-slate-950"
            >
              Party supplies, balloons, and celebrations made easy.
            </h1>
          </div>

          <p className="max-w-[44ch] text-sm font-medium leading-6 text-foreground/62 md:text-[15px]">
            Shop seasonal favorites, balloon bouquets, party essentials, costumes,
            and themed collections for pickup or local celebration planning.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 lg:h-[510px] lg:grid-cols-2 lg:[grid-template-columns:1.45fr_1fr]">
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/shop/themes-occasions/patriotic"
              label="Shop 4th of July and patriotic collection"
              eyebrow="Limited season"
              title={
                <>
                  America
                  <br />
                  250
                </>
              }
              description="Red, white, and blue party supplies, decorations, balloons, and patriotic celebration essentials."
              cta="Shop 4th of July"
              secondaryCta="Patriotic collection"
              backgroundClass="bg-[#0a1330]"
            >
              <video
                ref={videoRef}
                src={heroAmerica250Video.url}
                poster={heroAmerica250}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="America 250 and patriotic party collection"
                className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
              />
            </HeroCard>
          </div>

          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/balloon-book"
              label="Build custom balloon bouquets"
              cta="Build a bouquet"
              secondaryCta="Balloon book"
              backgroundClass="bg-[#f1e7d6]"
              delayClass="[animation-delay:120ms]"
              overlayClassName="bg-gradient-to-r from-[#f7efdf]/90 via-[#f7efdf]/40 to-transparent"
            >
              <img
                src={heroBalloons}
                alt="Elegant black, gold and cream balloon bouquet"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
              />

              <div className="absolute inset-y-0 left-0 z-10 flex w-[58%] flex-col justify-center px-5 sm:px-6 md:px-8 lg:px-10">
                <p className="font-sans text-[10px] font-black uppercase tracking-[0.42em] text-[#8a6a2a] sm:text-[11px] md:text-[12px]">
                  Signature
                </p>

                <p className="mt-2 font-serif text-[clamp(34px,6vw,68px)] italic leading-[0.9] tracking-[-0.025em] text-[#1a1208] lg:text-[68px]">
                  Balloon
                  <br />
                  <span
                    className="bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg,#d6ad63 0%,#8a6a2a 100%)",
                    }}
                  >
                    Bouquets
                  </span>
                </p>

                <div className="mt-4 h-px w-20 bg-gradient-to-r from-[#8a6a2a]/70 to-transparent" />

                <p className="mt-4 max-w-[24ch] font-sans text-[clamp(10px,1.1vw,12px)] font-bold uppercase leading-5 tracking-[0.24em] text-[#3b2c12]/78">
                  Hand-crafted for every celebration
                </p>
              </div>
            </HeroCard>
          </div>
        </div>

        <TrustStrip />
      </div>
    </section>
  );
};

export default Hero;
