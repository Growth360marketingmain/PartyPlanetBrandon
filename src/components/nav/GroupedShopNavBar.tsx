import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ClipboardList,
  Search,
} from "lucide-react";

import { accentForHub, HUB_NAV_IMAGES, type HubAccent } from "@/lib/nav/hubIcons";
import { categoryIcon } from "@/components/nav/icons/categoryIconRegistry";
import { colorSwatchBackground, isLightSwatch } from "@/components/nav/icons/colorSwatch";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Premium desktop shop navigation (Shopify-style persistent mega menu).
 *
 * Architecture notes:
 * - ONE mega-menu surface is mounted for the lifetime of the header. It is never
 *   conditionally rendered. Open/close is purely opacity + transform +
 *   pointer-events + visibility, so there is no mount/unmount churn on hover.
 * - The panel is absolutely positioned against the nav (`top: 100%`), so it is
 *   physically attached to the header. No fixed-position math, no scroll/resize
 *   listeners, no per-hover `setState` for coordinates -> no repositioning jump.
 * - Switching hubs cross-fades two stacked content layers inside the same
 *   container; the container height animates between measured heights instead of
 *   snapping.
 * - A padded hover bridge sits between the trigger row and the card so diagonal
 *   cursor movement never triggers a mouseleave.
 */

const OPEN_DELAY = 100;
const CLOSE_DELAY = 150;
const OPEN_MS = 200;
const CLOSE_MS = 140;
const SWAP_MS = 170;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const BRIDGE_PX = 10;
const MAX_TOP_HUBS = 8;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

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

function isPublicNode(node: LiveWooNode) {
  return !HIDDEN_SLUGS.has(node.slug.toLowerCase());
}

function isPublicHub(hub: LiveWooNode) {
  return isPublicNode(hub) && (hub.descendant_product_count > 0 || hub.children.length > 0);
}

function formatCount(count: number) {
  if (!count || count <= 0) return null;
  if (count > 999) return "999+";
  return String(count);
}

export const GroupedShopNavBar = () => {
  const { tree, loading, error } = useLiveWooCategories();
  const reducedMotion = usePrefersReducedMotion();

  // `openSlug` is the only hover-driven state. It updates at most once per
  // intent (never on raw mouse movement).
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  // Content layers: `activeSlug` is what the panel currently shows, and
  // `outgoingSlug` is the previous hub fading out during a swap.
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [outgoingSlug, setOutgoingSlug] = useState<string | null>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  // Space between the panel's top edge and the bottom of the viewport. The
  // nav can sit anywhere vertically (announcement bar, sticky header, scroll
  // position), so a fixed `100vh - Xpx` clamp cut categories off the bottom.
  const [availableHeight, setAvailableHeight] = useState<number | null>(null);

  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const swapTimer = useRef<number | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const navRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const activeLayerRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();

  const hubs = useMemo(() => tree.filter(isPublicHub).slice(0, MAX_TOP_HUBS), [tree]);

  const hubBySlug = useMemo(() => {
    const map = new Map<string, LiveWooNode>();
    for (const hub of hubs) map.set(hub.slug, hub);
    return map;
  }, [hubs]);

  const activeHub = activeSlug ? hubBySlug.get(activeSlug) ?? null : null;
  const outgoingHub = outgoingSlug ? hubBySlug.get(outgoingSlug) ?? null : null;
  const isOpen = Boolean(openSlug && hubBySlug.has(openSlug));

  const clearTimers = useCallback(() => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const openMenu = useCallback(
    (slug: string) => {
      clearTimers();
      setOpenSlug((current) => (current === slug ? current : slug));
    },
    [clearTimers]
  );

  const scheduleOpen = useCallback(
    (slug: string) => {
      clearTimers();
      // Already open -> switch immediately so horizontal travel across the nav
      // reads as one continuous surface.
      if (openSlug) {
        if (openSlug !== slug) setOpenSlug(slug);
        return;
      }
      openTimer.current = window.setTimeout(() => setOpenSlug(slug), OPEN_DELAY);
    },
    [clearTimers, openSlug]
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  }, [clearTimers]);

  const closeNow = useCallback(() => {
    clearTimers();
    setOpenSlug(null);
  }, [clearTimers]);

  // Drive the content layers from `openSlug`. On close we intentionally keep the
  // last hub mounted so the panel fades out with its content intact.
  useEffect(() => {
    if (!openSlug) return;
    setActiveSlug((current) => {
      if (current === openSlug) return current;
      if (current) {
        setOutgoingSlug(current);
        if (swapTimer.current) window.clearTimeout(swapTimer.current);
        swapTimer.current = window.setTimeout(() => setOutgoingSlug(null), SWAP_MS);
      }
      return openSlug;
    });
  }, [openSlug]);

  // Measure the active layer so the container height animates instead of
  // snapping between hubs with different content lengths.
  useLayoutEffect(() => {
    const node = activeLayerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      const next = node.offsetHeight;
      setPanelHeight((prev) => (prev !== null && Math.abs(prev - next) < 1 ? prev : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeSlug]);

  // Keep the panel inside the viewport no matter where the header sits.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const node = panelRef.current;
      if (!node) return;
      const top = node.getBoundingClientRect().top;
      setAvailableHeight(Math.max(280, window.innerHeight - top - 16));
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [isOpen, activeSlug]);

  const focusHub = (slug: string) => {
    triggerRefs.current.get(slug)?.focus();
  };

  const handleTriggerKey = (event: React.KeyboardEvent, slug: string) => {
    const index = hubs.findIndex((h) => h.slug === slug);
    if (index === -1) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusHub(hubs[(index + 1) % hubs.length].slug);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusHub(hubs[(index - 1 + hubs.length) % hubs.length].slug);
    } else if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu(slug);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusHub(hubs[0].slug);
    } else if (event.key === "End") {
      event.preventDefault();
      focusHub(hubs[hubs.length - 1].slug);
    }
  };

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      if (swapTimer.current) window.clearTimeout(swapTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!openSlug) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const slug = openSlug;
      closeNow();
      window.setTimeout(() => focusHub(slug), 0);
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (navRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      closeNow();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openSlug, closeNow]);

  const transition = reducedMotion
    ? "none"
    : [
        `opacity ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`,
        `transform ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`,
        `height ${OPEN_MS}ms ${EASE}`,
        `visibility 0s linear ${isOpen ? 0 : CLOSE_MS}ms`,
      ].join(", ");

  return (
    <nav
      ref={navRef}
      aria-label="Shop categories"
      className="relative hidden w-full items-center gap-3 bg-transparent px-0 py-1 font-sans lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      onMouseEnter={clearTimers}
      onMouseLeave={scheduleClose}
    >
      {/* Soft scrim behind the panel — never intercepts pointer events. */}
      <div
        aria-hidden="true"
        style={{
          opacity: isOpen ? 1 : 0,
          transition: reducedMotion ? "none" : `opacity ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`,
        }}
        className="pointer-events-none fixed inset-0 z-[9990] bg-foreground/[0.05]"
      />

      <ul
        role="menubar"
        aria-label="Shop categories"
        className="flex min-w-0 items-center gap-1 py-0.5 lg:col-start-2 lg:flex-wrap lg:gap-1"
      >
        {loading && hubs.length === 0 && <NavStatusItem label="Loading catalog..." />}

        {!loading && hubs.length === 0 && (
          <NavStatusItem label={error ?? "Catalog coming soon"} />
        )}

        {hubs.map((hub, index) => (
          <HubTrigger
            key={hub.slug}
            hub={hub}
            index={index}
            isOpen={openSlug === hub.slug}
            panelId={panelId}
            setRef={(element) => {
              if (element) triggerRefs.current.set(hub.slug, element);
              else triggerRefs.current.delete(hub.slug);
            }}
            onMouseEnter={() => scheduleOpen(hub.slug)}
            onFocus={() => openMenu(hub.slug)}
            onKeyDown={(e) => handleTriggerKey(e, hub.slug)}
            onClick={() => {
              if (openSlug === hub.slug) closeNow();
              else openMenu(hub.slug);
            }}
          />
        ))}
      </ul>

      {/* Balloon Book / Balloon Menu — right side of the main bar. The grid's
          symmetric side columns keep the categories centered without overlap. */}
      <div className="flex justify-end lg:col-start-3 lg:row-start-1">
        <StudioLinks />
      </div>

      {/* ===== Persistent mega-menu surface (always mounted) ===== */}
      <div
        className="absolute inset-x-0 top-[calc(100%-1px)] z-[9999]"
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
      >
        {/* Invisible pointer bridge — no visible whitespace. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0"
          style={{ top: -BRIDGE_PX, height: BRIDGE_PX }}
        />
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-hidden={!isOpen}
          aria-label={activeHub ? cleanName(activeHub.name) : undefined}
          style={{
            height:
              panelHeight !== null
                ? availableHeight !== null
                  ? Math.min(panelHeight, availableHeight)
                  : panelHeight
                : undefined,
            maxHeight: availableHeight ?? undefined,
            opacity: isOpen ? 1 : 0,
            transform: reducedMotion
              ? "none"
              : isOpen
                ? "translate3d(0,0,0)"
                : "translate3d(0,-4px,0)",
            visibility: isOpen ? "visible" : "hidden",
            transition,
            willChange: "opacity, transform, height",
            contain: "paint",
          }}
          className="relative overflow-hidden rounded-b-2xl border-x border-b border-t border-black/[0.05] bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.22)]"
        >
          {/* Stacked content layers: identical grid cell, so a swap never moves
              anything horizontally and the height transition is the only motion. */}
          <div className="grid h-full">
            {outgoingHub && !reducedMotion && (
              <div
                key={`out-${outgoingHub.slug}`}
                aria-hidden="true"
                className="pointer-events-none col-start-1 row-start-1 overflow-hidden"
                style={{
                  animation: `nav-layer-out ${SWAP_MS}ms ${EASE} both`,
                }}
              >
                <HubPanelBody hub={outgoingHub} onClose={closeNow} />
              </div>
            )}

            {activeHub && (
              <div
                key={`in-${activeHub.slug}`}
                className="col-start-1 row-start-1 min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
                style={{
                  maxHeight: availableHeight ?? undefined,
                  animation: reducedMotion ? undefined : `nav-layer-in ${SWAP_MS}ms ${EASE} both`,
                }}
              >
                <div ref={activeLayerRef}>
                  <HubPanelBody hub={activeHub} onClose={closeNow} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

function NavStatusItem({ label }: { label: string }) {
  return (
    <li className="flex items-center rounded-full bg-black/[0.025] px-4 py-2 text-[13px] font-semibold text-foreground/70">
      {label}
    </li>
  );
}

const HubTrigger = memo(function HubTrigger({
  hub,
  isOpen,
  index,
  panelId,
  setRef,
  onMouseEnter,
  onFocus,
  onKeyDown,
  onClick,
}: {
  hub: LiveWooNode;
  isOpen: boolean;
  index: number;
  panelId: string;
  setRef: (element: HTMLButtonElement | null) => void;
  onMouseEnter: () => void;
  onFocus: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onClick: () => void;
}) {
  const hasChildren = hub.children.some(isPublicNode);
  const decodedName = cleanName(hub.name);
  const accent: HubAccent = accentForHub(hub.slug, index);

  return (
    <li className="flex shrink-0" role="none">
      <button
        ref={setRef}
        type="button"
        role="menuitem"
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        onClick={onClick}
        aria-expanded={isOpen}
        aria-haspopup={hasChildren ? "menu" : undefined}
        aria-controls={hasChildren ? panelId : undefined}
        aria-label={`Open ${decodedName} menu`}
        style={{
          // Colour-only transitions: no size or position change, so the row
          // never reflows when the active item changes.
          backgroundColor: isOpen ? "#ffffff" : "transparent",
          boxShadow: isOpen
            ? "inset 1px 0 0 rgba(15,23,42,0.05), inset -1px 0 0 rgba(15,23,42,0.05), inset 0 1px 0 rgba(15,23,42,0.05)"
            : "none",
          transition: "background-color 180ms ease-out, color 180ms ease-out, box-shadow 180ms ease-out",
        }}
        className={`group relative inline-flex h-10 items-center gap-1 whitespace-nowrap px-3 text-[13.5px] font-semibold tracking-[-0.005em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          isOpen
            ? "rounded-t-xl rounded-b-none text-foreground"
            : "rounded-lg text-foreground/70 hover:bg-black/[0.035] hover:text-foreground"
        }`}
      >
        <span>{decodedName}</span>

        {hasChildren && (
          <ChevronDown
            className="h-3 w-3 opacity-35"
            strokeWidth={2}
            aria-hidden="true"
            style={{
              transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: `transform 180ms ${EASE}`,
            }}
          />
        )}

        {/* Active connector: sits on the shared seam between the trigger and
            the mega-menu surface so the two read as one plane. */}
        <span
          aria-hidden="true"
          style={{
            backgroundColor: accent.ink,
            transform: isOpen ? "scaleX(1)" : "scaleX(0)",
            transition: `transform 200ms ${EASE}`,
          }}
          className="pointer-events-none absolute inset-x-2 bottom-[-1px] h-[2px] origin-center rounded-full"
        />
      </button>
    </li>
  );
});

export function StudioLinks() {
  return (
    <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
      <StudioCta
        to="/balloon-book"
        label="Balloon Book"
        Icon={BookOpen}
        gradient="linear-gradient(135deg,#FF2E63 0%,#FF6B6B 100%)"
        shadow="0_3px_12px_-2px_rgba(255,46,99,0.45)"
        shadowHover="0_5px_16px_-2px_rgba(255,46,99,0.55)"
      />
      <StudioCta
        to="/balloon-menu"
        label="Balloon Menu"
        Icon={ClipboardList}
        gradient="linear-gradient(135deg,#6366F1 0%,#A855F7 100%)"
        shadow="0_3px_12px_-2px_rgba(99,102,241,0.45)"
        shadowHover="0_5px_16px_-2px_rgba(99,102,241,0.55)"
      />
    </div>
  );
}

function StudioCta({
  to,
  label,
  Icon,
  gradient,
  shadow,
  shadowHover,
}: {
  to: string;
  label: string;
  Icon: typeof BookOpen;
  gradient: string;
  shadow: string;
  shadowHover: string;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      style={{
        backgroundImage: gradient,
        boxShadow: `0 ${shadow.replace(/_/g, " ")}`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = `0 ${shadowHover.replace(/_/g, " ")}`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = `0 ${shadow.replace(/_/g, " ")}`;
      }}
      className="group relative inline-flex h-9 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full pl-1 pr-3.5 text-[12.5px] font-bold tracking-[-0.005em] text-white transition-all duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full [background-image:linear-gradient(to_top,transparent,rgba(255,255,255,0.08)_55%,rgba(255,255,255,0.18))]"
      />
      <span className="relative z-10 grid h-7 w-7 place-items-center rounded-full bg-white/95 shadow-sm transition-transform duration-200 group-hover:scale-105">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2.5} style={{ color: gradient.match(/#[0-9A-F]{6}/i)?.[0] }} />
      </span>
      <span className="relative z-10">{label}</span>
    </Link>
  );
}

function HubPanelBody({ hub, onClose }: { hub: LiveWooNode; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery("");
  }, [hub.slug]);

  const q = query.trim().toLowerCase();
  const matches = (name: string) => !q || cleanName(name).toLowerCase().includes(q);

  const sections = useMemo(() => {
    return hub.children.filter(isPublicNode);
  }, [hub]);

  const groupedAll = sections.filter((section) => section.children.filter(isPublicNode).length > 0);
  const flatAll = sections.filter((section) => section.children.filter(isPublicNode).length === 0);

  const flat = flatAll.filter((t) => matches(t.name));
  const grouped = groupedAll
    .map((section) => ({
      section,
      children: section.children.filter((c) => isPublicNode(c) && matches(c.name)),
    }))
    .filter(({ section, children }) => matches(section.name) || children.length > 0);

  const featured = [...flatAll, ...groupedAll].slice(0, 5);
  const accent = accentForHub(hub.slug);
  const heroImage = HUB_NAV_IMAGES[hub.slug.toLowerCase()];
  const nothingMatches = q.length > 0 && flat.length === 0 && grouped.length === 0;

  return (
    <div className="grid grid-cols-1 bg-white md:grid-cols-[26%_minmax(0,1fr)] lg:grid-cols-[27%_minmax(0,1fr)]">
      {/* ===== Editorial left rail ===== */}
      <aside className="relative hidden self-start border-r border-black/[0.05] px-6 py-6 md:sticky md:top-0 md:block">
        {heroImage ? (
          <div
            className="relative mb-4 h-[128px] w-full overflow-hidden rounded-2xl"
            style={{ background: `linear-gradient(160deg, ${accent.tint}, #ffffff)` }}
          >
            <img
              src={heroImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 m-auto h-[76px] w-[76px] object-contain drop-shadow-[0_10px_20px_rgba(15,23,42,0.14)]"
            />
          </div>
        ) : (
          <div
            className="mb-4 h-[128px] w-full rounded-2xl"
            style={{ background: `linear-gradient(160deg, ${accent.tint}, #ffffff)` }}
            aria-hidden="true"
          />
        )}

        <h4 className="text-[25px] font-extrabold leading-[1.05] tracking-[-0.035em] text-foreground">
          {cleanName(hub.name)}
        </h4>

        <p className="mt-1.5 max-w-[26ch] text-[12.5px] leading-[1.45] text-foreground/50">
          Everything you need, organized so you can find it fast.
        </p>

        <Link
          to={categoryHref(hub.slug)}
          onClick={onClose}
          className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground transition-colors hover:text-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Shop all {cleanName(hub.name)}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
        </Link>

        {featured.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/35">
              Popular
            </p>
            <ul className="mt-2 space-y-0">
              {featured.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={categoryHref(hub.slug, item.slug)}
                    onClick={onClose}
                    className="block truncate rounded-md py-1 text-[12.5px] font-medium text-foreground/65 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {cleanName(item.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* ===== Category catalog ===== */}
      <div className="min-w-0 px-4 py-4 md:px-7 md:py-5">
        <div className="sticky top-0 z-10 -mx-4 mb-3 bg-white/95 px-4 pb-3 backdrop-blur md:-mx-7 md:px-7">
          <label htmlFor={`hub-search-${hub.slug}`} className="sr-only">
            Search {cleanName(hub.name)}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/35" strokeWidth={1.9} aria-hidden="true" />
            <input
              ref={searchRef}
              id={`hub-search-${hub.slug}`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                }
              }}
              placeholder={`Search in ${cleanName(hub.name)}...`}
              aria-label={`Search inside ${cleanName(hub.name)}`}
              autoComplete="off"
              className="h-10 w-full rounded-xl border border-black/[0.06] bg-black/[0.025] pl-11 pr-3 text-[13.5px] font-medium text-foreground placeholder:text-foreground/40 transition-colors duration-200 focus:border-sage/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage/15"
            />
          </div>
        </div>

        {nothingMatches && (
          <div className="rounded-xl border border-dashed border-black/[0.08] px-4 py-6 text-center text-[13px] font-medium text-foreground/60">
            No matches for &ldquo;{query}&rdquo;.
          </div>
        )}

        {flat.length > 0 && (
          <div className="mb-4">
            <TileGrid hub={hub} parentSlug={null} tiles={flat} onClose={onClose} />
          </div>
        )}

        {grouped.map(({ section, children }, index) => (
          <section key={section.slug} className={index === 0 && flat.length === 0 ? "" : "mt-4"}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4 border-b border-black/[0.05] pb-1.5">
              <h6 className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/45">
                {cleanName(section.name)}
              </h6>
              <Link
                to={categoryHref(hub.slug, section.slug)}
                onClick={onClose}
                className="group inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-foreground/50 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                View all
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>

            <TileGrid hub={hub} parentSlug={section.slug} tiles={children} onClose={onClose} />
          </section>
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
  const publicTiles = tiles.filter(isPublicNode);

  if (publicTiles.length === 0) return null;
  const accent = accentForHub(hub.slug);
  const isShopByColor = hub.slug.toLowerCase() === "shop-by-color";

  return (
    <ul key={`${hub.slug}-${parentSlug ?? "_"}`} className="grid grid-cols-2 gap-x-2 gap-y-0 md:grid-cols-3 xl:grid-cols-4">
      {publicTiles.map((tile) => {
        // Only a deliberately-mapped, semantically accurate icon renders.
        // Otherwise we fall back to a neutral text monogram.
        const Icon = categoryIcon(tile.slug);
        const monogram = cleanName(tile.name).replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase();
        const href = parentSlug
          ? categoryHref(hub.slug, parentSlug, tile.slug)
          : categoryHref(hub.slug, tile.slug);
        const count = formatCount(tile.descendant_product_count);
        const swatchBg = isShopByColor ? colorSwatchBackground(tile.slug) : null;

        return (
          <li key={tile.slug}>
            <Link
              to={href}
              onClick={onClose}
              style={{
                ["--accent-tint" as any]: accent.tint,
                ["--accent-ink" as any]: accent.ink,
              }}
              className="group/tile flex min-h-[42px] items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors duration-200 hover:bg-black/[0.028] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                style={{ backgroundColor: accent.tint, color: accent.ink }}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors duration-200 group-hover/tile:brightness-[0.97]"
              >
                {swatchBg ? (
                  <span
                    aria-hidden="true"
                    className={`h-5 w-5 rounded-full shadow-sm ${isLightSwatch(tile.slug) ? "ring-1 ring-black/[0.12]" : ""}`}
                    style={{
                      background: swatchBg,
                      boxShadow: isLightSwatch(tile.slug) ? "inset 0 0 0 1px rgba(0,0,0,0.08)" : "inset 0 1px 2px rgba(255,255,255,0.25)",
                    }}
                  />
                ) : Icon ? (
                  <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  <span aria-hidden="true" className="text-[13px] font-semibold leading-none">
                    {monogram || "•"}
                  </span>
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold leading-tight tracking-[-0.005em] text-foreground/85 transition-colors duration-200 group-hover/tile:text-foreground">
                  {cleanName(tile.name)}
                </span>
                {count && (
                  <span className="block text-[10.5px] font-normal leading-tight text-foreground/35 tabular-nums">
                    {count}
                  </span>
                )}
              </span>

              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-foreground/30 opacity-0 transition-all duration-200 group-hover/tile:translate-x-0.5 group-hover/tile:opacity-100"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default GroupedShopNavBar;
