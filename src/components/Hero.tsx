import { useId, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import heroBalloons from "@/assets/hero-balloons.jpg";
import heroJuly4 from "@/assets/hero-july4.png.asset.json";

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
              label="Shop the 4th of July collection — America's 250th"
              cta="Shop 4th of July"
              backgroundClass="bg-[#0a1838]"
            >
              <img
                src={heroJuly4.url}
                alt="Happy 4th of July — celebrate America's 250th birthday, 1776–2026"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                width={1920}
                height={820}
                className={`absolute inset-0 h-full w-full object-cover object-center july4-shimmer ${mediaMotion}`}
                style={{ animation: "july4-shimmer 6s ease-in-out infinite" }}
              />

              {/* Firework bursts — radial gradient rings that scale + fade */}
              <Firework className="left-[18%] top-[8%]"  size={240} colors={["#ff3b3b", "#ffd166"]} delay="0s"    duration="2.4s" />
              <Firework className="left-[42%] top-[4%]"  size={300} colors={["#4cc9ff", "#ffffff"]} delay="0.7s"  duration="2.6s" />
              <Firework className="left-[64%] top-[12%]" size={220} colors={["#ff5577", "#ffb84a"]} delay="1.5s"  duration="2.2s" />
              <Firework className="left-[78%] top-[6%]"  size={260} colors={["#5b8cff", "#e6f0ff"]} delay="2.2s"  duration="2.8s" />
              <Firework className="left-[30%] top-[18%]" size={180} colors={["#ffd166", "#ffffff"]} delay="3.0s"  duration="2.0s" />

              {/* Twinkling stars sprinkled across the sky */}
              {TWINKLES.map((t, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="july4-twinkle pointer-events-none absolute rounded-full bg-white"
                  style={{
                    left: t.left,
                    top: t.top,
                    width: t.size,
                    height: t.size,
                    boxShadow: "0 0 6px rgba(255,255,255,0.9), 0 0 12px rgba(255,215,120,0.5)",
                    animation: `july4-twinkle ${t.dur}s ease-in-out ${t.delay}s infinite`,
                  }}
                />
              ))}

              {/* Falling confetti ribbons */}
              {CONFETTI.map((c, i) => (
                <span
                  key={`c-${i}`}
                  aria-hidden
                  className="pointer-events-none absolute"
                  style={{
                    left: c.left,
                    top: "-8%",
                    width: c.w,
                    height: c.h,
                    background: c.color,
                    borderRadius: 1,
                    animation: `${c.alt ? "july4-confetti-alt" : "july4-confetti"} ${c.dur}s linear ${c.delay}s infinite`,
                    transform: `rotate(${c.rot}deg)`,
                    opacity: 0,
                  }}
                />
              ))}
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

/* ---------------- Firework primitive ---------------- */
function Firework({
  className = "",
  size = 220,
  colors,
  delay = "0s",
  duration = "2.4s",
}: {
  className?: string;
  size?: number;
  colors: [string, string];
  delay?: string;
  duration?: string;
}) {
  const [c1, c2] = colors;
  return (
    <span
      aria-hidden
      className={`july4-firework pointer-events-none absolute ${className}`}
      style={{
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: "9999px",
        background: `radial-gradient(circle, ${c1} 0%, ${c2} 28%, rgba(255,255,255,0.6) 42%, rgba(255,255,255,0) 62%)`,
        mixBlendMode: "screen",
        filter: "blur(0.5px)",
        animation: `july4-firework ${duration} ease-out ${delay} infinite`,
      }}
    />
  );
}

/* Pre-computed twinkle + confetti layouts (deterministic — no random per render). */
const TWINKLES = [
  { left: "10%", top: "12%", size: 3, dur: 2.4, delay: 0.0 },
  { left: "22%", top: "6%",  size: 2, dur: 3.1, delay: 0.6 },
  { left: "36%", top: "14%", size: 3, dur: 2.7, delay: 1.2 },
  { left: "48%", top: "9%",  size: 2, dur: 3.4, delay: 0.3 },
  { left: "55%", top: "20%", size: 2, dur: 2.9, delay: 1.7 },
  { left: "62%", top: "6%",  size: 3, dur: 3.2, delay: 0.9 },
  { left: "72%", top: "16%", size: 2, dur: 2.6, delay: 0.4 },
  { left: "82%", top: "9%",  size: 3, dur: 3.0, delay: 1.4 },
  { left: "90%", top: "18%", size: 2, dur: 2.8, delay: 0.7 },
  { left: "44%", top: "26%", size: 2, dur: 3.3, delay: 2.0 },
];

const CONFETTI: Array<{
  left: string; w: number; h: number; color: string; dur: number; delay: number; rot: number; alt?: boolean;
}> = [
  { left: "6%",  w: 4, h: 10, color: "#ef3b3b", dur: 7.5, delay: 0.0, rot: 10 },
  { left: "14%", w: 3, h: 8,  color: "#ffffff", dur: 8.2, delay: 1.4, rot: -20, alt: true },
  { left: "24%", w: 4, h: 10, color: "#2d5dff", dur: 6.8, delay: 0.7, rot: 30 },
  { left: "38%", w: 3, h: 9,  color: "#f7c948", dur: 9.0, delay: 2.1, rot: -10, alt: true },
  { left: "52%", w: 4, h: 11, color: "#ef3b3b", dur: 7.0, delay: 1.0, rot: 25 },
  { left: "66%", w: 3, h: 8,  color: "#2d5dff", dur: 8.4, delay: 0.4, rot: -25, alt: true },
  { left: "76%", w: 4, h: 10, color: "#ffffff", dur: 7.6, delay: 1.8, rot: 15 },
  { left: "88%", w: 3, h: 9,  color: "#f7c948", dur: 8.8, delay: 0.6, rot: -15, alt: true },
  { left: "94%", w: 4, h: 11, color: "#ef3b3b", dur: 7.2, delay: 2.4, rot: 20 },
];
