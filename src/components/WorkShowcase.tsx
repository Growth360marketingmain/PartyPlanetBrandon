import type { CSSProperties } from "react";
import { ArrowUpRight, Instagram, MapPin, Sparkles } from "lucide-react";

import arch from "@/assets/work/balloon-arch-pastel.jpg";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg";
import sage from "@/assets/work/balloon-wall-sage.jpg";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg";
import babyShower from "@/assets/work/balloon-baby-shower.jpg";
import blackGold from "@/assets/work/balloon-black-gold.jpg";
import tropical from "@/assets/work/balloon-tropical.jpg";
import column from "@/assets/work/balloon-column.jpg";

type WorkItem = {
  src: string;
  title: string;
  category: string;
  venue: string;
  accent: string;
};

type AccentStyle = CSSProperties & { "--accent": string };
type MarqueeStyle = CSSProperties & { "--duration": string };

const rowOne: WorkItem[] = [
  { src: arch, title: "Pink & Gold Arch", category: "Wedding", venue: "Armature Works", accent: "#E8A2A8" },
  { src: rainbow, title: "Rainbow Garland", category: "Kids Party", venue: "Hyde Park", accent: "#F2B544" },
  { src: blackGold, title: "Milestone 30", category: "Birthday", venue: "The Vault", accent: "#C9A24A" },
  { src: bouquet, title: "Helium Bouquet", category: "Delivery", venue: "South Tampa", accent: "#D67C8A" },
];

const rowTwo: WorkItem[] = [
  { src: sage, title: "Sage & Terracotta", category: "Organic", venue: "Oxford Exchange", accent: "#8FA68B" },
  { src: babyShower, title: "Pastel Shower", category: "Baby Shower", venue: "Davis Islands", accent: "#C7B8DC" },
  { src: tropical, title: "Tropical Arch", category: "Beach", venue: "Clearwater", accent: "#5BAEC0" },
  { src: column, title: "Number Column", category: "Quinceañera", venue: "Ybor City", accent: "#D67C8A" },
];

const stats = [
  { value: "1.2k+", label: "Installs" },
  { value: "4.9★", label: "Avg rating" },
  { value: "24h", label: "Lead time" },
];

function WorkCard({ item, isClone = false }: { item: WorkItem; isClone?: boolean }) {
  const { src, title, category, venue, accent } = item;
  const style: AccentStyle = { "--accent": accent };

  return (
    <figure
      aria-hidden={isClone || undefined}
      style={style}
      className="
        group/tile relative shrink-0 overflow-hidden rounded-[22px]
        w-[280px] sm:w-[340px] md:w-[380px] aspect-[4/5]
        ring-1 ring-foreground/10
        shadow-[0_24px_50px_-30px_rgba(0,0,0,0.55)]
        transition-transform duration-500 hover:-translate-y-1
      "
    >
      <img
        src={src}
        alt={`${title} — ${category} balloon install at ${venue}`}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover/tile:scale-[1.04]"
      />

      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
      />

      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground shadow-sm backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />
        {category}
      </span>

      <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/85">
          <MapPin className="h-3 w-3" />
          {venue}
        </div>
        <p className="mt-1.5 font-display text-[19px] sm:text-[22px] font-semibold leading-tight text-white drop-shadow-md">
          {title}
        </p>
      </figcaption>
    </figure>
  );
}

function MarqueeGroup({ items, isClone = false }: { items: WorkItem[]; isClone?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-4 sm:gap-6 pr-4 sm:pr-6" aria-hidden={isClone || undefined}>
      {items.map((item, i) => (
        <WorkCard key={`${isClone ? "c" : "o"}-${i}`} item={item} isClone={isClone} />
      ))}
    </div>
  );
}

function WorkMarquee({
  items,
  reverse = false,
  duration = "64s",
}: {
  items: WorkItem[];
  reverse?: boolean;
  duration?: string;
}) {
  const style: MarqueeStyle = { "--duration": duration };

  return (
    <div className="group/row relative overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-32 bg-gradient-to-r from-background via-background/85 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-32 bg-gradient-to-l from-background via-background/85 to-transparent" />

      <div
        style={style}
        className={`
          flex w-max items-center
          ${reverse ? "animate-marquee-reverse" : "animate-marquee-slow"}
          [animation-duration:var(--duration)]
          group-hover/row:[animation-play-state:paused]
          motion-reduce:animate-none
        `}
      >
        <MarqueeGroup items={items} />
        <MarqueeGroup items={items} isClone />
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="font-display text-[28px] sm:text-[32px] font-semibold leading-none text-foreground">
        {value}
      </span>
      <span className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
        {label}
      </span>
    </div>
  );
}

export function WorkShowcase() {
  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative overflow-hidden bg-background py-20 sm:py-24 md:py-28"
    >
      {/* Soft sage glow accents */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-sage/15 blur-3xl" />
        <div className="absolute -right-32 bottom-20 h-96 w-96 rounded-full bg-sage-soft/60 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-4 sm:px-6">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-sage-soft/70 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sage ring-1 ring-sage/20">
            <Sparkles className="h-3 w-3" />
            Our Work · Tampa, FL
          </p>

          <h2
            id="our-work-heading"
            className="mt-4 font-display text-[36px] sm:text-[48px] md:text-[58px] font-semibold leading-[1.02] tracking-tight text-foreground"
          >
            Party details that feel{" "}
            <span className="relative inline-block text-sage">
              polished
              <svg
                aria-hidden
                viewBox="0 0 200 12"
                className="absolute -bottom-1 left-0 h-2 w-full text-sage/45"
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
            , not predictable.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-foreground/65 sm:text-[16px]">
            Custom balloon installs, arches, garlands, and statement pieces
            designed to make the room feel elevated, playful, and ready to
            celebrate.
          </p>

          <div className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-4 sm:gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={index === 1 ? "border-x border-foreground/10" : ""}
              >
                <Stat value={stat.value} label={stat.label} />
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-semibold text-background transition-all hover:bg-sage hover:text-sage-foreground hover:-translate-y-0.5 hover:shadow-lg"
            >
              <Instagram className="h-4 w-4" />
              Follow @partyplanet
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
            </a>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-[13px] font-semibold text-foreground ring-1 ring-foreground/15 transition-all hover:bg-sage-soft hover:ring-sage/30 hover:-translate-y-0.5"
            >
              Book a custom install
            </a>
          </div>
        </div>

        {/* Two contra-flowing marquee rows */}
        <div className="flex flex-col gap-5 sm:gap-6">
          <WorkMarquee items={rowOne} duration="68s" />
          <WorkMarquee items={rowTwo} reverse duration="76s" />
        </div>

        {/* Bottom social proof strip */}
        <div className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/50">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-sage" />
            Tampa Bay celebrations
          </span>
          <span aria-hidden className="hidden sm:inline">·</span>
          <span>Custom installs</span>
          <span aria-hidden className="hidden sm:inline">·</span>
          <span>Delivery available</span>
        </div>
      </div>
    </section>
  );
}

export default WorkShowcase;
