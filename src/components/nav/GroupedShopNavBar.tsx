import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Search as SearchIcon,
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

import featuredBg from "@/assets/featured-party-bg.png.asset.json";
import themesOccasionsBg from "@/assets/themes-occasions-featured.png.asset.json";
import birthdaysBg from "@/assets/birthdays-featured.png.asset.json";
import shopByColorBg from "@/assets/shop-by-color-featured.png.asset.json";
import balloonsBg from "@/assets/balloons-featured.png.asset.json";
import seasonalBg from "@/assets/seasonal-featured.png.asset.json";
import partySuppliesBg from "@/assets/party-supplies-featured.png.asset.json";
import costumesBg from "@/assets/costumes-featured.png.asset.json";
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

type FeaturedBackground = {
  url: string;
  bgColor: string;
};

const FEATURED_BACKGROUNDS: Record<string, FeaturedBackground> = {
  "themes-occasions": {
    url: themesOccasionsBg.url,
    bgColor: "hsl(150, 30%, 95%)",
  },
  birthdays: {
    url: birthdaysBg.url,
    bgColor: "hsl(160, 15%, 94%)",
  },
  "shop-by-color": {
    url: shopByColorBg.url,
    bgColor: "hsl(165, 15%, 93%)",
  },
  balloons: {
    url: balloonsBg.url,
    bgColor: "hsl(160, 18%, 94%)",
  },
  seasonal: {
    url: seasonalBg.url,
    bgColor: "hsl(210, 15%, 96%)",
  },
  "party-supplies": {
    url: partySuppliesBg.url,
    bgColor: "hsl(155, 18%, 94%)",
  },
  costumes: {
    url: costumesBg.url,
    bgColor: "hsl(155, 10%, 96%)",
  },
};

const DEFAULT_FEATURED_BACKGROUND: FeaturedBackground = {
  url: featuredBg.url,
  bgColor: "hsl(150, 30%, 95%)",
};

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

function getFeaturedBackground(slug: string) {
  return FEATURED_BACKGROUNDS[slug] ?? DEFAULT_FEATURED_BACKGROUND;
}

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
                ? "scale-105 text-sage"
                : "text-[hsl(214,75%,45%)] group-hover/trigger:scale-105 group-hover/trigger:text-sage"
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
          className={`pointer-events-none absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sage transition-opacity duration-200 ${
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
      className="fixed z-50 overflow-hidden rounded-[24px] border border-[rgba(6,37,74,0.06)] bg-white text-foreground shadow-[0_30px_80px_-20px_rgba(3,26,54,0.22),0_8px_24px_-12px_rgba(3,26,54,0.10)]"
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
    <div className="flex items-center justify-between gap-6 border-b border-[rgba(7,25,47,0.08)] px-7 py-4">
      <div className="flex items-baseline gap-3 min-w-0">
        <h4 className="font-display text-[20px] font-black leading-none tracking-[-0.018em] text-[#07192f] truncate">
          {cleanName(hub.name)}
        </h4>
        {hub.descendant_product_count > 0 && (
          <span className="text-[12px] font-semibold tabular-nums text-foreground/45">
            {hub.descendant_product_count.toLocaleString()} items
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Link
          to={categoryHref(hub.slug)}
          onClick={onClose}
          className="group/all inline-flex items-center gap-1.5 rounded-full bg-[hsl(155,42%,38%)]/[0.08] px-3.5 py-1.5 text-[11.5px] font-black uppercase tracking-[0.14em] text-[hsl(155,48%,28%)] transition-all hover:bg-[hsl(155,42%,38%)]/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50"
        >
          Shop all
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground/55 transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50"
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
        <aside className="hidden w-[260px] shrink-0 p-4 lg:block">
          <FeaturedCard hub={hub} onClose={onClose} />
        </aside>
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
      className="w-[220px] shrink-0 border-r border-[rgba(7,25,47,0.06)] py-3"
    >
      <ul className="max-h-[62vh] overflow-y-auto px-2">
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
                className={`group/rail flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40 ${
                  isActive
                    ? "bg-[hsl(155,42%,38%)]/[0.08] text-[hsl(155,48%,22%)]"
                    : "text-[#1a2940] hover:bg-foreground/[0.04]"
                }`}
                aria-current={isActive ? "true" : undefined}
              >
                <Icon
                  className={`h-[16px] w-[16px] shrink-0 ${
                    isActive ? "text-[hsl(155,48%,28%)]" : "text-foreground/55"
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="flex-1 truncate">{cleanName(section.name)}</span>
                <ChevronRight
                  className={`h-3.5 w-3.5 transition-opacity ${
                    isActive ? "opacity-100 text-[hsl(155,48%,28%)]" : "opacity-0 group-hover/rail:opacity-60"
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
    <div className="flex min-w-0 flex-1 flex-col p-5">
      <div className="flex items-center justify-between gap-4 pb-3">
        <div className="flex items-baseline gap-2 min-w-0">
          <h5 className="font-display text-[15px] font-black tracking-[-0.01em] text-[#07192f] truncate">
            {heading}
          </h5>
          <Link
            to={allHref}
            onClick={onClose}
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-[hsl(155,42%,38%)] hover:text-[hsl(155,48%,28%)]"
          >
            View all
          </Link>
        </div>
        <div className="relative w-[200px] max-w-[40%]">
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Filter categories"
            className="h-8 w-full rounded-full border border-foreground/10 bg-foreground/[0.03] pl-7 pr-3 text-[12.5px] font-medium text-foreground placeholder:text-foreground/40 focus:border-sage/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage/20"
          />
        </div>
      </div>

      {tiles.length > 0 ? (
        <ul className="grid max-h-[58vh] auto-rows-min grid-cols-2 gap-1.5 overflow-y-auto pr-1 lg:grid-cols-3">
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
                  className="group/tile flex h-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-2.5 text-left transition-all hover:-translate-y-px hover:border-[hsl(155,42%,38%)]/20 hover:bg-[hsl(155,42%,38%)]/[0.05] hover:shadow-[0_2px_8px_-2px_rgba(7,25,47,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-foreground/[0.04] text-[hsl(155,42%,38%)] group-hover/tile:bg-[hsl(155,42%,38%)]/[0.12]">
                    <Icon className="h-[14px] w-[14px]" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-[#07192f]">
                    {cleanName(tile.name)}
                  </span>
                  {tile.descendant_product_count > 0 && (
                    <span className="shrink-0 rounded-full bg-foreground/[0.05] px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-foreground/55">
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
        <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-foreground/45">
          Top picks
        </p>
        <Link
          to={href}
          onClick={onNavigate}
          className="text-[11px] font-bold uppercase tracking-[0.12em] text-[hsl(155,42%,38%)] hover:text-[hsl(155,48%,28%)]"
        >
          Shop all
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {items.map((p) => (
          <li key={p.id}>
            <Link
              to={`/product/${p.slug}`}
              onClick={onNavigate}
              className="group/prod block overflow-hidden rounded-xl border border-foreground/[0.06] bg-white transition-all hover:-translate-y-px hover:border-[hsl(155,42%,38%)]/25 hover:shadow-[0_6px_18px_-6px_rgba(7,25,47,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40"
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
                  <p className="mt-0.5 text-[11px] font-bold tabular-nums text-[hsl(155,48%,28%)]">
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

function FeaturedCard({
  hub,
  onClose,
}: {
  hub: LiveWooNode;
  onClose: () => void;
}) {
  const featured = getFeaturedBackground(hub.slug);
  const hubName = cleanName(hub.name);
  const hubNameLower = hubName.toLowerCase();

  return (
    <div
      className="relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-[18px] p-7"
      style={{
        backgroundColor: featured.bgColor,
        backgroundImage: `url(${featured.url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.85)_0%,rgba(255,255,255,0.55)_32%,rgba(255,255,255,0)_55%,rgba(7,25,47,0.18)_100%)]"
      />

      <div className="relative z-10">
        <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[hsl(155,42%,38%)]">
          Featured
        </p>

        <h3 className="mt-2 font-display text-[22px] font-black leading-[1.2] tracking-[-0.02em] text-[#07192f]">
          Everything you need for {hubNameLower}
        </h3>

        <p className="mt-3 text-[13px] leading-[1.55] text-[#5d6b7c]">
          Hand-picked {hubNameLower}, ready to shop online or pick up locally.
        </p>
      </div>

      <Link
        to={categoryHref(hub.slug)}
        onClick={onClose}
        className="group/cta relative z-10 mt-8 inline-flex h-12 w-full items-center justify-between gap-2 rounded-full bg-[linear-gradient(135deg,hsl(158,48%,18%),hsl(158,52%,12%))] px-5 text-[12px] font-black uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_hsl(158_50%_15%/0.28)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/60"
      >
        Shop {hubName}
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

export default GroupedShopNavBar;
