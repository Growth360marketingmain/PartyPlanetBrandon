import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, ClipboardList, X } from "lucide-react";

import { iconForHub } from "@/lib/nav/hubIcons";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Desktop shop nav — mono "soft card" redesign.
 * Layout: single floating card. Sub-sections render as stacked headings with
 * tile sub-grids underneath. No rail, no search, no product preview.
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 140;
const PANEL_MAX_WIDTH = 1080;
const VIEWPORT_PAD = 16;
const MAX_TOP_HUBS = 8;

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

function cleanName(value: string) {
  return decodeEntities(value);
}

function isPublicHub(hub: LiveWooNode) {
  return (
    !HIDDEN_SLUGS.has(hub.slug.toLowerCase()) &&
    (hub.descendant_product_count > 0 || hub.children.length > 0)
  );
}

export const GroupedShopNavBar = () => {
  const { tree, loading, error } = useLiveWooCategories();

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [anchorLeft, setAnchorLeft] = useState(0);

  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const hubs = useMemo(() => {
    return tree.filter(isPublicHub).slice(0, MAX_TOP_HUBS);
  }, [tree]);

  const openHub = useMemo(() => {
    return hubs.find((hub) => hub.slug === openSlug) ?? null;
  }, [hubs, openSlug]);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);

    openTimer.current = null;
    closeTimer.current = null;
  };

  const positionFor = (slug: string) => {
    const element = triggerRefs.current.get(slug);
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const panelWidth = Math.min(
      PANEL_MAX_WIDTH,
      viewportWidth - VIEWPORT_PAD * 2
    );

    let left = rect.left;

    if (left + panelWidth > viewportWidth - VIEWPORT_PAD) {
      left = viewportWidth - VIEWPORT_PAD - panelWidth;
    }

    if (left < VIEWPORT_PAD) {
      left = VIEWPORT_PAD;
    }

    setAnchorLeft(left);
  };

  const openMenu = (slug: string) => {
    clearTimers();
    positionFor(slug);
    setOpenSlug(slug);
  };

  const scheduleOpen = (slug: string) => {
    clearTimers();

    openTimer.current = window.setTimeout(() => {
      openMenu(slug);
    }, OPEN_DELAY);
  };

  const scheduleClose = () => {
    clearTimers();

    closeTimer.current = window.setTimeout(() => {
      setOpenSlug(null);
    }, CLOSE_DELAY);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenSlug(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!openSlug) return;

    const handleResize = () => positionFor(openSlug);

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleResize, { passive: true });

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleResize);
    };
  }, [openSlug]);

  return (
    <nav
      aria-label="Shop"
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#ececec] bg-white px-3 py-2 font-sans"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex min-w-0 items-center gap-1">
        {loading && hubs.length === 0 && (
          <NavStatusItem label="Loading catalog..." />
        )}

        {!loading && hubs.length === 0 && (
          <NavStatusItem label={error ?? "Catalog coming soon"} />
        )}

        {hubs.map((hub) => (
          <HubTrigger
            key={hub.slug}
            hub={hub}
            isOpen={openSlug === hub.slug}
            setRef={(element) => {
              if (element) triggerRefs.current.set(hub.slug, element);
              else triggerRefs.current.delete(hub.slug);
            }}
            onMouseEnter={() => scheduleOpen(hub.slug)}
            onFocus={() => scheduleOpen(hub.slug)}
            onClick={() => {
              if (openSlug === hub.slug) {
                setOpenSlug(null);
              } else {
                openMenu(hub.slug);
              }
            }}
          />
        ))}
      </ul>

      <StudioLinks />

      <HubPanel
        hub={openHub}
        isOpen={Boolean(openHub)}
        anchorLeft={anchorLeft}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpenSlug(null)}
      />
    </nav>
  );
};

function NavStatusItem({ label }: { label: string }) {
  return (
    <li className="flex items-center px-4 text-[13px] text-[#3a3a3a]">
      {label}
    </li>
  );
}

function HubTrigger({
  hub,
  isOpen,
  setRef,
  onMouseEnter,
  onFocus,
  onClick,
}: {
  hub: LiveWooNode;
  isOpen: boolean;
  setRef: (element: HTMLButtonElement | null) => void;
  onMouseEnter: () => void;
  onFocus: () => void;
  onClick: () => void;
}) {
  const hasChildren = hub.children.length > 0;
  const Icon = iconForHub(hub.slug);
  const decodedName = cleanName(hub.name);

  return (
    <li className="flex">
      <button
        ref={setRef}
        type="button"
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        onClick={onClick}
        aria-expanded={isOpen}
        aria-haspopup={hasChildren ? "menu" : undefined}
        aria-label={`Open ${decodedName} menu`}
        className={`relative inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-[13px] font-semibold tracking-[-0.005em] transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/15 ${
          isOpen
            ? "bg-[#0a0a0a] text-white shadow-[0_6px_18px_-8px_rgba(10,10,10,0.45)]"
            : "text-[#3a3a3a] hover:bg-[#f5f5f5] hover:text-[#0a0a0a]"
        }`}
      >
        <Icon className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden="true" />
        <span>{decodedName}</span>
      </button>
    </li>
  );
}

function StudioLinks() {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Link
        to="/balloon-book"
        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0a0a0a] px-3.5 text-[12px] font-semibold text-white transition-all duration-150 hover:bg-[#1a1a1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/20"
      >
        <BookOpen className="h-[14px] w-[14px]" aria-hidden="true" strokeWidth={2} />
        Balloon Book
      </Link>
      <Link
        to="/balloon-menu"
        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0a0a0a] bg-white px-3.5 text-[12px] font-semibold text-[#0a0a0a] transition-all duration-150 hover:bg-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/20"
      >
        <ClipboardList className="h-[14px] w-[14px]" aria-hidden="true" strokeWidth={2} />
        Balloon Menu
      </Link>
    </div>
  );
}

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
    if (!isOpen) return;

    const header = document.querySelector("header");
    const rect = header?.getBoundingClientRect();

    if (rect) {
      setTopPx(rect.bottom + 10);
    }
  }, [isOpen, anchorLeft, hub?.slug]);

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
        transitionDuration: isOpen ? "180ms" : "120ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? "translateY(0)" : "translateY(-4px)",
        pointerEvents: isOpen ? "auto" : "none",
        willChange: "opacity, transform",
      }}
      className="fixed z-50 overflow-hidden rounded-[28px] border border-[#ececec] bg-white shadow-[0_30px_80px_-30px_rgba(10,10,10,0.25),0_8px_24px_-12px_rgba(10,10,10,0.10)]"
    >
      {hub && <HubPanelBody hub={hub} onClose={onClose} />}
    </div>
  );
}

function HubPanelBody({ hub, onClose }: { hub: LiveWooNode; onClose: () => void }) {
  const sections = useMemo(
    () => hub.children.filter((c) => !HIDDEN_SLUGS.has(c.slug.toLowerCase())),
    [hub],
  );

  // Sub-sections that have their own children → render as grouped sections.
  // Sub-sections without children → render as plain tiles in a single grid.
  const grouped = sections.filter((s) => s.children.length > 0);
  const flat = sections.filter((s) => s.children.length === 0);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-6 px-8 pt-7 pb-5">
        <h4 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
          {cleanName(hub.name)}
        </h4>
        <div className="flex items-center gap-3">
          <Link
            to={categoryHref(hub.slug)}
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0a0a0a] hover:text-[#3a3a3a] transition-colors"
          >
            Shop all
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2.25} />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#3a3a3a] transition-colors hover:bg-[#f5f5f5] hover:text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-y-auto px-8 pb-8">
        {/* Flat tiles (no nested sub-sections) */}
        {flat.length > 0 && (
          <TileGrid hub={hub} parentSlug={null} tiles={flat} onClose={onClose} />
        )}

        {/* Grouped sections with their own sub-grids */}
        {grouped.map((section, idx) => (
          <div
            key={section.slug}
            className={idx === 0 && flat.length === 0 ? "" : "mt-8"}
          >
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3a3a3a]">
                {cleanName(section.name)}
              </h5>
              <Link
                to={categoryHref(hub.slug, section.slug)}
                onClick={onClose}
                className="text-[11px] font-semibold text-[#0a0a0a] hover:text-[#3a3a3a] transition-colors"
              >
                View all →
              </Link>
            </div>
            <TileGrid
              hub={hub}
              parentSlug={section.slug}
              tiles={section.children.filter((c) => !HIDDEN_SLUGS.has(c.slug.toLowerCase()))}
              onClose={onClose}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function TileGrid({
  hub,
  parentSlug,
  tiles,
  onClose,
}: {
  hub: LiveWooNode;
  parentSlug: string | null;
  tiles: LiveWooNode[];
  onClose: () => void;
}) {
  if (tiles.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
      {tiles.map((tile) => {
        const Icon = subcategoryIcon(parentSlug ?? hub.slug, tile.slug);
        const href = parentSlug
          ? categoryHref(hub.slug, parentSlug, tile.slug)
          : categoryHref(hub.slug, tile.slug);
        return (
          <li key={tile.slug}>
            <Link
              to={href}
              onClick={onClose}
              className="group/tile flex h-full items-center gap-3 rounded-2xl border border-transparent bg-white px-3 py-3 transition-all duration-150 hover:-translate-y-px hover:border-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/15"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5f5f5] text-[#0a0a0a] transition-colors duration-150 group-hover/tile:bg-[#0a0a0a] group-hover/tile:text-white">
                <Icon className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-[#0a0a0a]">
                {cleanName(tile.name)}
              </span>
              {tile.descendant_product_count > 0 && (
                <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#3a3a3a]">
                  {tile.descendant_product_count}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default GroupedShopNavBar;
