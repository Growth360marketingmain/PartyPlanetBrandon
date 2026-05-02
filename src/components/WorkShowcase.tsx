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
        group/tile relative shrink-0 overflow-hidden rounded-[18px]
        w-[240px] sm:w-[280px] md:w-[300px] aspect-[4/5]
        ring-1 ring-foreground/10
        shadow-[0_18px_40px_-26px_rgba(0,0,0,0.55)]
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

      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-foreground shadow-sm backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />
        {category}
      </span>

      <figcaption className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
          <MapPin className="h-3 w-3" />
          {venue}
        </div>
        <p className="mt-1 font-display text-[17px] sm:text-[19px] font-semibold leading-tight text-white drop-shadow-md">
          {title}
        </p>
      </figcaption>
    </figure>
  );
}

function MarqueeGroup({ items, isClone = false }: { items: WorkItem[]; isClone?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-3 sm:gap-4 pr-3 sm:pr-4" aria-hidden={isClone || undefined}>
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
    <div className="work-showcase-row group/row relative overflow-hidden">
      <div
        style={style}
        className={`work-showcase-track flex w-max items-center ${reverse ? "is-reverse" : ""}`}
      >
        <MarqueeGroup items={items} />
        <MarqueeGroup items={items} isClone />
      </div>
    </div>
  );
}

export function WorkShowcase() {
  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative overflow-hidden bg-background py-14 sm:py-20"
    >
      {/* Subtle backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-sage/10 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-sage-soft/50 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-4 sm:px-6">
        {/* Compact two-column header */}
        <div className="mb-8 grid items-end gap-6 sm:mb-10 md:grid-cols-[1.4fr_1fr] md:gap-10">
          {/* Left: eyebrow + headline + CTAs */}
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-sage-soft/70 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sage ring-1 ring-sage/20">
              <Sparkles className="h-3 w-3" />
              Our Work · Tampa, FL
            </p>

            <h2
              id="our-work-heading"
              className="mt-3 font-display text-[32px] sm:text-[42px] md:text-[50px] font-semibold leading-[1.04] tracking-tight text-foreground"
            >
              Party details that feel{" "}
              <span className="relative inline-block text-sage">
                polished
                <svg
                  aria-hidden
                  viewBox="0 0 200 12"
                  className="absolute -bottom-1 left-0 h-2 w-full text-sage/50"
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

            <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-foreground/65 sm:text-[15.5px]">
              Custom balloon installs, arches, garlands, and statement pieces —
              built to make the room feel elevated, playful, and ready to celebrate.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[12.5px] font-semibold text-background transition-all hover:bg-sage hover:text-sage-foreground hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Instagram className="h-3.5 w-3.5" />
                Follow @partyplanet
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
              </a>
              <a
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-[12.5px] font-semibold text-foreground ring-1 ring-foreground/15 transition-all hover:bg-sage-soft hover:ring-sage/30 hover:-translate-y-0.5"
              >
                Book a custom install
              </a>
            </div>
          </div>

          {/* Right: stats card */}
          <div className="rounded-2xl bg-card/80 p-4 ring-1 ring-foreground/10 backdrop-blur-sm sm:p-5">
            <div className="grid grid-cols-3 divide-x divide-foreground/10">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center px-2 text-center">
                  <span className="font-display text-[22px] sm:text-[26px] font-semibold leading-none text-foreground">
                    {stat.value}
                  </span>
                  <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-center gap-x-3 gap-y-1 flex-wrap text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/50">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                Tampa Bay
              </span>
              <span aria-hidden>·</span>
              <span>Custom installs</span>
              <span aria-hidden>·</span>
              <span>Delivery</span>
            </div>
          </div>
        </div>

        {/* Two tighter contra-flowing marquee rows */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <WorkMarquee items={rowOne} duration="68s" />
          <WorkMarquee items={rowTwo} reverse duration="76s" />
        </div>
      </div>
    </section>
  );
}

export default WorkShowcase;
