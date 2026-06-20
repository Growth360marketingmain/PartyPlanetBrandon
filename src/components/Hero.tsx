import { useId, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import heroBalloons from "@/assets/hero-balloons.jpg";
import heroFloridaSummer from "@/assets/hero-florida-summer.jpg.asset.json";
import heroFloridaSummerVideo from "@/assets/hero-florida-summer.mp4.asset.json";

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
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <h2 id={headingId} className="sr-only">
        Featured collections
      </h2>

      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-10">
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-2 lg:[grid-template-columns:62fr_38fr] lg:h-[440px]">
          {/* Left: Florida Summer collection hero card */}
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <HeroCard
              href="/shop/seasonal-holiday"
              label="Shop the Florida Summer collection"
              cta="Shop Summer"
              backgroundClass="bg-[#d4f1f4]"
            >
              <video
                src={heroFloridaSummerVideo.url}
                poster={heroFloridaSummer.url}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden
                className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
              />

              {/* Tropical wash for ambience */}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-tr from-[#006d77]/25 via-transparent to-[#ff7f50]/15"
              />

              {/* Right-side scrim so copy stays legible over any frame */}
              <div
                aria-hidden
                className="absolute inset-y-0 right-0 w-[68%] bg-gradient-to-l from-[#0b3b46]/70 via-[#0b3b46]/35 to-transparent"
              />

              {/* Floating sun glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-[#ffd27a]/40 blur-3xl animate-pulse"
              />

              {/* Editorial copy block */}
              <div className="absolute inset-y-0 right-0 z-10 flex w-[58%] flex-col justify-center px-4 sm:px-5 md:px-8 lg:px-10 text-right">
                <p className="font-sans text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.42em] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] animate-fade-in">
                  Sunshine State Vibes
                </p>
                <p className="mt-2 font-display leading-[0.92] tracking-[-0.015em] text-white text-[clamp(34px,7vw,68px)] lg:text-[68px] drop-shadow-[0_3px_12px_rgba(0,0,0,0.5)] animate-fade-in [animation-delay:120ms]">
                  Florida
                  <br />
                  <span
                    className="bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg,#fff8dc 0%,#ffb347 100%)",
                    }}
                  >
                    Summer
                  </span>
                </p>
                <div className="mt-3 ml-auto h-px w-20 bg-gradient-to-l from-white/80 to-transparent" />
                <p className="mt-3 ml-auto max-w-[24ch] font-sans text-[clamp(10px,1.2vw,12px)] uppercase tracking-[0.28em] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] animate-fade-in [animation-delay:240ms]">
                  Pool · Beach · Backyard parties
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
              backgroundClass="bg-[#f1e7d6]"
              delayClass="[animation-delay:120ms]"
            >
              {/* Single full-bleed image — bouquet on the right, cream negative space on the left baked into the photo */}
              <img
                src={heroBalloons}
                alt="Elegant black, gold and cream balloon bouquet"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center ${mediaMotion}`}
              />

              {/* Editorial copy block, left-aligned */}
              <div className="absolute inset-y-0 left-0 z-10 flex w-[55%] flex-col justify-center px-4 sm:px-5 md:px-8 lg:px-10">
                <p className="font-sans text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.42em] text-[#8a6a2a]">
                  Signature
                </p>
                <p className="mt-2 font-serif italic text-[#1a1208] leading-[0.92] tracking-[-0.01em] text-[clamp(30px,6.5vw,62px)] lg:text-[62px]">
                  Balloon
                  <br />
                  <span
                    className="bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg,#caa15a 0%,#8a6a2a 100%)",
                    }}
                  >
                    Bouquets
                  </span>
                </p>
                <div className="mt-3 h-px w-16 bg-gradient-to-r from-[#8a6a2a]/70 to-transparent" />
                <p className="mt-3 max-w-[22ch] font-sans text-[clamp(10px,1.2vw,12px)] uppercase tracking-[0.28em] text-[#3b2c12]/80">
                  Hand-crafted for every celebration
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
