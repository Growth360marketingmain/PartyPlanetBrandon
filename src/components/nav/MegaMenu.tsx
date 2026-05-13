import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import { CATALOG, categoryHref, pinnedChildren, type Category } from "@/config/catalog";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";

/**
 * Desktop hover-intent mega menu driven by /config/catalog.ts.
 * Shows curated (pinned) children only — un-pinned items live behind
 * the "View all" link inside each panel. Stops at level 2: 3rd-level
 * leaves live in the sidebar, never the mega menu.
 */

const OPEN_DELAY = 90;
const CLOSE_DELAY = 180;
const MAX_PINNED = 8;

// Rotating accent palette for subcategory icon tiles. Pure Tailwind palette
// classes so they work without touching the design-token system.
const ACCENTS = [
  { bg: "bg-rose-50",    text: "text-rose-500",    hover: "group-hover:text-rose-600",    shadow: "shadow-[0_8px_20px_-6px_rgba(244,63,94,0.18)] group-hover:shadow-[0_14px_28px_-8px_rgba(244,63,94,0.32)]" },
  { bg: "bg-amber-50",   text: "text-amber-500",   hover: "group-hover:text-amber-600",   shadow: "shadow-[0_8px_20px_-6px_rgba(245,158,11,0.18)] group-hover:shadow-[0_14px_28px_-8px_rgba(245,158,11,0.32)]" },
  { bg: "bg-sky-50",     text: "text-sky-500",     hover: "group-hover:text-sky-600",     shadow: "shadow-[0_8px_20px_-6px_rgba(14,165,233,0.18)] group-hover:shadow-[0_14px_28px_-8px_rgba(14,165,233,0.32)]" },
  { bg: "bg-emerald-50", text: "text-emerald-500", hover: "group-hover:text-emerald-600", shadow: "shadow-[0_8px_20px_-6px_rgba(16,185,129,0.18)] group-hover:shadow-[0_14px_28px_-8px_rgba(16,185,129,0.32)]" },
  { bg: "bg-violet-50",  text: "text-violet-500",  hover: "group-hover:text-violet-600",  shadow: "shadow-[0_8px_20px_-6px_rgba(139,92,246,0.18)] group-hover:shadow-[0_14px_28px_-8px_rgba(139,92,246,0.32)]" },
  { bg: "bg-orange-50",  text: "text-orange-500",  hover: "group-hover:text-orange-600",  shadow: "shadow-[0_8px_20px_-6px_rgba(249,115,22,0.18)] group-hover:shadow-[0_14px_28px_-8px_rgba(249,115,22,0.32)]" },
];

export const MegaMenu = () => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const scheduleOpen = (slug: string) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpenSlug(slug), OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSlug(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = openSlug ? CATALOG.find((c) => c.slug === openSlug) : undefined;

  return (
    <div className="relative" onMouseLeave={scheduleClose}>
      <nav aria-label="Categories" className="flex items-center gap-1">
        {CATALOG.map((cat) => {
          const isOpen = openSlug === cat.slug;
          return (
            <div key={cat.slug} onMouseEnter={() => scheduleOpen(cat.slug)}>
              <Link
                to={categoryHref(cat.slug)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-semibold tracking-tight transition-colors ${
                  isOpen
                    ? "text-foreground bg-sage-soft"
                    : "text-foreground/80 hover:text-foreground hover:bg-sage-soft/60"
                }`}
                onFocus={() => scheduleOpen(cat.slug)}
              >
                {cat.name}
                {!!cat.children?.length && (
                  <ChevronDown
                    className={`h-3.5 w-3.5 opacity-60 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Panel */}
      {active?.children?.length ? (
        <div
          onMouseEnter={clearTimers}
          onMouseLeave={scheduleClose}
          className="absolute left-1/2 top-full z-40 mt-3 w-[min(1100px,92vw)] -translate-x-1/2 origin-top overflow-hidden rounded-[28px] border border-header-border/70 bg-card shadow-[0_32px_64px_-16px_rgba(15,23,42,0.18)] animate-in fade-in slide-in-from-top-2 duration-200"
          role="region"
          aria-label={`${active.name} categories`}
        >
          <MegaPanel category={active} />
        </div>
      ) : null}
    </div>
  );
};

const MegaPanel = ({ category }: { category: Category }) => {
  const allChildren = category.children ?? [];
  const pinned = pinnedChildren(category);
  const surface = (pinned.length ? pinned : allChildren).slice(0, MAX_PINNED);
  const hiddenCount = Math.max(0, allChildren.length - surface.length);


  return (
    <div className="flex flex-col">
      <div className="flex flex-col md:flex-row">
        <PromoTile category={category} />

        <div className="flex-1 p-8 md:p-10">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/40">
                Shop {category.name}
              </p>
              <h2 className="font-display text-[28px] font-semibold leading-tight text-foreground">
                Pick your{" "}
                <span className="relative inline-block text-sage">
                  vibe
                  <span aria-hidden className="absolute -bottom-1 left-0 -z-10 h-2 w-full rounded-full bg-sage-soft" />
                </span>
              </h2>
            </div>
            {hiddenCount > 0 && (
              <Link
                to={categoryHref(category.slug)}
                className="group inline-flex items-center gap-1.5 rounded-full border border-header-border/70 bg-card px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/70 transition-all hover:-translate-y-0.5 hover:border-sage/40 hover:text-sage hover:shadow-sm"
              >
                See all {allChildren.length}
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {surface.map((child, i) => {
              const accent = ACCENTS[i % ACCENTS.length];
              const Icon = subcategoryIcon(category.slug, child.slug) ?? Sparkles;
              return (
                <Link
                  key={child.slug}
                  to={categoryHref(category.slug, child.slug)}
                  className="group flex items-center gap-4 opacity-0 animate-[megaIn_0.4s_ease-out_forwards]"
                  style={{ animationDelay: `${60 + i * 40}ms` }}
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] ${accent.bg} ${accent.text} ${accent.shadow} transition-all duration-300 group-hover:-translate-y-0.5`}
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-[15px] font-semibold text-foreground transition-colors ${accent.hover}`}>
                      {child.name}
                    </span>
                    {child.hint && (
                      <span className="text-[12px] font-medium text-foreground/45">
                        {child.hint}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-header-border/60 bg-sage-soft/30 px-8 py-4 sm:flex-row md:px-10">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <p className="text-[12px] font-medium text-foreground/65">
            Same-day balloon delivery across{" "}
            <span className="font-bold text-foreground">Tampa Bay</span>
          </p>
        </div>
        <Link
          to={categoryHref(category.slug)}
          className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-background transition-all hover:-translate-y-0.5 hover:bg-sage hover:shadow-lg"
        >
          Shop all {category.name}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
};

const PromoTile = ({ category }: { category: Category }) => (
  <div className="w-full shrink-0 p-6 md:w-[300px] md:p-7">
    <Link
      to={categoryHref(category.slug)}
      className="group relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br from-sage via-sage to-[hsl(150,32%,32%)] p-7 shadow-[0_20px_40px_-12px_rgba(20,83,45,0.35)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_28px_56px_-12px_rgba(20,83,45,0.45)]"
    >
      <span aria-hidden className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15 blur-3xl transition-transform duration-700 group-hover:scale-125" />
      <span aria-hidden className="absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-amber-300/20 blur-2xl" />

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-md">
          <Sparkles className="h-3 w-3" />
          Featured
        </span>
      </div>

      <div className="relative space-y-5">
        <h3 className="font-display text-[26px] font-semibold leading-[1.1] text-white">
          Browse all {category.name}
        </h3>
        {category.hint && (
          <p className="text-[13px] leading-relaxed text-white/75">
            {category.hint}
          </p>
        )}
        <span className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.15em] text-sage shadow-[0_6px_0_0_rgba(0,0,0,0.08)] transition-all group-hover:translate-y-0.5 group-hover:shadow-[0_3px_0_0_rgba(0,0,0,0.08)]">
          Shop now
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  </div>
);

export default MegaMenu;
