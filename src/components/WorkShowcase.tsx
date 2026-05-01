import { ArrowUpRight, Instagram, Sparkles, Star } from "lucide-react";
import arch from "@/assets/work/balloon-arch-pastel.jpg";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg";
import sage from "@/assets/work/balloon-wall-sage.jpg";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg";
import babyShower from "@/assets/work/balloon-baby-shower.jpg";
import blackGold from "@/assets/work/balloon-black-gold.jpg";
import tropical from "@/assets/work/balloon-tropical.jpg";
import column from "@/assets/work/balloon-column.jpg";

type Work = {
  src: string;
  title: string;
  category: string;
  size: "tall" | "short";
};

// Mixed sizes create a more dynamic, editorial rhythm
const rowOne: Work[] = [
  { src: arch, title: "Pink & Gold Arch", category: "Wedding", size: "tall" },
  { src: rainbow, title: "Rainbow Garland", category: "Kids Party", size: "short" },
  { src: blackGold, title: "Milestone 30", category: "Birthday", size: "tall" },
  { src: bouquet, title: "Helium Bouquet", category: "Delivery", size: "short" },
];

const rowTwo: Work[] = [
  { src: sage, title: "Sage & Terracotta", category: "Organic", size: "short" },
  { src: babyShower, title: "Pastel Shower", category: "Baby Shower", size: "tall" },
  { src: tropical, title: "Tropical Arch", category: "Beach", size: "short" },
  { src: column, title: "Number Column", category: "Quinceañera", size: "tall" },
];

const Tile = ({ src, title, category, size }: Work) => (
  <figure
    className={`
      group relative shrink-0 overflow-hidden rounded-[18px]
      ${size === "tall" ? "w-[280px] sm:w-[340px] aspect-[4/5]" : "w-[320px] sm:w-[400px] aspect-[5/4]"}
      ring-1 ring-white/40
      shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)]
    `}
  >
    <img
      src={src}
      alt={`${title} — ${category}`}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]"
    />

    {/* Gradient veil */}
    <div
      aria-hidden
      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
    />

    {/* Top-left category chip */}
    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground shadow-sm">
      <span className="h-1.5 w-1.5 rounded-full bg-sage" /> {category}
    </span>

    {/* Top-right corner action */}
    <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-foreground shadow-sm transition-transform duration-300 group-hover:rotate-45">
      <ArrowUpRight className="h-4 w-4" />
    </span>

    {/* Caption */}
    <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
      <p className="font-display text-[18px] sm:text-[21px] font-semibold leading-tight text-white drop-shadow-md">
        {title}
      </p>
      <div className="mt-1.5 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/85">
        <span>Custom by Party Planet</span>
        <span aria-hidden className="h-1 w-1 rounded-full bg-white/50" />
        <span className="inline-flex items-center gap-0.5">
          <Star className="h-3 w-3 fill-current" /> 5.0
        </span>
      </div>
    </figcaption>
  </figure>
);

const Row = ({
  items,
  reverse = false,
}: {
  items: Work[];
  reverse?: boolean;
}) => (
  <div className="group relative overflow-hidden">
    {/* Edge fades */}
    <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-32 bg-gradient-to-r from-background via-background/80 to-transparent" />
    <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-32 bg-gradient-to-l from-background via-background/80 to-transparent" />

    <div
      className={`
        flex w-max items-center gap-4 sm:gap-6
        ${reverse ? "animate-marquee-reverse" : "animate-marquee-slow"}
        group-hover:[animation-play-state:paused]
        motion-reduce:animate-none
      `}
    >
      {[...items, ...items].map((w, i) => (
        <Tile key={`${reverse ? "b" : "a"}-${i}`} {...w} />
      ))}
    </div>
  </div>
);

export const WorkShowcase = () => (
  <section
    aria-labelledby="our-work-heading"
    className="relative overflow-hidden bg-background py-16 sm:py-20 md:py-24"
  >
    {/* Soft sage glow accents */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-0 opacity-60"
    >
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sage/15 blur-3xl" />
      <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-sage-soft/60 blur-3xl" />
    </div>

    <div className="relative mx-auto w-full max-w-[1400px] px-4 sm:px-6">
      {/* Header */}
      <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
        <p className="inline-flex items-center gap-2 rounded-full bg-sage-soft/70 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sage ring-1 ring-sage/20">
          <Sparkles className="h-3 w-3" /> Our Work · Tampa, FL
        </p>
        <h2
          id="our-work-heading"
          className="mt-4 font-display text-[34px] sm:text-[44px] md:text-[54px] font-semibold leading-[1.05] tracking-tight text-foreground"
        >
          A peek inside our{" "}
          <span className="relative inline-block text-sage">
            party studio
            <svg
              aria-hidden
              viewBox="0 0 200 12"
              className="absolute -bottom-1 left-0 h-2 w-full text-sage/40"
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
          .
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-foreground/65 sm:text-[16px]">
          Real installs from real celebrations — every arch, garland and bouquet
          is hand-built by our team for clients across Tampa Bay.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-semibold text-background transition-colors hover:bg-sage hover:text-sage-foreground"
          >
            <Instagram className="h-4 w-4" />
            Follow @partyplanet
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
          </a>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-[13px] font-semibold text-foreground ring-1 ring-foreground/15 transition-colors hover:bg-sage-soft hover:ring-sage/30"
          >
            Book a custom install
          </a>
        </div>
      </div>

      {/* Two contra-flowing rows */}
      <div className="flex flex-col gap-5 sm:gap-6">
        <Row items={rowOne} />
        <Row items={rowTwo} reverse />
      </div>
    </div>
  </section>
);

export default WorkShowcase;
