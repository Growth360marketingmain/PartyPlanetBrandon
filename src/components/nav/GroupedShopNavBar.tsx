import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Tag } from "lucide-react";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Slim top nav driven LIVE from the `woo_categories` table.
 * One "Shop" mega menu (lists top-level Woo categories with a few children
 * each), plus a bright "Sale" pill. When Woo has not been synced yet, the
 * dropdown shows a friendly empty state instead of editorial fallbacks.
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 160;
const PANEL_MAX_WIDTH = 1180;
const VIEWPORT_PAD = 16;
const COL_CHILD_LIMIT = 6;
const HUB_COLUMN_LIMIT = 10;

const categoryHref = (...slugs: string[]) => `/shop/${slugs.join("/")}`;

export const GroupedShopNavBar = () => {
  const [open, setOpen] = useState(false);
  const [anchorLeft, setAnchorLeft] = useState(0);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const positionFor = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const panelW = Math.min(PANEL_MAX_WIDTH, vw - VIEWPORT_PAD * 2);
    let left = rect.left;
    if (left + panelW > vw - VIEWPORT_PAD) left = vw - VIEWPORT_PAD - panelW;
    if (left < VIEWPORT_PAD) left = VIEWPORT_PAD;
    setAnchorLeft(left);
  };

  const scheduleOpen = () => {
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      positionFor();
      setOpen(true);
    }, OPEN_DELAY);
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
  useEffect(() => {
    if (!open) return;
    const onResize = () => positionFor();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <nav
      aria-label="Shop"
      className="flex w-full items-stretch justify-between h-full"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex items-stretch gap-1">
        <li className="flex">
          <button
            ref={triggerRef}
            type="button"
            onMouseEnter={scheduleOpen}
            onFocus={scheduleOpen}
            onClick={() => {
              if (open) setOpen(false);
              else {
                positionFor();
                setOpen(true);
              }
            }}
            aria-expanded={open}
            aria-haspopup="true"
            className={`relative inline-flex h-12 items-center gap-1.5 px-5 text-[13.5px] font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60 ${
              open
                ? "text-background bg-party-green-deep"
                : "text-background/95 hover:bg-party-green-deep/60 hover:text-background"
            }`}
          >
            <span className="whitespace-nowrap">Shop</span>
            <ChevronDown
              className={`h-3.5 w-3.5 opacity-80 transition-transform duration-300 ${open ? "rotate-180 opacity-100" : ""}`}
              aria-hidden
            />
            {open && (
              <span
                aria-hidden
                className="absolute inset-x-4 -bottom-px h-[2px] rounded-full bg-background/95"
              />
            )}
          </button>
        </li>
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

      <GroupPanel
        isOpen={open}
        anchorLeft={anchorLeft}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpen(false)}
      />
    </nav>
  );
};

function GroupPanel({
  isOpen,
  anchorLeft,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: {
  isOpen: boolean;
  anchorLeft: number;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  const { tree, loading, error } = useLiveWooCategories();
  const [topPx, setTopPx] = useState(0);
  useLayoutEffect(() => {
    const header = document.querySelector("header");
    const rect = header?.getBoundingClientRect();
    if (rect) setTopPx(rect.bottom + 6);
  }, [isOpen, anchorLeft]);

  const hubs = tree.slice(0, HUB_COLUMN_LIMIT);
  const title = "Shop";
  const subtitle =
    loading
      ? "Loading catalog…"
      : hubs.length
        ? "Browse our full catalog by category."
        : "Catalog coming soon — we're getting fresh inventory ready.";

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-hidden={!isOpen}
      aria-label={title}
      style={{
        top: topPx,
        left: anchorLeft,
        width: `min(${PANEL_MAX_WIDTH}px, calc(100vw - ${VIEWPORT_PAD * 2}px))`,
        transitionProperty: "opacity, transform",
        transitionDuration: "300ms",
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
      <div className="px-8 pt-7 pb-3">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-party-green">
          {title}
        </p>
        <p className="mt-1 text-[13px] text-foreground/55">{subtitle}</p>
        {error && (
          <p className="mt-1 text-[12px] text-badge-red">{error}</p>
        )}
      </div>
      {hubs.length > 0 ? (
        <div
          className="grid gap-x-8 gap-y-6 px-8 pb-8"
          style={{
            gridTemplateColumns: `repeat(${Math.min(5, hubs.length)}, minmax(0, 1fr))`,
          }}
        >
          {hubs.map((hub) => (
            <HubColumn key={hub.slug} hub={hub} onClose={onClose} />
          ))}
        </div>
      ) : (
        <div className="px-8 pb-8 pt-2 text-[13px] text-foreground/55">
          {loading
            ? "Hang tight…"
            : "No categories yet. Check back soon!"}
        </div>
      )}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-header-border/60 bg-muted px-8 py-3 sm:flex-row">
        <p className="inline-flex items-center gap-2 text-[12px] text-foreground/65">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
          Same-day balloon delivery across{" "}
          <span className="font-semibold text-foreground">Tampa Bay</span>
        </p>
        <Link
          to="/shop"
          onClick={onClose}
          className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-background transition-all hover:bg-party-green"
        >
          Shop all products
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

function HubColumn({ hub, onClose }: { hub: LiveWooNode; onClose: () => void }) {
  const children = hub.children.slice(0, COL_CHILD_LIMIT);
  const total = hub.children.length;
  const hidden = Math.max(0, total - children.length);

  return (
    <div className="min-w-0">
      <Link
        to={categoryHref(hub.slug)}
        onClick={onClose}
        className="group block"
      >
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-foreground/45 transition-colors group-hover:text-party-green">
          Browse
        </span>
        <h4 className="mt-1 font-display text-[18px] font-semibold leading-tight tracking-tight text-foreground transition-colors group-hover:text-party-green">
          {hub.name}
        </h4>
      </Link>

      {children.length > 0 && (
        <ul className="mt-4 space-y-2">
          {children.map((child) => (
            <li key={child.slug}>
              <Link
                to={categoryHref(hub.slug, child.slug)}
                onClick={onClose}
                className="block truncate text-[13.5px] font-medium text-foreground/80 transition-colors hover:text-party-green"
              >
                {child.name}
              </Link>
            </li>
          ))}
          {hidden > 0 && (
            <li>
              <Link
                to={categoryHref(hub.slug)}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-party-green hover:underline"
              >
                View all {total}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

export default GroupedShopNavBar;