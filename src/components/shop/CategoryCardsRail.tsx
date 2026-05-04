import { Link } from "react-router-dom";
import {
  ArrowRight,
  PartyPopper,
  Cake,
  VenetianMask,
  Snowflake,
  Gift,
  GlassWater,
  type LucideIcon,
} from "lucide-react";
import { FEATURED_CATEGORIES, categoryHref } from "@/config/catalog";

/**
 * 6-tile editorial hero rail of featured top-level categories.
 * Driven by the catalog config (`featured: true` flag).
 */

const TILE_BG: Record<string, string> = {
  balloons: "hsl(var(--logo-pink) / 0.14)",
  birthdays: "hsl(var(--logo-yellow) / 0.16)",
  costumes: "hsl(var(--logo-purple) / 0.14)",
  seasonal: "hsl(var(--logo-red) / 0.12)",
  "party-supplies": "hsl(var(--logo-blue) / 0.14)",
  "themes-occasions": "hsl(var(--logo-green) / 0.14)",
};

const TILE_ICON: Record<string, LucideIcon> = {
  balloons: PartyPopper,
  birthdays: Cake,
  costumes: VenetianMask,
  seasonal: Snowflake,
  "party-supplies": Gift,
  "themes-occasions": GlassWater,
};

const TILE_ICON_COLOR: Record<string, string> = {
  balloons: "hsl(var(--logo-pink))",
  birthdays: "hsl(var(--logo-yellow))",
  costumes: "hsl(var(--logo-purple))",
  seasonal: "hsl(var(--logo-red))",
  "party-supplies": "hsl(var(--logo-blue))",
  "themes-occasions": "hsl(var(--logo-green))",
};

export const CategoryCardsRail = ({
  activeSlug,
}: {
  activeSlug?: string;
}) => {
  return (
    <div className="-mx-3 sm:-mx-4 md:-mx-6">
      <div className="rail-scroll grid auto-cols-[minmax(170px,1fr)] grid-flow-col gap-4 overflow-x-auto px-3 sm:px-4 md:px-6 pb-2 lg:grid-cols-6 lg:grid-flow-row lg:auto-cols-auto">
        {FEATURED_CATEGORIES.map((cat) => {
          const bg = TILE_BG[cat.slug] ?? "hsl(var(--logo-yellow) / 0.14)";
          const Icon = TILE_ICON[cat.slug] ?? PartyPopper;
          const iconColor = TILE_ICON_COLOR[cat.slug] ?? "hsl(var(--foreground))";
          const active = activeSlug === cat.slug;
          return (
            <Link
              key={cat.slug}
              to={categoryHref(cat.slug)}
              className={`group relative flex h-full min-h-[200px] flex-col items-center justify-between gap-3 overflow-hidden rounded-2xl border bg-card px-4 pt-6 pb-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_20px_40px_-24px_rgba(15,23,42,0.28)] ${
                active ? "border-foreground/30 shadow-[0_8px_20px_-12px_rgba(15,23,42,0.25)]" : "border-foreground/10"
              }`}
            >
              {/* soft top color wash */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-24"
                style={{
                  background: `linear-gradient(180deg, ${bg}, transparent)`,
                }}
              />
              <span
                className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full ring-1 ring-foreground/5 transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: bg }}
              >
                <Icon
                  className="h-7 w-7"
                  strokeWidth={1.75}
                  style={{ color: iconColor }}
                  aria-hidden
                />
              </span>
              <h3 className="relative line-clamp-2 min-h-[2.4em] font-display text-[14px] font-semibold leading-tight tracking-tight text-foreground">
                {cat.name}
              </h3>
              <span className="relative inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55 transition-colors group-hover:text-sage">
                Shop
                <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCardsRail;
