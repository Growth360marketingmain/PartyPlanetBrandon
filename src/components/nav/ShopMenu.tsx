import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { CATALOG, categoryHref, pinnedChildren } from "@/config/catalog";

/**
 * Single "Shop ▾" trigger that opens one wide mega panel listing every
 * top-level category as a column. Replaces the old per-category strip.
 */
const OPEN_DELAY = 80;
const CLOSE_DELAY = 180;
const MAX_PINNED_PER_COL = 6;

export const ShopMenu = () => {
  const [open, setOpen] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const scheduleOpen = () => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpen(true), OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="relative"
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={scheduleOpen}
        aria-expanded={open}
        aria-haspopup="true"
        className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-semibold tracking-tight transition-colors ${
          open
            ? "border-foreground/30 bg-sage-soft/60 text-foreground"
            : "border-header-border bg-transparent text-foreground hover:border-foreground/30 hover:bg-sage-soft/40"
        }`}
      >
        Shop
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          onMouseEnter={clearTimers}
          onMouseLeave={scheduleClose}
          role="region"
          aria-label="Shop categories"
          className="absolute left-0 top-full z-40 mt-2 w-[min(1100px,92vw)] rounded-[18px] border border-header-border/80 bg-card p-6 shadow-card animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="grid gap-x-6 gap-y-7 md:grid-cols-4">
            {CATALOG.map((cat) => {
              const pinned = pinnedChildren(cat);
              const surface = (pinned.length ? pinned : cat.children ?? []).slice(
                0,
                MAX_PINNED_PER_COL,
              );
              const total = cat.children?.length ?? 0;
              const hidden = Math.max(0, total - surface.length);

              return (
                <div key={cat.slug} className="min-w-0">
                  <Link
                    to={categoryHref(cat.slug)}
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-2 pb-2.5"
                  >
                    {cat.emoji && (
                      <span aria-hidden className="text-[16px]">
                        {cat.emoji}
                      </span>
                    )}
                    <span className="text-[13.5px] font-bold uppercase tracking-[0.12em] text-foreground group-hover:text-sage">
                      {cat.name}
                    </span>
                  </Link>

                  {surface.length > 0 ? (
                    <ul className="space-y-1.5 border-t border-header-border/60 pt-2.5">
                      {surface.map((child) => (
                        <li key={child.slug}>
                          <Link
                            to={categoryHref(cat.slug, child.slug)}
                            onClick={() => setOpen(false)}
                            className="block text-[13px] text-foreground/75 transition-colors hover:text-foreground hover:translate-x-0.5"
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}
                      {hidden > 0 && (
                        <li>
                          <Link
                            to={categoryHref(cat.slug)}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-sage hover:underline"
                          >
                            View all {total}
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </li>
                      )}
                    </ul>
                  ) : (
                    <Link
                      to={categoryHref(cat.slug)}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 border-t border-header-border/60 pt-2.5 text-[12px] font-semibold text-sage hover:underline"
                    >
                      Browse {cat.name}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer strip */}
          <div className="mt-7 flex items-center justify-between border-t border-header-border/60 pt-4">
            <p className="text-[12px] text-foreground/55">
              Tap any category for the full collection.
            </p>
            <Link
              to="/shop"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground hover:text-sage"
            >
              Shop all products
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopMenu;
