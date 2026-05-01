import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, LayoutGrid } from "lucide-react";
import { CATALOG, categoryHref, pinnedChildren } from "@/config/catalog";

/**
 * "Browse Now" trigger that opens a 3-pane mega menu:
 *  - Left rail: every top-level category (hover to switch)
 *  - Middle: columns of the active category's pinned children + their leaves
 *  - Right: promo card
 */
const OPEN_DELAY = 80;
const CLOSE_DELAY = 180;

export const ShopMenu = () => {
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string>(CATALOG[0]?.slug ?? "");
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

  const activeCat = CATALOG.find((c) => c.slug === activeSlug) ?? CATALOG[0];
  const activePinned = activeCat ? pinnedChildren(activeCat) : [];
  // Use pinned children as columns; fall back to all children if none pinned.
  const columnSource = activePinned.length
    ? activePinned
    : (activeCat?.children ?? []).slice(0, 6);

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
        className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-5 text-[13.5px] font-bold uppercase tracking-[0.08em] text-sage-foreground shadow-sm transition-colors hover:bg-sage/90"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden />
        Browse Now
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
          className="absolute left-0 top-full z-40 mt-2 w-[min(1180px,94vw)] overflow-hidden rounded-[18px] border border-header-border/80 bg-card shadow-card animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="grid grid-cols-[230px_1fr_280px]">
            {/* Left rail */}
            <ul className="border-r border-header-border/60 bg-background/40 py-2">
              {CATALOG.map((cat) => {
                const isActive = cat.slug === activeSlug;
                return (
                  <li key={cat.slug}>
                    <Link
                      to={categoryHref(cat.slug)}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setActiveSlug(cat.slug)}
                      onFocus={() => setActiveSlug(cat.slug)}
                      className={`group flex items-center gap-2.5 border-l-2 px-4 py-2.5 text-[13.5px] font-semibold transition-colors ${
                        isActive
                          ? "border-sage bg-sage-soft/60 text-foreground"
                          : "border-transparent text-foreground/80 hover:bg-sage-soft/30 hover:text-foreground"
                      }`}
                    >
                      {cat.emoji && (
                        <span aria-hidden className="text-[16px]">
                          {cat.emoji}
                        </span>
                      )}
                      <span className="flex-1 truncate">{cat.name}</span>
                      <ChevronRight
                        className={`h-4 w-4 transition-colors ${
                          isActive ? "text-sage" : "text-foreground/30 group-hover:text-foreground/60"
                        }`}
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Middle pane */}
            <div className="min-w-0 p-6">
              {activeCat && (
                <Link
                  to={categoryHref(activeCat.slug)}
                  onClick={() => setOpen(false)}
                  className="mb-4 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-sage hover:underline"
                >
                  Shop all {activeCat.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {columnSource.length > 0 ? (
                <div className="grid gap-x-6 gap-y-6 grid-cols-3">
                  {columnSource.slice(0, 6).map((child) => {
                    const leaves = child.children ?? [];
                    return (
                      <div key={child.slug} className="min-w-0">
                        <Link
                          to={categoryHref(activeCat!.slug, child.slug)}
                          onClick={() => setOpen(false)}
                          className="block pb-2 text-[13px] font-bold text-foreground hover:text-sage"
                        >
                          {child.name}
                        </Link>
                        {leaves.length > 0 ? (
                          <ul className="space-y-1.5">
                            {leaves.slice(0, 8).map((leaf) => (
                              <li key={leaf.slug}>
                                <Link
                                  to={categoryHref(activeCat!.slug, child.slug, leaf.slug)}
                                  onClick={() => setOpen(false)}
                                  className="block text-[12.5px] text-foreground/70 transition-colors hover:text-foreground"
                                >
                                  {leaf.name}
                                </Link>
                              </li>
                            ))}
                            {leaves.length > 8 && (
                              <li>
                                <Link
                                  to={categoryHref(activeCat!.slug, child.slug)}
                                  onClick={() => setOpen(false)}
                                  className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-sage hover:underline"
                                >
                                  View all
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </li>
                            )}
                          </ul>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-foreground/60">
                  Browse {activeCat?.name} →
                </p>
              )}

              {/* Footer */}
              <div className="mt-7 flex items-center justify-between border-t border-header-border/60 pt-4">
                <p className="text-[12px] text-foreground/55">
                  Hover a category on the left to explore.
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

            {/* Right promo */}
            <div className="border-l border-header-border/60 p-4">
              <Link
                to="/shop"
                onClick={() => setOpen(false)}
                className="group relative flex h-full min-h-[280px] flex-col justify-end overflow-hidden rounded-[14px] bg-gradient-to-br from-sage via-sage/80 to-foreground/80 p-5 text-sage-foreground"
              >
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-30 mix-blend-overlay"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.5) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.3) 0, transparent 45%)",
                  }}
                />
                <div className="relative">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] opacity-80">
                    Featured
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold leading-tight">
                    Everything for your next party
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-background/20 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] backdrop-blur transition-colors group-hover:bg-background/30">
                    Shop now
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopMenu;
