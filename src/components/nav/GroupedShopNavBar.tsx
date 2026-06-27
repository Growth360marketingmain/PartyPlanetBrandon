import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Search as SearchIcon,
  Sparkles,
  X,
} from "lucide-react";

import { iconForHub } from "@/lib/nav/hubIcons";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";
import { supabase } from "@/integrations/supabase/client";
import costumeMask from "@/assets/costume-mask.png.asset.json";
import partyPopper from "@/assets/party-popper.png.asset.json";

/**
 * Desktop shop navigation driven live from the Woo category tree.
 *
 * Goals:
 * - Top-level hubs stay clean and scannable.
 * - Mega menu opens smoothly on hover, focus, and click.
 * - Dropdown is viewport-aware.
 * - Hidden/internal Woo categories stay out of the public navigation.
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 140;
const PANEL_MAX_WIDTH = 1240;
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
      className="flex w-full items-center justify-between gap-2 rounded-full border border-[hsl(var(--nav-border))] bg-[hsl(var(--nav-surface))] px-2 py-1.5 font-rounded shadow-[0_10px_30px_-14px_rgba(15,30,60,0.14),inset_0_1px_1px_rgba(255,255,255,0.6)]"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex min-w-0 items-center gap-0">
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
    <li className="flex items-center px-4 text-[13px] text-foreground/60">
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
  const usesImageIcon = hub.slug === "costumes" || hub.slug === "party-supplies";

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
        className={`group/trigger relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[12.5px] font-extrabold tracking-[-0.005em] transition-[background-color,color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/50 ${
          isOpen
            ? "bg-[hsl(214,88%,52%)]/[0.10] text-[hsl(220,60%,12%)]"
            : "text-[hsl(220,55%,18%)] hover:bg-[hsl(var(--nav-surface-hover))] hover:text-[hsl(220,60%,12%)]"
        }`}
      >
        {usesImageIcon ? (
          <img
            src={hub.slug === "costumes" ? costumeMask.url : partyPopper.url}
            alt=""
            aria-hidden="true"
            className={`h-[18px] w-[18px] object-contain transition-transform duration-200 ease-out ${
              isOpen ? "scale-105" : "group-hover/trigger:scale-105"
            }`}
          />
        ) : (
          <Icon
            className={`h-[15px] w-[15px] transition-[color,transform] duration-200 ease-out ${
              isOpen
                ? "scale-110 text-[hsl(var(--gold))]"
                : "text-[hsl(214,75%,45%)] group-hover/trigger:scale-110 group-hover/trigger:text-[hsl(var(--gold))]"
            }`}
            aria-hidden="true"
            strokeWidth={2.25}
          />
        )}

        <span>{decodedName}</span>

        {hasChildren && (
          <ChevronDown
            className={`h-3 w-3 text-[hsl(218,30%,40%)]/60 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        )}

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-0.5 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,hsl(var(--primary)),hsl(var(--gold)))] transition-all duration-200 ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
        />
      </button>
    </li>
  );
}

function StudioLinks() {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Link
        to="/balloon-book"
        className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--gold)))] px-3.5 text-[11px] font-black uppercase tracking-[0.08em] text-white shadow-[0_4px_14px_-3px_hsl(214,88%,52%/0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-5px_hsl(214,88%,52%/0.55)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/60"
      >
        <BookOpen
          className="h-[13px] w-[13px] transition-transform duration-200 group-hover:rotate-[-6deg]"
          aria-hidden="true"
          strokeWidth={2.5}
        />
        Balloon Book
      </Link>

      <Link
        to="/balloon-menu"
        className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] px-3.5 text-[11px] font-black uppercase tracking-[0.08em] text-white shadow-[0_4px_14px_-3px_hsl(158,58%,32%/0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-5px_hsl(158,58%,32%/0.55)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/60"
      >
        <ClipboardList
          className="h-[13px] w-[13px] transition-transform duration-200 group-hover:rotate-[6deg]"
          aria-hidden="true"
          strokeWidth={2.5}
        />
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
      setTopPx(rect.bottom + 6);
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
        transitionDuration: isOpen ? "240ms" : "160ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? "translateY(0) scale(1)" : "translateY(-4px) scale(0.99)",
        pointerEvents: isOpen ? "auto" : "none",
        willChange: "opacity, transform",
      }}
      className="fixed z-50 overflow-hidden rounded-[28px] border border-[rgba(6,37,74,0.08)] bg-[linear-gradient(180deg,#ffffff_0%,#fbfbfd_100%)] text-foreground shadow-[0_40px_100px_-30px_rgba(3,26,54,0.30),0_10px_30px_-12px_rgba(3,26,54,0.12)] backdrop-blur-xl"
    >
      {hub && <HubPanelBody hub={hub} onClose={onClose} />}
    </div>
  );
}

function HubPanelHeader({
  hub,
  onClose,
}: {
  hub: LiveWooNode;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-[rgba(7,25,47,0.06)] bg-[linear-gradient(90deg,rgba(214,88,52,0.00)_0%,rgba(7,25,47,0.02)_100%)] px-7 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="inline-flex h-7 w-1.5 rounded-full bg-[linear-gradient(180deg,hsl(var(--primary)),hsl(var(--gold)))]"
        />
        <h4 className="font-display text-[22px] font-black leading-none tracking-[-0.02em] text-[#07192f] truncate">
          {cleanName(hub.name)}
        </h4>
        {hub.descendant_product_count > 0 && (
          <span className="rounded-full bg-[hsl(220,40%,96%)] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#3a4b66]">
            {hub.descendant_product_count.toLocaleString()} items
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Link
          to={categoryHref(hub.slug)}
          onClick={onClose}
          className="group/all inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#07192f,#1a3358)] px-4 py-2 text-[11px] font-black uppercase tracking-[0.14em] text-white shadow-[0_6px_18px_-6px_rgba(7,25,47,0.45)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-6px_rgba(7,25,47,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/60"
        >
          Shop all
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-foreground/10 bg-white text-foreground/55 transition-all hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function HubPanelBody({ hub, onClose }: { hub: LiveWooNode; onClose: () => void }) {
  const sections = useMemo(
    () => hub.children.filter((c) => !HIDDEN_SLUGS.has(c.slug.toLowerCase())),
    [hub],
  );
  const hasSubSections = sections.some((s) => s.children.length > 0);
  const [activeSlug, setActiveSlug] = useState<string | null>(sections[0]?.slug ?? null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setActiveSlug(sections[0]?.slug ?? null);
    setQuery("");
  }, [hub.slug, sections]);

  const activeSection = sections.find((s) => s.slug === activeSlug) ?? sections[0] ?? null;

  // Tiles shown in the middle pane.
  const tiles = useMemo(() => {
    let pool: LiveWooNode[] = [];
    if (hasSubSections && activeSection) {
      pool = activeSection.children.filter((c) => !HIDDEN_SLUGS.has(c.slug.toLowerCase()));
    } else {
      pool = sections;
    }
    if (!query.trim()) return pool;
    const q = query.trim().toLowerCase();
    return pool.filter((c) => cleanName(c.name).toLowerCase().includes(q));
  }, [hasSubSections, activeSection, sections, query]);

  return (
    <div className="flex flex-col">
      <HubPanelHeader hub={hub} onClose={onClose} />
      <div className="flex">
        {hasSubSections && (
          <SectionRail
            hub={hub}
            sections={sections}
            activeSlug={activeSection?.slug ?? null}
            onActivate={setActiveSlug}
            onClose={onClose}
          />
        )}
        <CategoryGrid
          hub={hub}
          activeSection={hasSubSections ? activeSection : null}
          tiles={tiles}
          query={query}
          onQueryChange={setQuery}
          onClose={onClose}
        />
      </div>
    </div>
  );
}

function SectionRail({
  hub,
  sections,
  activeSlug,
  onActivate,
  onClose,
}: {
  hub: LiveWooNode;
  sections: LiveWooNode[];
  activeSlug: string | null;
  onActivate: (slug: string) => void;
  onClose: () => void;
}) {
  return (
    <nav
      aria-label={`${cleanName(hub.name)} sections`}
      className="w-[240px] shrink-0 border-r border-[rgba(7,25,47,0.06)] bg-[linear-gradient(180deg,rgba(7,25,47,0.015),rgba(7,25,47,0))] py-3"
    >
      <ul className="max-h-[62vh] space-y-0.5 overflow-y-auto px-2">
        {sections.map((section) => {
          const Icon = subcategoryIcon(hub.slug, section.slug);
          const isActive = section.slug === activeSlug;
          return (
            <li key={section.slug}>
              <button
                type="button"
                onMouseEnter={() => onActivate(section.slug)}
                onFocus={() => onActivate(section.slug)}
                onClick={() => {
                  onActivate(section.slug);
                }}
                className={`group/rail relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-[13.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/40 ${
                  isActive
                    ? "bg-[linear-gradient(135deg,#07192f,#1a3358)] text-white shadow-[0_8px_20px_-10px_rgba(7,25,47,0.5)]"
                    : "text-[#1a2940] hover:bg-foreground/[0.04]"
                }`}
                aria-current={isActive ? "true" : undefined}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-all ${
                    isActive
                      ? "bg-white/15 text-[hsl(var(--gold))] ring-1 ring-white/10"
                      : "bg-[hsl(220,40%,96%)] text-[#3a4b66] group-hover/rail:bg-[hsl(220,40%,93%)] group-hover/rail:text-[#07192f]"
                  }`}
                >
                  <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="flex-1 truncate">{cleanName(section.name)}</span>
                <ChevronRight
                  className={`h-3.5 w-3.5 transition-all ${
                    isActive ? "translate-x-0 opacity-100 text-[hsl(var(--gold))]" : "-translate-x-1 opacity-0 group-hover/rail:translate-x-0 group-hover/rail:opacity-60"
                  }`}
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function CategoryGrid({
  hub,
  activeSection,
  tiles,
  query,
  onQueryChange,
  onClose,
}: {
  hub: LiveWooNode;
  activeSection: LiveWooNode | null;
  tiles: LiveWooNode[];
  query: string;
  onQueryChange: (q: string) => void;
  onClose: () => void;
}) {
  const heading = activeSection ? cleanName(activeSection.name) : cleanName(hub.name);
  const allHref = activeSection
    ? categoryHref(hub.slug, activeSection.slug)
    : categoryHref(hub.slug);

  // Show a product preview when:
  // - the active section is a leaf (no further drill-down), OR
  // - the hub has no sub-sections at all.
  const previewSlug =
    activeSection && activeSection.children.length === 0
      ? activeSection.slug
      : !activeSection
        ? hub.slug
        : null;
  const previewHref = activeSection
    ? categoryHref(hub.slug, activeSection.slug)
    : categoryHref(hub.slug);

  return (
    <div className="flex min-w-0 flex-1 flex-col p-6">
      <div className="flex items-center justify-between gap-4 pb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--gold))]" aria-hidden="true" />
          <h5 className="font-display text-[16px] font-black tracking-[-0.012em] text-[#07192f] truncate">
            {heading}
          </h5>
          <Link
            to={allHref}
            onClick={onClose}
            className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-black uppercase tracking-[0.14em] text-[#3a4b66] transition-colors hover:bg-foreground/[0.05] hover:text-[#07192f]"
          >
            View all
          </Link>
        </div>
        <div className="relative w-[220px] max-w-[45%]">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Filter categories"
            className="h-9 w-full rounded-full border border-foreground/10 bg-white pl-8 pr-3 text-[12.5px] font-medium text-foreground placeholder:text-foreground/40 transition-all focus:border-[#07192f]/30 focus:outline-none focus:ring-2 focus:ring-[#07192f]/10"
          />
        </div>
      </div>

      {tiles.length > 0 ? (
        <ul className="grid max-h-[58vh] auto-rows-min grid-cols-2 gap-2 overflow-y-auto pr-1 lg:grid-cols-3">
          {tiles.map((tile) => {
            const Icon = subcategoryIcon(hub.slug, tile.slug);
            const href = activeSection
              ? categoryHref(hub.slug, activeSection.slug, tile.slug)
              : categoryHref(hub.slug, tile.slug);
            return (
              <li key={tile.slug}>
                <Link
                  to={href}
                  onClick={onClose}
                  className="group/tile relative flex h-full items-center gap-3 overflow-hidden rounded-2xl border border-[rgba(7,25,47,0.06)] bg-white px-3 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07192f]/15 hover:shadow-[0_10px_24px_-12px_rgba(7,25,47,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/40"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[linear-gradient(90deg,hsl(var(--primary)),hsl(var(--gold)))] transition-transform duration-300 group-hover/tile:scale-x-100"
                  />
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,hsl(220,40%,97%),hsl(220,40%,93%))] text-[#07192f] ring-1 ring-[rgba(7,25,47,0.04)] transition-all duration-200 group-hover/tile:bg-[linear-gradient(135deg,#07192f,#1a3358)] group-hover/tile:text-[hsl(var(--gold))] group-hover/tile:ring-transparent">
                    <Icon className="h-[16px] w-[16px]" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="flex-1 min-w-0 truncate text-[13px] font-bold text-[#07192f]">
                    {cleanName(tile.name)}
                  </span>
                  {tile.descendant_product_count > 0 && (
                    <span className="shrink-0 rounded-full bg-[hsl(220,40%,96%)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#5d6b7c] transition-colors group-hover/tile:bg-[hsl(220,40%,93%)]">
                      {tile.descendant_product_count}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-1 items-center justify-center py-10 text-sm text-foreground/55">
          {query ? `No categories match "${query}".` : "Browse all products in this section."}
        </div>
      )}

      {previewSlug && !query && (
        <MenuProductPreview
          slug={previewSlug}
          href={previewHref}
          onNavigate={onClose}
        />
      )}
    </div>
  );
}

type PreviewProduct = {
  id: string;
  woo_id: number;
  name: string;
  slug: string;
  main_image_url: string | null;
  price: number | null;
};

const previewCache = new Map<string, PreviewProduct[]>();

function MenuProductPreview({
  slug,
  href,
  onNavigate,
}: {
  slug: string;
  href: string;
  onNavigate: () => void;
}) {
  const [items, setItems] = useState<PreviewProduct[] | null>(
    () => previewCache.get(slug) ?? null,
  );

  useEffect(() => {
    let cancelled = false;
    const cached = previewCache.get(slug);
    if (cached) {
      setItems(cached);
      return;
    }
    setItems(null);
    (async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, woo_id, name, slug, main_image_url, price")
        .contains("category_slugs", [slug])
        .eq("stock_status", "instock")
        .not("main_image_url", "is", null)
        .order("featured", { ascending: false })
        .order("date_created", { ascending: false })
        .limit(4);
      if (cancelled || error) return;
      const rows = (data ?? []) as unknown as PreviewProduct[];
      previewCache.set(slug, rows);
      setItems(rows);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (!items || items.length === 0) return null;

  return (
    <div className="mt-5 border-t border-[rgba(7,25,47,0.06)] pt-4">
      <div className="mb-2.5 flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.18em] text-[#07192f]">
          <Sparkles className="h-3 w-3 text-[hsl(var(--gold))]" aria-hidden="true" />
          Top picks
        </p>
        <Link
          to={href}
          onClick={onNavigate}
          className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3a4b66] transition-colors hover:text-[#07192f]"
        >
          Shop all →
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {items.map((p) => (
          <li key={p.id}>
            <Link
              to={`/product/${p.slug}`}
              onClick={onNavigate}
              className="group/prod block overflow-hidden rounded-xl border border-foreground/[0.06] bg-white transition-all hover:-translate-y-0.5 hover:border-[#07192f]/20 hover:shadow-[0_10px_22px_-8px_rgba(7,25,47,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/40"
            >
              <div className="relative aspect-square overflow-hidden bg-foreground/[0.03]">
                {p.main_image_url ? (
                  <img
                    src={p.main_image_url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover/prod:scale-[1.04]"
                  />
                ) : null}
              </div>
              <div className="px-2 pb-2 pt-1.5">
                <p className="line-clamp-2 text-[11.5px] font-semibold leading-snug text-[#07192f]">
                  {decodeEntities(p.name)}
                </p>
                {p.price != null && (
                  <p className="mt-0.5 text-[11px] font-bold tabular-nums text-[#07192f]">
                    ${Number(p.price).toFixed(2)}
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default GroupedShopNavBar;
