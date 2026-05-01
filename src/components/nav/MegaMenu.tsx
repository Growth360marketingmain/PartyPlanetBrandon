import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { CATALOG, categoryHref, type Category } from "@/config/catalog";

/**
 * Desktop hover-intent mega menu driven by /config/catalog.ts.
 * Opens after a short delay (90ms) to prevent accidental switching when
 * tracking diagonally to a panel link. Closes on a longer delay (180ms).
 */

const OPEN_DELAY = 90;
const CLOSE_DELAY = 180;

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

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSlug(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = openSlug ? CATALOG.find((c) => c.slug === openSlug) : undefined;

  return (
    <div
      className="relative"
      onMouseLeave={scheduleClose}
    >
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
  const children = category.children ?? [];
  // Distribute children into 3 columns + reserve 1 for the promo tile.
  const cols = 3;
  const buckets: Category[][] = Array.from({ length: cols }, () => []);
  children.forEach((child, i) => buckets[i % cols].push(child));

  return (
    <div className="grid gap-6 md:grid-cols-4">
      {buckets.map((bucket, i) => (
        <ul key={i} className="space-y-4">
          {bucket.map((child) => (
            <li key={child.slug}>
              <Link
                to={categoryHref(category.slug, child.slug)}
                className="group block text-[14px] font-semibold text-foreground transition-colors hover:text-sage"
              >
                {child.name}
              </Link>
              {child.children?.length ? (
                <ul className="mt-1.5 space-y-1">
                  {child.children.slice(0, 6).map((leaf) => (
                    <li key={leaf.slug}>
                      <Link
                        to={categoryHref(category.slug, child.slug, leaf.slug)}
                        className="block text-[12.5px] text-foreground/60 transition-colors hover:text-foreground"
                      >
                        {leaf.name}
                      </Link>
                    </li>
                  ))}
                  {child.children.length > 6 && (
                    <li>
                      <Link
                        to={categoryHref(category.slug, child.slug)}
                        className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sage hover:underline"
                      >
                        + {child.children.length - 6} more
                      </Link>
                    </li>
                  )}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ))}

      {/* Promo column */}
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
