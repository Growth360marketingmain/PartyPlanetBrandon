import { ArrowUpRight, Instagram } from "lucide-react";

import arch from "@/assets/work/balloon-arch-pastel.jpg";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg";
import sage from "@/assets/work/balloon-wall-sage.jpg";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg";
import babyShower from "@/assets/work/balloon-baby-shower.jpg";
import blackGold from "@/assets/work/balloon-black-gold.jpg";

/**
 * Simple "Our Work" — clean editorial header + a tight 6-image gallery grid.
 * No marquees, confetti, parallax, or stats card.
 */

type WorkItem = {
  src: string;
  title: string;
  category: string;
};

const items: WorkItem[] = [
  { src: arch,       title: "Pink & Gold Arch",  category: "Wedding" },
  { src: rainbow,    title: "Rainbow Garland",   category: "Kids Party" },
  { src: blackGold,  title: "Milestone 30",      category: "Birthday" },
  { src: sage,       title: "Sage & Terracotta", category: "Organic" },
  { src: babyShower, title: "Pastel Shower",     category: "Baby Shower" },
  { src: bouquet,    title: "Helium Bouquet",    category: "Delivery" },
];

export function WorkShowcase() {
  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative bg-background"
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 py-20 md:py-28">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.25em] text-foreground/55">
              <span className="h-px w-8 bg-foreground/30" />
              Our work
            </p>
            <h2
              id="our-work-heading"
              className="mt-4 font-display font-light leading-[0.95] tracking-tight text-foreground"
              style={{ fontSize: "clamp(40px, 6vw, 72px)" }}
            >
              Real parties.{" "}
              <span className="italic text-sage">Real Tampa.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-foreground/65">
              A small look at the balloon installs, arches, and bouquets we've
              built around Brandon and the bay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-[13px] font-semibold text-background transition-colors hover:bg-sage hover:text-sage-foreground"
            >
              <Instagram className="h-4 w-4" />
              See more on Instagram
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Gallery grid */}
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-5">
          {items.map((item, i) => (
            <li key={i}>
              <figure className="group relative block overflow-hidden rounded-2xl bg-foreground/5 ring-1 ring-foreground/10">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={item.src}
                    alt={`${item.title} — ${item.category}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>

                {/* hover veil */}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-transparent opacity-90 transition-opacity"
                />

                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-background">
                  <p className="font-display text-[17px] font-medium leading-tight drop-shadow-sm">
                    {item.title}
                  </p>
                  <span className="shrink-0 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground">
                    {item.category}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default WorkShowcase;