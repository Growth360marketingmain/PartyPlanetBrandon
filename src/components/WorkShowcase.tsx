import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Instagram, MapPin, Sparkles } from "lucide-react";

import arch from "@/assets/work/balloon-arch-pastel.jpg";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg";
import sage from "@/assets/work/balloon-wall-sage.jpg";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg";
import babyShower from "@/assets/work/balloon-baby-shower.jpg";
import blackGold from "@/assets/work/balloon-black-gold.jpg";
import tropical from "@/assets/work/balloon-tropical.jpg";
import column from "@/assets/work/balloon-column.jpg";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type WorkItem = {
  src: string;
  title: string;
  category: string;
  venue: string;
  accent: string; // HSL color from theme tokens
};

type MarqueeStyle = CSSProperties & { "--duration": string };
type AccentStyle = CSSProperties & { "--card-accent": string };
type ConfettiStyle = CSSProperties & {
  "--fall-dur": string;
  "--fall-delay": string;
  "--drift": string;
};

// Use logo accent palette (already HSL tokens) for tasteful color punctuation
const ACCENT_RED = "hsl(var(--logo-red))";
const ACCENT_ORANGE = "hsl(var(--logo-orange))";
const ACCENT_YELLOW = "hsl(var(--logo-yellow))";
const ACCENT_GREEN = "hsl(var(--sage))";
const ACCENT_PURPLE = "hsl(var(--logo-purple))";
const ACCENT_BLUE = "hsl(var(--logo-blue))";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const rowOne: WorkItem[] = [
  { src: arch,      title: "Pink & Gold Arch",  category: "Wedding",    venue: "Armature Works", accent: ACCENT_RED },
  { src: rainbow,   title: "Rainbow Garland",   category: "Kids Party", venue: "Hyde Park",      accent: ACCENT_YELLOW },
  { src: blackGold, title: "Milestone 30",      category: "Birthday",   venue: "The Vault",      accent: ACCENT_PURPLE },
  { src: bouquet,   title: "Helium Bouquet",    category: "Delivery",   venue: "South Tampa",    accent: ACCENT_RED },
];

const rowTwo: WorkItem[] = [
  { src: sage,       title: "Sage & Terracotta", category: "Organic",     venue: "Oxford Exchange", accent: ACCENT_GREEN },
  { src: babyShower, title: "Pastel Shower",     category: "Baby Shower", venue: "Davis Islands",   accent: ACCENT_ORANGE },
  { src: tropical,   title: "Tropical Arch",     category: "Beach",       venue: "Clearwater",      accent: ACCENT_BLUE },
  { src: column,     title: "Number Column",     category: "Quinceañera", venue: "Ybor City",       accent: ACCENT_RED },
];

const stats = [
  { value: "10+", label: "Years in Brandon", color: ACCENT_RED },
  { value: "38k", label: "Balloons delivered", color: ACCENT_ORANGE },
  { value: "0",   label: "Sad birthdays", color: ACCENT_GREEN },
];

// ─── CONFETTI ─────────────────────────────────────────────────────────────────
const CONFETTI_COLORS = [ACCENT_RED, ACCENT_ORANGE, ACCENT_YELLOW, ACCENT_GREEN, ACCENT_PURPLE, ACCENT_BLUE];
const CONFETTI_COUNT = 28;

function useConfetti() {
  const pieces = useRef(
    Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 5 + Math.random() * 7,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      delay: Math.random() * 8,
      duration: 7 + Math.random() * 8,
      rotate: Math.random() * 360,
      shape: Math.random() > 0.5 ? "rect" : "circle",
      drift: (Math.random() - 0.5) * 120,
    })),
  );
  return pieces.current;
}

// ─── PARALLAX ─────────────────────────────────────────────────────────────────
function useParallax(factor = 0.14) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setOffset(window.scrollY * factor));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [factor]);
  return offset;
}

// ─── CARD ─────────────────────────────────────────────────────────────────────
function WorkCard({ item, isClone = false }: { item: WorkItem; isClone?: boolean }) {
  const { src, title, category, venue, accent } = item;
  const style: AccentStyle = { "--card-accent": accent };

  return (
    <figure
      aria-hidden={isClone || undefined}
      style={style}
      className="
        group/card relative shrink-0 overflow-hidden
        w-[220px] sm:w-[260px] md:w-[290px] aspect-[3/4]
        rounded-[20px] ring-1 ring-foreground/10
        shadow-[0_18px_40px_-26px_rgba(0,0,0,0.55)]
        transition-all duration-500 ease-out
        hover:-translate-y-1.5 hover:shadow-[0_28px_56px_-24px_rgba(0,0,0,0.45)]
        cursor-pointer
      "
    >
      <img
        src={src}
        alt={`${title} — ${category} balloon install at ${venue}`}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover/card:scale-[1.05]"
      />

      {/* Soft vignette tuned for cream backdrop */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

      {/* Accent inner glow on hover */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-[20px] opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
        style={{ boxShadow: "inset 0 0 36px -10px var(--card-accent)" }}
      />

      {/* Category pill — uses card accent */}
      <span
        className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] backdrop-blur-md"
        style={{ background: "rgba(255,255,255,0.85)", color: "hsl(var(--foreground))" }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--card-accent)" }} />
        {category}
      </span>

      <figcaption className="absolute inset-x-0 bottom-0 p-4">
        <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80">
          <MapPin className="h-3 w-3" />
          {venue}
        </p>
        <p className="font-display text-[18px] sm:text-[20px] font-semibold leading-tight text-white drop-shadow-md">
          {title}
        </p>
      </figcaption>
    </figure>
  );
}

// ─── MARQUEE ROW (reuses existing .work-showcase-track CSS) ───────────────────
function MarqueeRow({
  items,
  reverse = false,
  duration = "68s",
}: {
  items: WorkItem[];
  reverse?: boolean;
  duration?: string;
}) {
  const style: MarqueeStyle = { "--duration": duration };
  return (
    <div className="work-showcase-row group/row relative overflow-hidden">
      <div
        style={style}
        className={`work-showcase-track flex w-max items-center ${reverse ? "is-reverse" : ""}`}
      >
        {[0, 1].map((clone) => (
          <div key={clone} className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4" aria-hidden={clone === 1 || undefined}>
            {items.map((item, i) => (
              <WorkCard key={`${clone}-${i}`} item={item} isClone={clone === 1} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export function WorkShowcase() {
  const parallaxY = useParallax(0.14);
  const confetti = useConfetti();

  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative overflow-hidden bg-background"
    >
      {/* Parallax backdrop layers — light & airy */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ transform: `translateY(${parallaxY * -0.5}px)` }}
      >
        <div
          className="absolute -left-24 top-0 h-[440px] w-[440px] rounded-full opacity-30 blur-3xl"
          style={{ background: `radial-gradient(circle, ${ACCENT_GREEN} 0%, transparent 70%)` }}
        />
        <div
          className="absolute -right-24 top-[18%] h-[380px] w-[380px] rounded-full opacity-25 blur-3xl"
          style={{ background: `radial-gradient(circle, ${ACCENT_RED} 0%, transparent 70%)` }}
        />
        <div
          className="absolute bottom-[8%] left-[28%] h-[320px] w-[320px] rounded-full opacity-20 blur-3xl"
          style={{ background: `radial-gradient(circle, ${ACCENT_YELLOW} 0%, transparent 70%)` }}
        />
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--foreground)/0.5) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)/0.5) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      {/* Confetti */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
        {confetti.map((p) => {
          const style: ConfettiStyle = {
            left: `${p.x}%`,
            top: 0,
            width: p.shape === "circle" ? p.size : p.size * 0.6,
            height: p.shape === "circle" ? p.size : p.size * 1.4,
            background: p.color,
            borderRadius: p.shape === "circle" ? "50%" : "2px",
            rotate: `${p.rotate}deg`,
            opacity: 0,
            "--fall-dur": `${p.duration}s`,
            "--fall-delay": `${p.delay}s`,
            "--drift": `${p.drift}px`,
          };
          return <span key={p.id} className="work-confetti-piece" style={style} />;
        })}
      </div>

      {/* Header */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 pt-14 sm:pt-20 pb-8 sm:pb-12">
        {/* Live badge */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-sage-soft/70 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sage ring-1 ring-sage/20 work-float-badge">
          <span className="h-2 w-2 rounded-full bg-sage work-live-dot" />
          <Sparkles className="h-3 w-3" />
          Brandon, FL · Est. 2014
        </div>

        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_auto] lg:gap-10">
          {/* Headline + CTAs */}
          <div>
            <h2
              id="our-work-heading"
              className="font-display font-semibold leading-[1.02] tracking-tight text-foreground"
              style={{ fontSize: "clamp(40px, 7vw, 84px)" }}
            >
              <span className="block">Real parties.</span>
              <span className="block text-sage">Real Tampa.</span>
              <span className="block">
                Bring the{" "}
                <span className="relative inline-block text-foreground">
                  noise.
                  <svg
                    aria-hidden
                    viewBox="0 0 200 12"
                    className="absolute -bottom-1 left-0 h-2 w-full text-sage/60"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 8 Q 50 0, 100 6 T 198 4"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                </span>
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-foreground/65 sm:text-[15.5px]">
              Balloon arches, custom installs, and same-day delivery across Brandon &amp; the bay.
              We&rsquo;ve been making Tampa parties unforgettable for over 10 years.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[12.5px] font-semibold text-background transition-all hover:-translate-y-0.5 hover:bg-sage hover:text-sage-foreground hover:shadow-lg"
              >
                <Instagram className="h-3.5 w-3.5" />
                @partyplanetbrandon
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
              </a>
              <a
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-[12.5px] font-semibold text-foreground ring-1 ring-foreground/15 transition-all hover:-translate-y-0.5 hover:bg-sage-soft hover:ring-sage/30"
              >
                Book a custom install
              </a>
            </div>
          </div>

          {/* Stats card */}
          <div className="min-w-[260px] rounded-2xl bg-card/85 p-5 ring-1 ring-foreground/10 backdrop-blur-sm sm:p-6">
            <div className="flex flex-col gap-4">
              {stats.map((s) => (
                <div key={s.label} className="flex items-baseline justify-between gap-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/55">
                    {s.label}
                  </span>
                  <span
                    className="font-display text-[34px] font-semibold leading-none sm:text-[40px]"
                    style={{ color: s.color }}
                  >
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-foreground/10 pt-3 text-[9.5px] font-bold uppercase tracking-[0.18em] text-foreground/45">
              <span className="h-1.5 w-1.5 rounded-full bg-sage work-live-dot" />
              Delivery from $30 · Pickup available
            </div>
          </div>
        </div>
      </div>

      {/* Marquee rows */}
      <div className="relative z-10 flex flex-col gap-3 pb-14 sm:gap-4 sm:pb-20">
        <MarqueeRow items={rowOne} duration="68s" />
        <MarqueeRow items={rowTwo} reverse duration="80s" />
      </div>

      {/* Bottom edge fade into background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{ background: "linear-gradient(to bottom, transparent, hsl(var(--background)))" }}
      />
    </section>
  );
}

export default WorkShowcase;
