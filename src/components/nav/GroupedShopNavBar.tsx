import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Tag } from "lucide-react";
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

      {/* Right side — Sale pill */}
      <div className="flex items-center pr-1">
        <Link
          to="/shop/sale"
          className="group relative inline-flex h-9 items-center gap-1.5 rounded-full bg-badge-red px-4 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_-8px_rgba(220,38,38,0.65)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-8px_rgba(220,38,38,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <Tag className="h-3.5 w-3.5" aria-hidden strokeWidth={2.5} />
          Sale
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

  const children = hub ? hub.children.slice(0, MAX_CHILDREN) : [];
  const hidden = hub ? Math.max(0, hub.children.length - children.length) : 0;
  const cleanName = (s: string) => s.replace(/&amp;/g, "&");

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
      className="fixed z-40 overflow-hidden rounded-[18px] border border-header-border/70 bg-card text-foreground shadow-[0_28px_70px_-28px_rgba(15,25,45,0.28),0_2px_10px_-4px_rgba(15,25,45,0.08)]"
    >
      <span aria-hidden className="block h-[2px] w-full bg-party-green/80" />
      {hub && (
        <>
          <div className="flex items-end justify-between px-7 pt-6 pb-3">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-party-green">
                Category
              </p>
              <h4 className="mt-1 font-display text-[20px] font-semibold leading-tight tracking-tight text-foreground">
                {cleanName(hub.name)}
              </h4>
            </div>
            <Link
              to={categoryHref(hub.slug)}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-party-green hover:underline"
            >
              Shop all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {children.length > 0 ? (
            <ul
              className="grid gap-x-6 gap-y-2 px-7 pb-6"
              style={{ gridTemplateColumns: `repeat(${CHILD_COLS}, minmax(0, 1fr))` }}
            >
              {children.map((child) => (
                <li key={child.slug} className="min-w-0">
                  <Link
                    to={categoryHref(hub.slug, child.slug)}
                    onClick={onClose}
                    className="flex items-baseline justify-between gap-3 truncate rounded px-2 py-1.5 text-[13.5px] font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-party-green"
                  >
                    <span className="truncate">{cleanName(child.name)}</span>
                    {child.descendant_product_count > 0 && (
                      <span className="text-[11px] text-foreground/40">
                        {child.descendant_product_count}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              {hidden > 0 && (
                <li>
                  <Link
                    to={categoryHref(hub.slug)}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 px-2 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-party-green hover:underline"
                  >
                    +{hidden} more
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <div className="px-7 pb-6 text-[13px] text-foreground/55">
              Browse all products in this category.
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default GroupedShopNavBar;