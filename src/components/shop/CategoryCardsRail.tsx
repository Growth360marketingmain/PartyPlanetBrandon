import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { FEATURED_CATEGORIES, categoryHref } from "@/config/catalog";

/**
 * 6-tile editorial hero rail of featured top-level categories.
 * Driven by the catalog config (`featured: true` flag).
 */

const ACCENTS: Record<
  string,
  { from: string; to: string; chip: string; text: string; ring: string }
> = {
  balloons: {
    from: "from-[#fde7f0]",
    to: "to-[#fbcfe8]/70",
    chip: "bg-[#f9a8d4]/60",
    text: "text-[#831843]",
    ring: "ring-[#f9a8d4]/50",
  },
  birthdays: {
    from: "from-[#fff5d6]",
    to: "to-[#ffe0a3]/70",
    chip: "bg-[#fcd34d]/60",
    text: "text-[#7c4a03]",
    ring: "ring-[#fcd34d]/50",
  },
  costumes: {
    from: "from-[#ede9fe]",
    to: "to-[#c4b5fd]/60",
    chip: "bg-[#a78bfa]/50",
    text: "text-[#3b1f8e]",
    ring: "ring-[#a78bfa]/40",
  },
  seasonal: {
    from: "from-[#fee2d5]",
    to: "to-[#fcb088]/65",
    chip: "bg-[#fb923c]/50",
    text: "text-[#7c2d12]",
    ring: "ring-[#fb923c]/40",
  },
  "party-supplies": {
    from: "from-[#dbeafe]",
    to: "to-[#a5c8f1]/70",
    chip: "bg-[#60a5fa]/50",
    text: "text-[#1e3a8a]",
    ring: "ring-[#60a5fa]/40",
  },
  "themes-occasions": {
    from: "from-[#dcfce7]",
    to: "to-[#a7f3d0]/70",
    chip: "bg-[#6ee7b7]/55",
    text: "text-[#064e3b]",
    ring: "ring-[#6ee7b7]/40",
  },
};

export const CategoryCardsRail = ({
  activeSlug,
}: {
  activeSlug?: string;
}) => {
  return (
    <div className="-mx-3 sm:-mx-4 md:-mx-6">
      <div className="rail-scroll grid auto-cols-[minmax(220px,1fr)] grid-flow-col gap-3 overflow-x-auto px-3 sm:px-4 md:px-6 pb-2 lg:grid-cols-6 lg:grid-flow-row lg:auto-cols-auto">
        {FEATURED_CATEGORIES.map((cat) => {
          const accent = ACCENTS[cat.slug] ?? ACCENTS.balloons;
          const active = activeSlug === cat.slug;
          return (
            <Link
              key={cat.slug}
              to={categoryHref(cat.slug)}
              className={`group relative flex aspect-[5/6] flex-col justify-between overflow-hidden rounded-[18px] bg-gradient-to-br ${accent.from} ${accent.to} p-4 ring-1 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-card ${
                active ? `ring-2 ring-foreground/40 shadow-card` : `${accent.ring} shadow-soft`
              }`}
            >
              {/* soft radial halo */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/35 blur-3xl"
              />
              {/* grain wash */}
              <span aria-hidden className="absolute inset-0 premium-grain opacity-40" />

              {/* Top: emoji chip */}
              <div className="relative flex items-start justify-between">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full text-[24px] backdrop-blur-sm transition-transform duration-500 group-hover:scale-110 ${accent.chip}`}
                >
                  {cat.emoji}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/70 backdrop-blur-sm opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-0 translate-x-1 ${accent.text}`}
                  aria-hidden
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
                </span>
              </div>

              {/* Bottom: copy */}
              <div className="relative">
                <h3
                  className={`font-display text-[22px] leading-[1.05] font-medium ${accent.text}`}
                >
                  {cat.name}
                </h3>
                {cat.hint && (
                  <p
                    className={`mt-1.5 text-[12px] leading-snug ${accent.text} opacity-75`}
                  >
                    {cat.hint}
                  </p>
                )}
                <span
                  className={`mt-3 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.16em] ${accent.text}`}
                >
                  Shop
                  <span
                    aria-hidden
                    className="inline-block h-px w-5 origin-left scale-x-100 bg-current transition-transform duration-500 group-hover:scale-x-[2]"
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;
