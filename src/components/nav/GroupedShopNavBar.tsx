import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ClipboardList,
  Search,
  Sparkles,
  X,
} from "lucide-react";

import { iconForHub, accentForHub, HUB_NAV_IMAGES, type HubAccent } from "@/lib/nav/hubIcons";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Premium desktop shop navigation.
 *
 * Goals:
 * - Smooth hover/click mega-menu behavior
 * - Better spacing and visual hierarchy
 * - Premium category tiles with icons and count badges
 * - Fixed dropdown positioning so parent wrappers do not clip it
 * - No cheap/default WooCommerce dropdown styling
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 140;
const TRANSITION_MS = 220;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PANEL_MAX_WIDTH = 1320;
const VIEWPORT_PAD = 18;
const PANEL_GAP = 6;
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

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [panelPosition, setPanelPosition] = useState({ left: 16, top: 0, caret: 32 });
  const reducedMotion = usePrefersReducedMotion();

  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const navRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();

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
    const panelWidth = Math.min(PANEL_MAX_WIDTH, viewportWidth - VIEWPORT_PAD * 2);

    let left = rect.left;

    if (left + panelWidth > viewportWidth - VIEWPORT_PAD) {
      left = viewportWidth - VIEWPORT_PAD - panelWidth;
    }

    if (left < VIEWPORT_PAD) {
      left = VIEWPORT_PAD;
    }

    const triggerCenter = rect.left + rect.width / 2;
    const caret = Math.min(Math.max(triggerCenter - left, 28), panelWidth - 28);
    setPanelPosition({ left, top: rect.bottom + PANEL_GAP, caret });
  };

  const openMenu = (slug: string) => {
    clearTimers();
    positionFor(slug);
    setOpenSlug(slug);
  };

  const scheduleOpen = (slug: string) => {
    clearTimers();
    // If a panel is already open, switch instantly for a seamless feel.
    const delay = openSlug ? 0 : OPEN_DELAY;
    openTimer.current = window.setTimeout(() => openMenu(slug), delay);
  };

  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  };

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
    return () => clearTimers();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && openSlug) {
        const slug = openSlug;
        setOpenSlug(null);
        window.setTimeout(() => focusHub(slug), 0);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openSlug]);

  useEffect(() => {
    if (!openSlug) return;

    const handleReposition = () => positionFor(openSlug);
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        positionFor(openSlug);
      });
    };

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [openSlug]);

  useEffect(() => {
    if (!openSlug) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (navRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpenSlug(null);
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [openSlug]);

  return (
    <nav
      ref={navRef}
      aria-label="Shop categories"
      className="relative hidden w-full items-center justify-between gap-3 bg-transparent px-0 py-1 font-sans lg:flex"
      onMouseEnter={clearTimers}
    >
      {/* Soft scrim behind the panel — pointer-events disabled so it never
          interferes with the hover bridge between trigger and panel. Outside
          clicks are handled by the global pointerdown listener. */}
      <div
        aria-hidden="true"
        style={{
          opacity: openSlug ? 1 : 0,
          transition: `opacity ${TRANSITION_MS}ms ${EASE}`,
        }}
        className="pointer-events-none fixed inset-x-0 bottom-0 top-0 z-[9990] bg-foreground/[0.14]"
      />

      <ul
        role="menubar"
        aria-label="Shop categories"
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scroll-smooth snap-x snap-mandatory py-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap lg:overflow-visible lg:snap-none lg:gap-1"
      >
        {loading && hubs.length === 0 && <NavStatusItem label="Loading catalog..." />}

        {!loading && hubs.length === 0 && (
          <NavStatusItem label={error ?? "Catalog coming soon"} />
        )}

        {hubs.map((hub) => (
          <HubTrigger
            key={hub.slug}
            hub={hub}
            index={hubs.indexOf(hub)}
            isOpen={openSlug === hub.slug}
            panelId={panelId}
            setRef={(element) => {
              if (element) triggerRefs.current.set(hub.slug, element);
              else triggerRefs.current.delete(hub.slug);
            }}
            onMouseEnter={() => scheduleOpen(hub.slug)}
            onMouseLeave={scheduleClose}
            onFocus={() => scheduleOpen(hub.slug)}
            onKeyDown={(e) => handleTriggerKey(e, hub.slug)}
            onClick={() => {
              if (openSlug === hub.slug) setOpenSlug(null);
              else openMenu(hub.slug);
            }}
          />
        ))}
      </ul>

      <div className="mx-1 hidden h-6 w-px bg-black/[0.06] lg:block" aria-hidden="true" />

      <StudioLinks />

      <HubPanel
        hub={openHub}
        isOpen={Boolean(openHub)}
        position={panelPosition}
        panelId={panelId}
        panelRef={panelRef}
        reducedMotion={reducedMotion}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpenSlug(null)}
      />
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

function HubTrigger({
  hub,
  isOpen,
  index,
  panelId,
  setRef,
  onMouseEnter,
  onMouseLeave,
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
  onMouseLeave: () => void;
  onFocus: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onClick: () => void;
}) {
  const hasChildren = hub.children.some(isPublicNode);
  const Icon = iconForHub(hub.slug);
  const imageOverride = HUB_NAV_IMAGES[hub.slug.toLowerCase()];
  const decodedName = cleanName(hub.name);
  const accent: HubAccent = accentForHub(hub.slug, index);

  return (
    <li className="flex shrink-0 snap-start" role="none">
      <button
        ref={setRef}
        type="button"
        role="menuitem"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        onClick={onClick}
        aria-expanded={isOpen}
        aria-haspopup={hasChildren ? "menu" : undefined}
        aria-controls={hasChildren ? panelId : undefined}
        aria-label={`Open ${decodedName} menu`}
        style={{
          backgroundColor: isOpen ? accent.tint : undefined,
          color: isOpen ? accent.ink : undefined,
          boxShadow: isOpen ? `inset 0 0 0 1px ${accent.ring}` : undefined,
        }}
        className={`group relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12.5px] font-semibold tracking-[-0.005em] transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          isOpen ? "" : "text-foreground/75 hover:-translate-y-0.5 hover:text-foreground"
        }`}
      >
        <span
          style={{ backgroundColor: imageOverride ? "transparent" : accent.dot, color: "#ffffff" }}
          className={`grid h-5 w-5 place-items-center rounded-full transition-transform duration-200 group-hover:scale-110 ${
            imageOverride ? "" : "shadow-[0_2px_6px_-2px_rgba(15,23,42,0.35)]"
          }`}
        >
          {imageOverride ? (
            <img
              src={imageOverride}
              alt=""
              aria-hidden="true"
              className="h-5 w-5 object-contain"
            />
          ) : (
            <Icon className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
          )}
        </span>

        <span>{decodedName}</span>

        {hasChildren && (
          <ChevronDown
            className={`h-2.5 w-2.5 opacity-40 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            strokeWidth={2.5}
            aria-hidden="true"
          />
        )}
      </button>
    </li>
  );
}

function StudioLinks() {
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

function HubPanel({
  hub,
  isOpen,
  position,
  panelId,
  panelRef,
  reducedMotion,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: {
  hub: LiveWooNode | null;
  isOpen: boolean;
  position: { left: number; top: number; caret: number };
  panelId: string;
  panelRef: React.MutableRefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  // Keep the panel mounted at all times so switching hubs cross-fades content
  // instead of remounting the subtree. Track the last non-null hub so the
  // outgoing content stays visible during the close transition.
  const [displayedHub, setDisplayedHub] = useState<LiveWooNode | null>(hub);
  const [contentVisible, setContentVisible] = useState(false);
  const swapTimer = useRef<number | null>(null);

  useEffect(() => {
    if (swapTimer.current) window.clearTimeout(swapTimer.current);
    if (!hub) {
      // Menu closing — keep displayed content for the fade-out.
      return;
    }
    if (!displayedHub || displayedHub.slug === hub.slug) {
      setDisplayedHub(hub);
      setContentVisible(true);
      return;
    }
    if (reducedMotion) {
      setDisplayedHub(hub);
      setContentVisible(true);
      return;
    }
    // Cross-fade: fade out current, swap, fade back in.
    setContentVisible(false);
    swapTimer.current = window.setTimeout(() => {
      setDisplayedHub(hub);
      setContentVisible(true);
    }, 120);
    return () => {
      if (swapTimer.current) window.clearTimeout(swapTimer.current);
    };
  }, [hub, displayedHub, reducedMotion]);

  useEffect(() => {
    if (isOpen) setContentVisible(true);
  }, [isOpen]);

  return (
    <div
      ref={panelRef}
      id={panelId}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-hidden={!isOpen}
      aria-label={displayedHub ? cleanName(displayedHub.name) : undefined}
      style={{
        top: position.top,
        left: position.left,
        width: `min(${PANEL_MAX_WIDTH}px, calc(100vw - ${VIEWPORT_PAD * 2}px))`,
        maxHeight: `calc(100vh - ${position.top + 24}px)`,
        transition: reducedMotion
          ? "none"
          : `opacity ${TRANSITION_MS}ms ${EASE}, transform ${TRANSITION_MS}ms ${EASE}, visibility ${TRANSITION_MS}ms`,
        transformOrigin: `${position.caret}px top`,
        opacity: isOpen ? 1 : 0,
        transform: isOpen || reducedMotion ? "translateY(0)" : "translateY(-8px)",
        pointerEvents: isOpen ? "auto" : "none",
        visibility: isOpen ? "visible" : "hidden",
        willChange: isOpen ? "opacity, transform" : undefined,
      }}
      className="fixed z-[9999] flex min-h-[420px] flex-col overflow-hidden rounded-[2rem] border border-black/[0.06] bg-white shadow-[0_34px_90px_-36px_rgba(15,23,42,0.38),0_10px_30px_-18px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.025]"
    >
      {/* Invisible hover bridge that fills the gap between the trigger row and
          the panel. Only receives pointer events while open so diagonal cursor
          moves keep the panel active. */}
      {isOpen && (
        <span
          aria-hidden="true"
          className="absolute -top-3 left-0 right-0 h-3"
          style={{ pointerEvents: "auto" }}
        />
      )}

      {/* Caret pointing to active trigger */}
      <span
        aria-hidden="true"
        style={{
          transform: `translateX(${position.caret - 7}px) rotate(45deg)`,
          transition: reducedMotion ? "none" : `transform ${TRANSITION_MS}ms ${EASE}`,
        }}
        className="pointer-events-none absolute -top-[7px] left-0 h-3.5 w-3.5 rounded-[3px] border-l border-t border-black/[0.06] bg-white"
      />
      {displayedHub && (
        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
          style={{
            opacity: contentVisible ? 1 : 0,
            transition: reducedMotion ? "none" : `opacity 140ms ${EASE}`,
          }}
        >
          <HubPanelBody hub={displayedHub} onClose={onClose} />
        </div>
      )}
    </div>
  );
}

function HubPanelBody({ hub, onClose }: { hub: LiveWooNode; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery("");
    const t = window.setTimeout(() => searchRef.current?.focus(), 80);
    return () => window.clearTimeout(t);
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
  const nothingMatches = q.length > 0 && flat.length === 0 && grouped.length === 0;

  return (
    <div className="grid grid-cols-1 overflow-visible rounded-[2rem] bg-white md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="relative hidden border-r border-black/[0.06] bg-gradient-to-b from-sage-soft/30 via-white to-white px-7 py-7 md:block">
        <div className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full bg-sage/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-12 h-44 w-44 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-foreground/50 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            Shop by category
          </div>

          <h4 className="text-[28px] font-black leading-none tracking-[-0.045em] text-foreground">
            {cleanName(hub.name)}
          </h4>

          <p className="mt-3 text-[13px] leading-5 text-foreground/58">
            Find the right products faster with clean categories and quick links.
          </p>

          <Link
            to={categoryHref(hub.slug)}
            onClick={onClose}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_12px_26px_-18px_rgba(15,23,42,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-foreground/92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Shop all {cleanName(hub.name)}
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
          </Link>

          {featured.length > 0 && (
            <div className="mt-7 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-foreground/42">
                Popular sections
              </p>

              <div className="space-y-1.5">
                {featured.map((item) => {
                  const Icon = subcategoryIcon(hub.slug, item.slug);
                  const count = formatCount(item.descendant_product_count);

                  return (
                    <Link
                      key={item.slug}
                      to={categoryHref(hub.slug, item.slug)}
                      onClick={onClose}
                      className="group flex items-center gap-2.5 rounded-2xl border border-transparent bg-white/70 px-3 py-2.5 text-[12.5px] font-bold text-foreground/72 shadow-sm transition-all duration-200 hover:border-sage/15 hover:bg-white hover:text-foreground hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sage-soft/65 text-sage transition-colors duration-200 group-hover:bg-sage group-hover:text-white">
                        <Icon className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{cleanName(item.name)}</span>
                      {count && <span className="text-[11px] text-foreground/38 tabular-nums">{count}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>

      <div className="min-w-0 px-5 py-5 md:px-7 md:py-7">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-foreground/38">
              Browse
            </p>
            <h5 className="mt-1 text-[15px] font-black tracking-[-0.02em] text-foreground">
              Categories and subcategories
            </h5>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.06] bg-white text-foreground/70 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/[0.035] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick search */}
        <div className="mb-5">
          <label htmlFor={`hub-search-${hub.slug}`} className="sr-only">
            Search {cleanName(hub.name)}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" aria-hidden="true" />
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
              placeholder={`Search ${cleanName(hub.name)}…`}
              aria-label={`Search inside ${cleanName(hub.name)}`}
              autoComplete="off"
              className="h-10 w-full rounded-2xl border border-black/[0.06] bg-white pl-10 pr-3 text-[13px] font-semibold text-foreground placeholder:text-foreground/40 shadow-sm transition-all duration-200 focus:border-sage/40 focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
          </div>
        </div>

        {nothingMatches && (
          <div className="rounded-2xl border border-dashed border-black/[0.08] bg-black/[0.015] px-4 py-6 text-center text-[13px] font-semibold text-foreground/70">
            No matches for &ldquo;{query}&rdquo;.
          </div>
        )}

        {flat.length > 0 && (
          <div className="mb-7">
            <TileGrid hub={hub} parentSlug={null} tiles={flat} onClose={onClose} />
          </div>
        )}

        {grouped.map(({ section, children }, index) => {
          const count = formatCount(section.descendant_product_count);

          return (
            <section key={section.slug} className={index === 0 && flat.length === 0 ? "" : "mt-7"}>
              <div className="mb-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h6 className="truncate text-[12px] font-black uppercase tracking-[0.14em] text-foreground/52">
                    {cleanName(section.name)}
                  </h6>
                  {count && (
                    <p className="mt-0.5 text-[11.5px] font-semibold text-foreground/35">
                      {count} products
                    </p>
                  )}
                </div>

                <Link
                  to={categoryHref(hub.slug, section.slug)}
                  onClick={onClose}
                  className="group inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold text-foreground/58 transition-all duration-200 hover:bg-sage-soft/45 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>

              <TileGrid hub={hub} parentSlug={section.slug} tiles={children} onClose={onClose} />
            </section>
          );
        })}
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

  return (
    <ul key={`${hub.slug}-${parentSlug ?? "_"}`} className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {publicTiles.map((tile) => {
        const Icon = subcategoryIcon(parentSlug ?? hub.slug, tile.slug);
        const href = parentSlug
          ? categoryHref(hub.slug, parentSlug, tile.slug)
          : categoryHref(hub.slug, tile.slug);
        const count = formatCount(tile.descendant_product_count);

        return (
          <li
            key={tile.slug}
            className="animate-fade-in opacity-0 [animation-fill-mode:forwards]"
            style={{ animationDelay: `${Math.min(publicTiles.indexOf(tile), 12) * 22}ms` }}
          >
            <Link
              to={href}
              onClick={onClose}
              style={{
                ["--accent-tint" as any]: accent.tint,
                ["--accent-ring" as any]: accent.ring,
              }}
              className="group/tile relative flex min-h-[4.25rem] items-center gap-3 overflow-hidden rounded-2xl border border-black/[0.045] bg-white px-3 py-3 shadow-[0_8px_20px_-18px_rgba(15,23,42,0.45)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-ring)] hover:bg-[var(--accent-tint)] hover:shadow-[0_18px_34px_-22px_rgba(15,23,42,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover/tile:left-[120%] group-hover/tile:opacity-100"
              />
              <span
                style={{ backgroundColor: accent.tint, color: accent.ink }}
                className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl transition-all duration-300 group-hover/tile:scale-110 group-hover/tile:rotate-[-4deg] group-hover/tile:shadow-md"
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={2.2} aria-hidden="true" />
              </span>

              <span className="relative min-w-0 flex-1">
                <span className="block text-[13px] font-extrabold leading-4 tracking-[-0.01em] text-foreground line-clamp-2">
                  {cleanName(tile.name)}
                </span>
                {count && (
                  <span className="mt-1 block text-[11.5px] font-semibold text-foreground/38 tabular-nums">
                    {count} items
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default GroupedShopNavBar;
