import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { CATALOG, categoryHref, pinnedChildren, type Category } from "@/config/catalog";

/**
 * Desktop hover-intent mega menu driven by /config/catalog.ts.
 * Shows curated (pinned) children only — un-pinned items live behind
 * the "View all" link inside each panel. Stops at level 2: 3rd-level
 * leaves live in the sidebar, never the mega menu.
 */

const OPEN_DELAY = 90;
const CLOSE_DELAY = 180;
const MAX_PINNED = 10;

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
          className="absolute left-1/2 top-full z-40 mt-2 w-[min(1100px,90vw)] -translate-x-1/2 rounded-[18px] border border-header-border/80 bg-card p-6 shadow-card"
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
  // If no children are explicitly pinned, fall back to the first MAX_PINNED.
  const surface = (pinned.length ? pinned : allChildren).slice(0, MAX_PINNED);
  const hiddenCount = Math.max(0, allChildren.length - surface.length);

  // Distribute surfaced children across 3 columns; reserve the 4th for the promo tile.
  const cols = 3;
  const buckets: Category[][] = Array.from({ length: cols }, () => []);
  surface.forEach((child, i) => buckets[i % cols].push(child));

  return (
    <div className="grid gap-6 md:grid-cols-4">
      {buckets.map((bucket, i) => (
        <ul key={i} className="space-y-2.5">
          {bucket.map((child) => (
            <li key={child.slug}>
              <Link
                to={categoryHref(category.slug, child.slug)}
                className="group block rounded-md px-1 py-1 text-[14px] font-medium text-foreground/85 transition-colors hover:text-sage"
              >
                {child.name}
              </Link>
            </li>
          ))}
          {/* "View all" link in the last populated column */}
          {i === cols - 1 && hiddenCount > 0 && (
            <li className="pt-2">
              <Link
                to={categoryHref(category.slug)}
                className="inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.14em] text-sage hover:underline"
              >
                View all {allChildren.length}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </li>
          )}
        </ul>
      ))}

      <PromoTile category={category} />
    </div>
  );
};

const PromoTile = ({ category }: { category: Category }) => (
  <Link
    to={categoryHref(category.slug)}
    className="group relative flex flex-col justify-between overflow-hidden rounded-[14px] bg-gradient-to-br from-sage-soft to-[hsl(45,42%,94%)] p-5 ring-1 ring-header-border/60 transition-all hover:-translate-y-0.5 hover:shadow-soft"
  >
    <span aria-hidden className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/40 blur-3xl" />
    <div className="relative">
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
        Featured
      </span>
      <h4 className="mt-2 font-display text-[22px] font-medium leading-tight text-foreground">
        Browse all {category.name}
      </h4>
      {category.hint && (
        <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/60">
          {category.hint}
        </p>
      )}
    </div>
    <span className="relative mt-6 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground">
      Shop now
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </span>
  </Link>
);

export default MegaMenu;
