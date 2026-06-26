import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ClipboardList,
} from "lucide-react";

import { iconForHub } from "@/lib/nav/hubIcons";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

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
const PANEL_MAX_WIDTH = 1180;
const VIEWPORT_PAD = 16;
const CHILD_COLUMNS = 3;
const MAX_CHILDREN = 21;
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

function chunkIntoColumns<T>(items: T[], columnCount: number) {
  const perColumn = Math.ceil(items.length / columnCount) || 1;

  return Array.from({ length: columnCount }, (_, index) =>
    items.slice(index * perColumn, (index + 1) * perColumn)
  );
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

  const children = hub ? hub.children.slice(0, MAX_CHILDREN) : [];
  const hiddenCount = hub ? Math.max(0, hub.children.length - children.length) : 0;
  const columns = chunkIntoColumns(children, CHILD_COLUMNS);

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
      className="fixed z-50 overflow-hidden rounded-[22px] border border-[rgba(6,37,74,0.06)] bg-white/95 text-foreground shadow-[0_30px_80px_-20px_rgba(3,26,54,0.22),0_8px_24px_-12px_rgba(3,26,54,0.10)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/85"
    >
      {hub && (
        <div className="grid grid-cols-12 gap-0 bg-white">
          <div className="col-span-12 p-6 md:col-span-8 md:p-8">
            <HubPanelHeader hub={hub} onClose={onClose} />

            {children.length > 0 ? (
              <div
                className="grid gap-x-10 pt-5"
                style={{
                  gridTemplateColumns: `repeat(${CHILD_COLUMNS}, minmax(0, 1fr))`,
                }}
              >
                {columns.map((column, columnIndex) => (
                  <div key={columnIndex} className="min-w-0">
                    <ul className="space-y-1">
                      {column.map((child) => (
                        <HubChildLink
                          key={child.slug}
                          hub={hub}
                          child={child}
                          onClose={onClose}
                        />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pt-6 text-sm text-foreground/55">
                Browse all products in this category.
              </div>
            )}

            {hiddenCount > 0 && (
              <Link
                to={categoryHref(hub.slug)}
                onClick={onClose}
                className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-black uppercase tracking-[0.14em] text-[hsl(155,42%,38%)] transition-colors hover:text-[hsl(155,48%,28%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50"
              >
                View {hiddenCount} more
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          <aside className="col-span-12 p-6 md:col-span-4 md:p-6 md:pl-3">
            <FeaturedCard hub={hub} onClose={onClose} />
          </aside>
        </div>
      )}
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
    <div className="flex items-end justify-between gap-6 border-b border-[rgba(7,25,47,0.10)] pb-4">
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[hsl(155,42%,38%)]">
          Shop
        </p>
        <h4 className="mt-2 font-display text-[34px] font-black leading-[1.02] tracking-[-0.028em] text-[#07192f]">
          {cleanName(hub.name)}
        </h4>
      </div>

      <Link
        to={categoryHref(hub.slug)}
        onClick={onClose}
        className="group/all inline-flex items-center gap-1.5 border-b-2 border-[hsl(155,42%,38%)] pb-1 text-[12px] font-black uppercase tracking-[0.16em] text-[hsl(155,42%,38%)] transition-colors hover:text-[hsl(155,48%,28%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50"
      >
        View all
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

function HubChildLink({
  hub,
  child,
  onClose,
}: {
  hub: LiveWooNode;
  child: LiveWooNode;
  onClose: () => void;
}) {
  const Icon = subcategoryIcon(hub.slug, child.slug);
  const productCount = child.descendant_product_count;

  return (
    <li>
      <Link
        to={categoryHref(hub.slug, child.slug)}
        onClick={onClose}
        className="group/link -mx-1 flex min-h-10 items-center gap-3 rounded-lg px-2 text-[14px] font-semibold text-[#07192f] transition-all duration-150 ease-out hover:bg-[hsl(155,42%,38%)]/[0.06] hover:text-[hsl(155,48%,28%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-[hsl(155,42%,38%)]/70 transition-colors duration-150 group-hover/link:text-[hsl(155,48%,28%)]"
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        </span>

        <span className="flex-1 truncate">{cleanName(child.name)}</span>

        {productCount > 0 && (
          <span className="shrink-0 text-[11.5px] font-semibold tabular-nums text-[#97a2af] transition-colors group-hover/link:text-[hsl(155,48%,28%)]/80">
            {productCount}
          </span>
        )}
      </Link>
    </li>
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
