import { Instagram } from "lucide-react";
import arch from "@/assets/work/balloon-arch-pastel.jpg";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg";
import sage from "@/assets/work/balloon-wall-sage.jpg";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg";
import babyShower from "@/assets/work/balloon-baby-shower.jpg";
import blackGold from "@/assets/work/balloon-black-gold.jpg";
import tropical from "@/assets/work/balloon-tropical.jpg";
import column from "@/assets/work/balloon-column.jpg";

const works = [
  { src: arch, tag: "Pink & Gold Arch", category: "Wedding" },
  { src: bouquet, tag: "Helium Bouquet", category: "Delivery" },
  { src: sage, tag: "Sage & Terracotta", category: "Organic" },
  { src: rainbow, tag: "Rainbow Garland", category: "Kids" },
  { src: babyShower, tag: "Baby Shower", category: "Custom" },
  { src: blackGold, tag: "Milestone 30", category: "Birthday" },
  { src: tropical, tag: "Tropical Arch", category: "Beach" },
  { src: column, tag: "Number Column", category: "Quinceañera" },
];

const Tile = ({
  src,
  tag,
  category,
}: {
  src: string;
  tag: string;
  category: string;
}) => (
  <figure
    className="
      group relative shrink-0 overflow-hidden rounded-2xl
      w-[240px] sm:w-[280px] md:w-[320px] aspect-[4/5]
      ring-1 ring-foreground/10
      shadow-[0_18px_40px_-22px_rgba(0,0,0,0.45)]
    "
  >
    <img
      src={src}
      alt={`${tag} — ${category}`}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
    />
    {/* Gradient veil */}
    <div
      aria-hidden
      className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/15 to-transparent"
    />
    {/* Category chip */}
    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/80 backdrop-blur-sm">
      <span className="h-1.5 w-1.5 rounded-full bg-sage" /> {category}
    </span>
    {/* Caption */}
    <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
      <p className="font-display text-[17px] sm:text-[19px] font-semibold leading-tight text-white drop-shadow-sm">
        {tag}
      </p>
      <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/75">
        Custom by Party Planet
      </p>
    </figcaption>
  </figure>
);

export const WorkShowcase = () => (
  <section
    aria-labelledby="our-work-heading"
    className="
      relative mt-3 sm:mt-4 md:mt-5 overflow-hidden
      rounded-[24px]
      bg-gradient-to-b from-sage-soft/40 via-background to-sage-soft/30
      ring-1 ring-sage/15
      shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_18px_40px_-26px_rgba(45,90,61,0.3)]
    "
  >
    {/* Header */}
    <header className="flex flex-col gap-3 px-5 pt-5 sm:flex-row sm:items-end sm:justify-between sm:px-7 sm:pt-6">
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sage">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" /> Our Work
        </p>
        <h2
          id="our-work-heading"
          className="mt-1 font-display text-[22px] sm:text-[26px] md:text-[30px] font-semibold leading-tight tracking-tight text-foreground"
        >
          Real installs from our Tampa studio
        </h2>
      </div>
      <a
        href="https://www.instagram.com/"
        target="_blank"
        rel="noreferrer"
        className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-foreground px-4 py-2 text-[12px] font-semibold text-background transition-colors hover:bg-sage hover:text-sage-foreground sm:self-auto"
      >
        <Instagram className="h-3.5 w-3.5" />
        Follow @partyplanet
      </a>
    </header>

    {/* Marquee */}
    <div className="group relative mt-5 pb-6">
      {/* Edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-20 bg-gradient-to-r from-sage-soft/60 via-background/70 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20 bg-gradient-to-l from-sage-soft/60 via-background/70 to-transparent" />

      <div
        className="
          flex w-max items-stretch gap-4 sm:gap-5 px-5 sm:px-7
          animate-marquee-slow group-hover:[animation-play-state:paused]
          motion-reduce:animate-none
        "
        aria-label="Showcase of our balloon work"
      >
        {works.map((w, i) => (
          <Tile key={`a-${i}`} {...w} />
        ))}
        {works.map((w, i) => (
          <Tile key={`b-${i}`} {...w} />
        ))}
      </div>
    </div>
  </section>
);

export default WorkShowcase;
