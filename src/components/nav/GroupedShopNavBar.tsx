import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronDown, ClipboardList } from "lucide-react";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Top nav driven LIVE from the `woo_categories` table.
 * Each top-level Woo category becomes its own nav item with a mega-menu
 * dropdown that lists its child categories. Plus a bright "Sale" pill.
 */

const OPEN_DELAY = 50;
const CLOSE_DELAY = 160;
const PANEL_MAX_WIDTH = 1040;
const VIEWPORT_PAD = 16;
const CHILD_COLUMNS = 3;
const MAX_CHILDREN = 18;
const MAX_TOP_HUBS = 8;

// Hide internal/empty Woo categories from the public nav.
const HIDDEN_SLUGS = new Set([
  "uncategorized",
  "latex-balloons-builder",
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "balloon-weights-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
]);

const categoryHref = (...slugs: string[]) => `/shop/${slugs.join("/")}`;

export const GroupedShopNavBar = () => {
  const { tree, loading, error } = useLiveWooCategories();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [anchorLeft, setAnchorLeft] = useState(0);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const hubs = tree
    .filter((h) => !HIDDEN_SLUGS.has(h.slug.toLowerCase()))
    .filter((h) => h.descendant_product_count > 0 || h.children.length > 0)
    .slice(0, MAX_TOP_HUBS);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const positionFor = (slug: string) => {
    const el = triggerRefs.current.get(slug);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const panelW = Math.min(PANEL_MAX_WIDTH, vw - VIEWPORT_PAD * 2);
    let left = rect.left;
    if (left + panelW > vw - VIEWPORT_PAD) left = vw - VIEWPORT_PAD - panelW;
    if (left < VIEWPORT_PAD) left = VIEWPORT_PAD;
    setAnchorLeft(left);
  };

  const scheduleOpen = (slug: string) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      positionFor(slug);
      setOpenSlug(slug);
    }, OPEN_DELAY);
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
  useEffect(() => {
    if (!openSlug) return;
    const onResize = () => positionFor(openSlug);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSlug]);

  const openHub = hubs.find((h) => h.slug === openSlug) ?? null;

  return (
    <nav
      aria-label="Shop"
      className="flex w-full items-stretch justify-between h-full"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex items-stretch gap-0.5">
        {loading && hubs.length === 0 && (
          <li className="flex items-center px-5 text-[13px] text-background/70">
            Loading…
          </li>
        )}
        {!loading && hubs.length === 0 && (
          <li className="flex items-center px-5 text-[13px] text-background/70">
            {error ?? "Catalog coming soon"}
          </li>
        )}
        {hubs.map((hub) => {
          const isOpen = openSlug === hub.slug;
          const hasChildren = hub.children.length > 0;
          return (
            <li key={hub.slug} className="flex">
              <button
                ref={(el) => {
                  if (el) triggerRefs.current.set(hub.slug, el);
                  else triggerRefs.current.delete(hub.slug);
                }}
                type="button"
                onMouseEnter={() => scheduleOpen(hub.slug)}
                onFocus={() => scheduleOpen(hub.slug)}
                onClick={() => {
                  if (isOpen) setOpenSlug(null);
                  else {
                    positionFor(hub.slug);
                    setOpenSlug(hub.slug);
                  }
                }}
                aria-expanded={isOpen}
                aria-haspopup={hasChildren ? "true" : undefined}
                className={`group/trigger relative inline-flex h-12 items-center gap-1.5 px-4 text-[11.5px] font-bold uppercase tracking-[0.14em] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60 ${
                  isOpen ? "text-background" : "text-background/85 hover:text-background"
                }`}
              >
                <span>{hub.name.replace(/&amp;/g, "&")}</span>
                {hasChildren && (
                  <ChevronDown
                    className={`h-3 w-3 transition-transform duration-300 ${isOpen ? "rotate-180 opacity-100" : "opacity-70 group-hover/trigger:opacity-100"}`}
                    aria-hidden
                  />
                )}
                {/* Animated underline — draws left-to-right on hover/open */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute inset-x-3 bottom-1.5 h-[2px] origin-left rounded-full bg-background/95 transition-transform duration-300 ease-out ${
                    isOpen ? "scale-x-100" : "scale-x-0 group-hover/trigger:scale-x-100"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>

      {/* Right side — Studio links (visually separated from category nav) */}
      <div className="flex items-center gap-2 pl-3 pr-1">
        <span
          aria-hidden
          className="mr-1 h-7 w-px bg-gradient-to-b from-transparent via-background/35 to-transparent"
        />
        <Link
          to="/balloon-book"
          className="group relative inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-background/35 bg-background/[0.08] pl-3 pr-4 text-[11.5px] font-bold uppercase tracking-[0.16em] text-background backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-background hover:bg-background hover:text-foreground hover:shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/70"
        >
          <span className="grid h-5 w-5 place-items-center rounded-full bg-background/20 text-background transition-colors group-hover:bg-party-green group-hover:text-background">
            <BookOpen className="h-3 w-3" aria-hidden strokeWidth={2.5} />
          </span>
          Balloon Book
        </Link>
        <Link
          to="/balloon-menu"
          className="group relative inline-flex h-9 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full pl-3 pr-4 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-foreground shadow-[0_8px_22px_-10px_rgba(0,0,0,0.5)] ring-1 ring-background/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.55)] hover:ring-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/80"
          style={{
            backgroundImage:
              "linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--background)) 55%, hsl(var(--sage-soft)) 100%)",
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-10 w-10 -skew-x-12 bg-background/70 opacity-0 transition-all duration-500 group-hover:left-[120%] group-hover:opacity-60"
          />
          <span className="grid h-5 w-5 place-items-center rounded-full bg-party-green text-background">
            <ClipboardList className="h-3 w-3" aria-hidden strokeWidth={2.75} />
          </span>
          Balloon Menu
        </Link>
      </div>

      <HubPanel
        hub={openHub}
        isOpen={!!openHub}
        anchorLeft={anchorLeft}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpenSlug(null)}
      />
    </nav>
  );
};

function HubPanel({
  hub,
  isOpen,
  anchorLeft,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: {
  hub: LiveWooNode | null;
  isOpen: boolean;
  anchorLeft: number;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  const [topPx, setTopPx] = useState(0);
  useLayoutEffect(() => {
    const header = document.querySelector("header");
    const rect = header?.getBoundingClientRect();
    if (rect) setTopPx(rect.bottom + 6);
  }, [isOpen, anchorLeft, hub?.slug]);

  const childrenAll = hub ? hub.children.slice(0, MAX_CHILDREN) : [];
  const hidden = hub ? Math.max(0, hub.children.length - childrenAll.length) : 0;
  const cleanName = (s: string) => s.replace(/&amp;/g, "&");
  // Distribute children across balanced columns for the mega-panel grid.
  const columns: Array<typeof childrenAll> = Array.from(
    { length: CHILD_COLUMNS },
    () => [] as typeof childrenAll,
  );
  childrenAll.forEach((c, i) => columns[i % CHILD_COLUMNS].push(c));
  const COL_LABELS = ["Browse", "More", "Also in"];

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-hidden={!isOpen}
      aria-label={hub ? cleanName(hub.name) : undefined}
      style={{
        top: topPx,
        left: anchorLeft,
        width: `min(${PANEL_MAX_WIDTH}px, calc(100vw - ${VIEWPORT_PAD * 2}px))`,
        transitionProperty: "opacity, transform",
        transitionDuration: "260ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? "translateY(0) scale(1)" : "translateY(-6px) scale(0.985)",
        pointerEvents: isOpen ? "auto" : "none",
        willChange: "opacity, transform",
      }}
      className="fixed z-40 overflow-hidden rounded-2xl border border-header-border/70 bg-card text-foreground shadow-[0_40px_80px_-30px_rgba(15,25,45,0.32),0_4px_14px_-6px_rgba(15,25,45,0.10)] backdrop-blur-sm"
    >
      <span aria-hidden className="block h-[2px] w-full bg-party-green/80" />
      {hub && (
        <div className="grid grid-cols-12 gap-0">
          {/* Left — category columns */}
          <div className="col-span-12 p-8 md:col-span-8 md:p-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-party-green">
                  Shop
                </p>
                <h4 className="mt-1.5 font-display text-[22px] font-semibold leading-tight tracking-tight text-foreground">
                  {cleanName(hub.name)}
                </h4>
              </div>
              <Link
                to={categoryHref(hub.slug)}
                onClick={onClose}
                className="group/all inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-foreground transition-colors hover:text-party-green hover:border-party-green"
              >
                View all
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover/all:translate-x-0.5" />
              </Link>
            </div>
            {childrenAll.length > 0 ? (
              <div
                className="grid gap-x-10"
                style={{ gridTemplateColumns: `repeat(${CHILD_COLUMNS}, minmax(0, 1fr))` }}
              >
                {columns.map((col, ci) => (
                  <div key={ci} className="min-w-0">
                    <div className="mb-3 border-b border-header-border/70 pb-2">
                      <span className="text-[9.5px] font-black uppercase tracking-[0.22em] text-foreground/55">
                        {COL_LABELS[ci] ?? "More"}
                      </span>
                    </div>
                    <ul className="space-y-0.5">
                      {col.map((child) => (
                        <li key={child.slug} className="group/link">
                          <Link
                            to={categoryHref(hub.slug, child.slug)}
                            onClick={onClose}
                            className="flex items-baseline justify-between gap-3 rounded-md py-1.5 pr-1 text-[13px] text-foreground/75 transition-all duration-150 hover:text-foreground group-hover/link:translate-x-0.5"
                          >
                            <span className="truncate">{cleanName(child.name)}</span>
                            {child.descendant_product_count > 0 && (
                              <span className="shrink-0 text-[10.5px] font-medium tabular-nums text-foreground/35 group-hover/link:text-party-green">
                                {child.descendant_product_count}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[13px] text-foreground/55">
                Browse all products in this category.
              </div>
            )}
            {hidden > 0 && (
              <div className="mt-5">
                <Link
                  to={categoryHref(hub.slug)}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.18em] text-party-green hover:underline"
                >
                  +{hidden} more in {cleanName(hub.name)}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          {/* Right — featured promo / shop-all card */}
          <aside className="col-span-12 flex flex-col justify-between gap-8 border-t border-header-border/60 bg-sage-soft/40 p-8 md:col-span-4 md:border-l md:border-t-0 md:p-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-party-green">
                Featured
              </p>
              <h5 className="mt-2 font-display text-[18px] font-semibold leading-snug tracking-tight text-foreground">
                Everything you need for {cleanName(hub.name).toLowerCase()}
              </h5>
              <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/65">
                Hand-picked party essentials, ready to ship the same day across Tampa Bay.
              </p>
            </div>
            <Link
              to={categoryHref(hub.slug)}
              onClick={onClose}
              className="group/cta inline-flex items-center justify-between gap-2 rounded-full bg-foreground px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-background transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(15,25,45,0.55)]"
            >
              Shop {cleanName(hub.name)}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default GroupedShopNavBar;