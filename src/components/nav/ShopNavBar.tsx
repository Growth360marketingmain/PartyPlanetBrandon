import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type SVGProps,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  PartyPopper,
  Cake,
  Ghost,
  Snowflake,
  Gift,
  Heart,
  Truck,
  type LucideIcon,
} from "lucide-react";
import BalloonIcon from "@/components/nav/icons/BalloonIcon";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import { type Category, categoryHref, pinnedChildren } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import balloonsImg from "@/assets/mega-menu/v3/balloons.jpg";
import balloonBouquetsImg from "@/assets/mega-menu/v3/balloon-bouquets.jpg";
import birthdayImg from "@/assets/mega-menu/v3/birthday.jpg";
import graduationImg from "@/assets/mega-menu/v3/graduation.jpg";
import seasonalImg from "@/assets/mega-menu/v3/seasonal-holiday.jpg";
import partyImg from "@/assets/mega-menu/v3/party-supplies.jpg";
import costumesImg from "@/assets/mega-menu/v3/costumes.jpg";
import themesImg from "@/assets/mega-menu/v3/themes-occasions.jpg";

/**
 * Premium horizontal mega-nav.
 * - Panel anchors to the hovered category trigger (smart-clamped to viewport).
 * - Persistent panel container; inner content cross-fades between categories.
 * - Subcategory tiles use branded Lucide icon chips (no emoji).
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 160;
const TILE_LIMIT = 12;
const PANEL_MAX_WIDTH = 980;
const VIEWPORT_PAD = 16;

type AnyIcon =
  | LucideIcon
  | ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;

type CatTheme = {
  icon: AnyIcon;
  image: string;
  eyebrow: string;
  title: string;
  cta: string;
  href: string;
  /** Tailwind gradient classes for the playful hero card background. */
  heroGradient: string;
  /** Soft sticker color behind the hero image cut-out. */
  heroSticker: string;
  /** Eyebrow pill — bright sticker style (bg + text). */
  pillBg: string;
  pillText: string;
  /** Top accent bar color (matches hero). */
  accentBar: string;
  /** Nav-strip icon color (over green bar). */
  navIconClass: string;
  /** Hover accent color used by tile chips & CTAs. */
  hoverAccent: string;
};

const THEME: Record<string, CatTheme> = {
  balloons: {
    icon: BalloonIcon, image: balloonsImg, eyebrow: "Pop, pop, hooray", title: "Custom balloon bouquets",
    cta: "Build a bouquet", href: "/shop/balloons/bouquets",
    heroGradient: "from-rose-400 via-pink-500 to-fuchsia-500",
    heroSticker: "bg-rose-100",
    pillBg: "bg-yellow-300", pillText: "text-rose-900",
    accentBar: "bg-rose-500", navIconClass: "text-background/95",
    hoverAccent: "text-rose-600",
  },
  "balloon-bouquets": {
    icon: Gift, image: balloonBouquetsImg, eyebrow: "Ready to gift", title: "Pre-made balloon bouquets",
    cta: "Shop bouquets", href: "/shop/balloon-bouquets",
    heroGradient: "from-fuchsia-400 via-pink-500 to-rose-500",
    heroSticker: "bg-fuchsia-50",
    pillBg: "bg-yellow-300", pillText: "text-fuchsia-900",
    accentBar: "bg-fuchsia-500", navIconClass: "text-background/95",
    hoverAccent: "text-fuchsia-600",
  },
  birthday: {
    icon: Cake, image: birthdayImg, eyebrow: "Make a wish",  title: "Themed birthday kits",
    cta: "Shop themes", href: "/shop/birthday",
    heroGradient: "from-amber-300 via-orange-400 to-rose-400",
    heroSticker: "bg-amber-50",
    pillBg: "bg-fuchsia-400", pillText: "text-white",
    accentBar: "bg-amber-400", navIconClass: "text-background/95",
    hoverAccent: "text-orange-600",
  },
  graduation: {
    icon: PartyPopper, image: graduationImg, eyebrow: "Cap & gown", title: "Celebrate the grad",
    cta: "Shop graduation", href: "/shop/graduation",
    heroGradient: "from-amber-400 via-yellow-400 to-orange-400",
    heroSticker: "bg-amber-50",
    pillBg: "bg-foreground", pillText: "text-yellow-300",
    accentBar: "bg-amber-400", navIconClass: "text-background/95",
    hoverAccent: "text-amber-600",
  },
  costumes: {
    icon: Ghost, image: costumesImg, eyebrow: "Dress to impress", title: "Halloween & dress-up",
    cta: "Find your look", href: "/shop/costumes",
    heroGradient: "from-violet-500 via-purple-500 to-fuchsia-500",
    heroSticker: "bg-violet-100",
    pillBg: "bg-lime-300", pillText: "text-violet-900",
    accentBar: "bg-violet-500", navIconClass: "text-background/95",
    hoverAccent: "text-violet-600",
  },
  "seasonal-holiday": {
    icon: Snowflake, image: seasonalImg, eyebrow: "In season now", title: "Holiday décor & supplies",
    cta: "Shop seasonal", href: "/shop/seasonal-holiday",
    heroGradient: "from-sky-400 via-cyan-400 to-teal-400",
    heroSticker: "bg-sky-50",
    pillBg: "bg-rose-400", pillText: "text-white",
    accentBar: "bg-sky-500", navIconClass: "text-background/95",
    hoverAccent: "text-sky-600",
  },
  "party-supplies": {
    icon: PartyPopper, image: partyImg, eyebrow: "Party essentials", title: "Tableware, favors & décor",
    cta: "Shop supplies", href: "/shop/party-supplies",
    heroGradient: "from-orange-400 via-rose-400 to-pink-500",
    heroSticker: "bg-orange-50",
    pillBg: "bg-cyan-300", pillText: "text-orange-900",
    accentBar: "bg-orange-500", navIconClass: "text-background/95",
    hoverAccent: "text-orange-600",
  },
  "themes-occasions": {
    icon: Heart, image: themesImg, eyebrow: "Big day energy", title: "Showers, sports & more",
    cta: "Browse occasions", href: "/shop/themes-occasions",
    heroGradient: "from-pink-400 via-rose-400 to-red-400",
    heroSticker: "bg-pink-50",
    pillBg: "bg-amber-300", pillText: "text-pink-900",
    accentBar: "bg-pink-500", navIconClass: "text-background/95",
    hoverAccent: "text-pink-600",
  },
};

const FALLBACK_THEME: CatTheme = {
  icon: Gift, image: partyImg, eyebrow: "Shop the fun", title: "Shop the collection",
  cta: "Explore", href: "/shop",
  heroGradient: "from-rose-400 via-pink-500 to-fuchsia-500",
  heroSticker: "bg-rose-100",
  pillBg: "bg-yellow-300", pillText: "text-rose-900",
  accentBar: "bg-rose-500", navIconClass: "text-background/95",
  hoverAccent: "text-rose-600",
};

/** Candy chip palette — rotated across tiles for fun rainbow accents. */
const TILE_CHIPS = [
  { bg: "bg-rose-50",    text: "text-rose-600",   hoverBg: "group-hover:bg-rose-500",   hoverRing: "group-hover:ring-rose-300/70",   restShadow: "shadow-[0_8px_20px_-8px_rgba(244,63,94,0.20)]",  shadow: "group-hover:shadow-[0_14px_28px_-8px_rgba(244,63,94,0.45)]" },
  { bg: "bg-amber-50",   text: "text-amber-600",  hoverBg: "group-hover:bg-amber-500",  hoverRing: "group-hover:ring-amber-300/70",  restShadow: "shadow-[0_8px_20px_-8px_rgba(245,158,11,0.20)]", shadow: "group-hover:shadow-[0_14px_28px_-8px_rgba(245,158,11,0.45)]" },
  { bg: "bg-sky-50",     text: "text-sky-600",    hoverBg: "group-hover:bg-sky-500",    hoverRing: "group-hover:ring-sky-300/70",    restShadow: "shadow-[0_8px_20px_-8px_rgba(14,165,233,0.20)]", shadow: "group-hover:shadow-[0_14px_28px_-8px_rgba(14,165,233,0.45)]" },
  { bg: "bg-violet-50",  text: "text-violet-600", hoverBg: "group-hover:bg-violet-500", hoverRing: "group-hover:ring-violet-300/70", restShadow: "shadow-[0_8px_20px_-8px_rgba(139,92,246,0.20)]", shadow: "group-hover:shadow-[0_14px_28px_-8px_rgba(139,92,246,0.45)]" },
  { bg: "bg-emerald-50", text: "text-emerald-600",hoverBg: "group-hover:bg-emerald-500",hoverRing: "group-hover:ring-emerald-300/70",restShadow: "shadow-[0_8px_20px_-8px_rgba(16,185,129,0.20)]", shadow: "group-hover:shadow-[0_14px_28px_-8px_rgba(16,185,129,0.45)]" },
  { bg: "bg-pink-50",    text: "text-pink-600",   hoverBg: "group-hover:bg-pink-500",   hoverRing: "group-hover:ring-pink-300/70",   restShadow: "shadow-[0_8px_20px_-8px_rgba(236,72,153,0.20)]", shadow: "group-hover:shadow-[0_14px_28px_-8px_rgba(236,72,153,0.45)]" },
];

export const ShopNavBar = () => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [anchorLeft, setAnchorLeft] = useState<number>(0);
  const [openedByKeyboard, setOpenedByKeyboard] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggersRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const panelRef = useRef<HTMLDivElement | null>(null);
  const { catalog } = useHydratedCatalog();

  const PANEL_ID = "shop-mega-panel";
  const triggerId = (slug: string) => `shop-trigger-${slug}`;

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const positionForSlug = (slug: string) => {
    const el = triggersRef.current.get(slug);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const panelW = Math.min(PANEL_MAX_WIDTH, vw - VIEWPORT_PAD * 2);
    let left = rect.left;
    if (left + panelW > vw - VIEWPORT_PAD) left = vw - VIEWPORT_PAD - panelW;
    if (left < VIEWPORT_PAD) left = VIEWPORT_PAD;
    setAnchorLeft(left);
  };

  const scheduleOpen = (slug: string, opts?: { keyboard?: boolean }) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      positionForSlug(slug);
      setOpenSlug(slug);
      setOpenedByKeyboard(!!opts?.keyboard);
    }, OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  };

  const openImmediate = (slug: string, opts?: { keyboard?: boolean }) => {
    clearTimers();
    positionForSlug(slug);
    setOpenSlug(slug);
    setOpenedByKeyboard(!!opts?.keyboard);
  };

  const closeAndReturnFocus = () => {
    const slug = openSlug;
    clearTimers();
    setOpenSlug(null);
    setOpenedByKeyboard(false);
    if (slug) {
      const el = triggersRef.current.get(slug);
      el?.focus();
    }
  };

  // Move focus across top-level triggers.
  const focusSiblingTrigger = (slug: string, dir: 1 | -1) => {
    const idx = catalog.findIndex((c) => c.slug === slug);
    if (idx === -1) return;
    const next = (idx + dir + catalog.length) % catalog.length;
    const nextSlug = catalog[next]?.slug;
    if (!nextSlug) return;
    const el = triggersRef.current.get(nextSlug);
    el?.focus();
    // If a menu was already open, hop to the new one
    if (openSlug) openImmediate(nextSlug, { keyboard: true });
  };

  // After keyboard-open, move focus into the first tile.
  useEffect(() => {
    if (!openSlug || !openedByKeyboard) return;
    const id = window.requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>("[data-mega-tile]");
      first?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [openSlug, openedByKeyboard]);

  // Reposition on resize while open.
  useEffect(() => {
    if (!openSlug) return;
    const onResize = () => positionForSlug(openSlug);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSlug]);

  useEffect(() => clearTimers, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openSlug) {
        e.preventDefault();
        closeAndReturnFocus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSlug]);

  // Preload all hero images so switching categories cross-fades instantly.
  const preloadedRef = useRef(false);
  const preloadAll = () => {
    if (preloadedRef.current) return;
    preloadedRef.current = true;
    Object.values(THEME).forEach((t) => {
      const img = new Image();
      img.decoding = "async";
      img.src = t.image;
    });
  };
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(preloadAll);
    else window.setTimeout(preloadAll, 200);
  }, []);

  const registerTrigger = (slug: string) => (el: HTMLButtonElement | null) => {
    if (el) triggersRef.current.set(slug, el);
    else triggersRef.current.delete(slug);
  };

  return (
    <nav
      aria-label="Shop categories"
      className="flex items-stretch h-full"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex items-stretch gap-0.5" role="menubar" aria-label="Shop categories">
        {catalog.map((cat) => (
          <li key={cat.slug} className="flex" role="none">
            <CategoryTrigger
              cat={cat}
              isOpen={openSlug === cat.slug}
              triggerId={triggerId(cat.slug)}
              panelId={PANEL_ID}
              triggerRef={registerTrigger(cat.slug)}
              onEnter={() => { preloadAll(); scheduleOpen(cat.slug); }}
              onFocus={() => { preloadAll(); }}
              onClick={() => {
                if (openSlug === cat.slug) {
                  setOpenSlug(null);
                  setOpenedByKeyboard(false);
                } else {
                  openImmediate(cat.slug);
                }
              }}
              onKeyNav={(e) => {
                switch (e.key) {
                  case "ArrowRight":
                    e.preventDefault();
                    focusSiblingTrigger(cat.slug, 1);
                    break;
                  case "ArrowLeft":
                    e.preventDefault();
                    focusSiblingTrigger(cat.slug, -1);
                    break;
                  case "ArrowDown":
                  case "Enter":
                  case " ":
                    if ((cat.children?.length ?? 0) > 0) {
                      e.preventDefault();
                      openImmediate(cat.slug, { keyboard: true });
                    }
                    break;
                  case "Escape":
                    if (openSlug === cat.slug) {
                      e.preventDefault();
                      setOpenSlug(null);
                      setOpenedByKeyboard(false);
                    }
                    break;
                }
              }}
            />
          </li>
        ))}
      </ul>

      <CategoryPanel
        ref={panelRef}
        panelId={PANEL_ID}
        labelledById={openSlug ? triggerId(openSlug) : undefined}
        slug={openSlug}
        anchorLeft={anchorLeft}
        catalog={catalog}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpenSlug(null)}
        onRequestCloseAndReturnFocus={closeAndReturnFocus}
        onArrowUpFromTopRow={() => {
          const slug = openSlug;
          if (!slug) return;
          triggersRef.current.get(slug)?.focus();
        }}
      />
    </nav>
  );
};

function CategoryTrigger({
  cat, isOpen, onEnter, onFocus, onClick, triggerRef, triggerId, panelId, onKeyNav,
}: {
  cat: Category;
  isOpen: boolean;
  onEnter: () => void;
  onFocus: () => void;
  onClick: () => void;
  triggerRef: (el: HTMLButtonElement | null) => void;
  triggerId: string;
  panelId: string;
  onKeyNav: (e: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  const Theme = THEME[cat.slug] ?? FALLBACK_THEME;
  const Icon = Theme.icon;
  const hasChildren = (cat.children?.length ?? 0) > 0;
  return (
    <button
      ref={triggerRef}
      id={triggerId}
      type="button"
      data-cat-trigger={cat.slug}
      role="menuitem"
      onMouseEnter={onEnter}
      onFocus={onFocus}
      onClick={onClick}
      onKeyDown={onKeyNav}
      aria-expanded={isOpen}
      aria-haspopup={hasChildren ? "true" : undefined}
      aria-controls={hasChildren ? panelId : undefined}
      aria-label={hasChildren ? `${cat.name} — open menu` : cat.name}
      className={`relative inline-flex h-12 items-center gap-1.5 px-3.5 text-[13px] font-semibold tracking-tight transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-party-green-deep focus-visible:ring-background ${
        isOpen
          ? "text-background bg-party-green-deep"
          : "text-background/95 hover:bg-party-green-deep/60 hover:text-background"
      }`}
    >
      <Icon className={`h-4 w-4 ${Theme.navIconClass} drop-shadow-[0_1px_0_rgba(0,0,0,0.25)]`} aria-hidden strokeWidth={2.25} />
      <span className="whitespace-nowrap">{cat.name}</span>
      {(cat.children?.length ?? 0) > 0 && (
        <ChevronDown
          className={`h-3.5 w-3.5 opacity-70 transition-transform duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "rotate-180 opacity-100" : ""}`}
          aria-hidden
        />
      )}
      {isOpen && (
        <span
          aria-hidden
          className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-background/95 animate-[underlineIn_320ms_cubic-bezier(0.16,1,0.3,1)_forwards] origin-left"
        />
      )}
    </button>
  );
}

const CategoryPanel = forwardRef<HTMLDivElement, {
  slug: string | null;
  anchorLeft: number;
  catalog: Category[];
  panelId: string;
  labelledById?: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
  onRequestCloseAndReturnFocus: () => void;
  onArrowUpFromTopRow: () => void;
}>(function CategoryPanel(
  { slug, anchorLeft, catalog, panelId, labelledById, onMouseEnter, onMouseLeave, onClose, onRequestCloseAndReturnFocus, onArrowUpFromTopRow },
  ref,
) {
  const isOpen = !!slug;
  // Keep last-known slug while closing so the cross-fade out has content.
  const [renderedSlug, setRenderedSlug] = useState<string | null>(slug);
  useEffect(() => {
    if (slug) setRenderedSlug(slug);
  }, [slug]);

  const [topPx, setTopPx] = useState<number>(0);
  useLayoutEffect(() => {
    const header = document.querySelector("header");
    const rect = header?.getBoundingClientRect();
    if (rect) setTopPx(rect.bottom + 6);
  }, [isOpen, anchorLeft]);

  const cat = catalog.find((c) => c.slug === renderedSlug) ?? null;
  const theme = (renderedSlug && THEME[renderedSlug]) || FALLBACK_THEME;

  return (
    <div
      ref={ref}
      id={panelId}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="menu"
      aria-hidden={!isOpen}
      aria-labelledby={labelledById}
      aria-label={!labelledById && cat ? `${cat.name} categories` : undefined}
      style={{
        top: topPx,
        left: anchorLeft,
        width: `min(${PANEL_MAX_WIDTH}px, calc(100vw - ${VIEWPORT_PAD * 2}px))`,
        transitionProperty: "opacity, transform",
        transitionDuration: "360ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen
          ? "translateY(0) scale(1)"
          : "translateY(-6px) scale(0.985)",
        pointerEvents: isOpen ? "auto" : "none",
        willChange: "opacity, transform",
      }}
      className="fixed z-40 overflow-hidden rounded-[20px] border border-header-border/70 bg-card text-foreground shadow-[0_30px_80px_-28px_hsl(var(--party-green-deep)/0.35),0_4px_14px_-6px_hsl(var(--party-green-deep)/0.15)] ring-1 ring-foreground/[0.04]"
    >
      {/* Hairline emerald accent */}
      <span aria-hidden className="block h-[2px] w-full bg-gradient-to-r from-sage via-party-green to-sage" />

      {/* Inner content keyed by slug = cross-fade on switch */}
      <PanelContent
        key={renderedSlug ?? "empty"}
        slug={renderedSlug}
        cat={cat}
        theme={theme}
        onClose={onClose}
        onRequestCloseAndReturnFocus={onRequestCloseAndReturnFocus}
        onArrowUpFromTopRow={onArrowUpFromTopRow}
      />
    </div>
  );
});

function PanelContent({
  slug, cat, theme, onClose, onRequestCloseAndReturnFocus, onArrowUpFromTopRow,
}: {
  slug: string | null;
  cat: Category | null;
  theme: CatTheme;
  onClose: () => void;
  onRequestCloseAndReturnFocus: () => void;
  onArrowUpFromTopRow: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const Icon = theme.icon;

  const tiles = useMemo(() => {
    if (!cat) return [] as Category[];
    const pinned = pinnedChildren(cat);
    const source = pinned.length ? pinned : cat.children ?? [];
    return source.slice(0, TILE_LIMIT);
  }, [cat]);

  const totalChildren = cat?.children?.length ?? 0;
  const hiddenCount = Math.max(0, totalChildren - tiles.length);
  const hasChildren = totalChildren > 0;

  if (!cat || !slug) return null;

  return (
    <div
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateY(0)" : "translateY(4px)",
        transition: "opacity 320ms cubic-bezier(0.16,1,0.3,1), transform 320ms cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {hasChildren ? (
        <PremiumPanel
          cat={cat}
          slug={slug}
          theme={theme}
          tiles={tiles}
          hiddenCount={hiddenCount}
          totalChildren={totalChildren}
          onClose={onClose}
          onRequestCloseAndReturnFocus={onRequestCloseAndReturnFocus}
          onArrowUpFromTopRow={onArrowUpFromTopRow}
        />
      ) : (
        // No-children fallback (Custom Printing)
        <div className="grid grid-cols-[360px_1fr]">
          <div className="p-5">
            <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/5 shadow-[0_20px_40px_-20px_rgba(20,30,50,0.4)]">
              <img src={theme.image} alt={theme.title} loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-foreground/10" />
            </div>
          </div>
          <div className="relative flex flex-col justify-center p-8">
            <p className={`inline-flex w-fit items-center gap-1.5 rounded-full ${theme.pillBg} ${theme.pillText} px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.14em] shadow-[0_4px_0_rgba(0,0,0,0.08)] -rotate-2`}>
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} /> {cat.name}
            </p>
            <h4 className="mt-4 font-display text-[28px] font-extrabold leading-tight text-foreground">
              Make it personal.
            </h4>
            <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-foreground/65">
              {cat.hint ?? `Browse all ${cat.name}.`} Upload artwork or work with our team to design something one-of-a-kind.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to={categoryHref(cat.slug)}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-background transition-colors hover:bg-party-green"
              >
                Start a custom order <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="tel:8133247325"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-background px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground/40"
              >
                Call 813-324-7325
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col items-center justify-between gap-3 border-t border-header-border/60 bg-muted px-6 py-3 sm:flex-row">
        <p className="inline-flex items-center gap-2 text-[12px] text-foreground/65">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
          Same-day balloon delivery across <span className="font-semibold text-foreground">Tampa Bay</span>
        </p>
        <Link
          to="/shop"
          onClick={onClose}
          className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-background transition-all duration-300 hover:bg-party-green"
        >
          Shop all products
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

export default ShopNavBar;

/* ------------------------------------------------------------------ */
/* Premium "split-tier" panel — editorial featured · typographic       */
/* category lists · editorial story rail. Inspired by Williams-Sonoma. */
/* ------------------------------------------------------------------ */
function PremiumPanel({
  cat, slug, theme, tiles, hiddenCount, totalChildren, onClose,
  onRequestCloseAndReturnFocus, onArrowUpFromTopRow,
}: {
  cat: Category;
  slug: string;
  theme: CatTheme;
  tiles: Category[];
  hiddenCount: number;
  totalChildren: number;
  onClose: () => void;
  onRequestCloseAndReturnFocus: () => void;
  onArrowUpFromTopRow: () => void;
}) {
  const gridRef = useRef<HTMLUListElement | null>(null);
  const COLS = 3;

  const focusTileAt = (index: number) => {
    const tilesEls = gridRef.current?.querySelectorAll<HTMLElement>("[data-mega-tile]");
    if (!tilesEls || tilesEls.length === 0) return;
    const clamped = Math.max(0, Math.min(index, tilesEls.length - 1));
    tilesEls[clamped]?.focus();
  };

  const handleGridKey = (e: ReactKeyboardEvent<HTMLUListElement>) => {
    const target = e.target as HTMLElement;
    const tilesEls = Array.from(
      gridRef.current?.querySelectorAll<HTMLElement>("[data-mega-tile]") ?? [],
    );
    const idx = tilesEls.indexOf(target);
    if (idx === -1) return;

    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        focusTileAt((idx + 1) % tilesEls.length);
        break;
      case "ArrowLeft":
        e.preventDefault();
        focusTileAt((idx - 1 + tilesEls.length) % tilesEls.length);
        break;
      case "ArrowDown": {
        e.preventDefault();
        const next = idx + COLS;
        if (next < tilesEls.length) focusTileAt(next);
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        const prev = idx - COLS;
        if (prev >= 0) focusTileAt(prev);
        else onArrowUpFromTopRow();
        break;
      }
      case "Home":
        e.preventDefault();
        focusTileAt(0);
        break;
      case "End":
        e.preventDefault();
        focusTileAt(tilesEls.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        onRequestCloseAndReturnFocus();
        break;
      case "Tab":
        // Let Tab close the panel and continue natural focus order
        if (!e.shiftKey) onClose();
        break;
    }
  };

  return (
    <div className="px-6 py-6">
      {/* Slim eyebrow */}
      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-sage">
          {cat.name}
        </span>
        <Link
          to={categoryHref(cat.slug)}
          onClick={onClose}
          className="group inline-flex items-center gap-1.5 rounded-sm text-[10.5px] font-semibold uppercase tracking-[0.22em] text-foreground/70 transition-colors hover:text-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {hiddenCount > 0 ? `View all ${totalChildren}` : "View all"}
          <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Compact card grid */}
      <ul
        ref={gridRef}
        className="grid grid-cols-3 gap-2"
        onKeyDown={handleGridKey}
        aria-label={`${cat.name} subcategories`}
      >
        {tiles.map((child, idx) => {
          const count = child.children?.length ?? 0;
          return (
            <li
              key={child.slug}
              role="none"
              className="opacity-0 animate-[megaIn_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards]"
              style={{ animationDelay: `${40 + idx * 22}ms` }}
            >
              <Link
                to={categoryHref(cat.slug, child.slug)}
                onClick={onClose}
                data-mega-tile
                role="menuitem"
                aria-label={count > 0 ? `${child.name}, ${count} ${count === 1 ? "style" : "styles"}` : child.name}
                className="group flex items-center justify-between gap-3 rounded-md border border-header-border/60 bg-background px-3.5 py-3 transition-all duration-200 hover:border-sage hover:bg-sage hover:text-sage-foreground hover:shadow-[0_8px_20px_-12px_hsl(var(--sage)/0.45)] focus-visible:outline-none focus-visible:border-sage focus-visible:bg-sage focus-visible:text-sage-foreground focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span className="flex flex-col">
                  <span className="text-[13.5px] font-medium tracking-tight leading-tight">
                    {child.name}
                  </span>
                  {count > 0 && (
                    <span className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-foreground/40 transition-colors group-hover:text-sage-foreground/70 group-focus-visible:text-sage-foreground/70">
                      {count} {count === 1 ? "style" : "styles"}
                    </span>
                  )}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-40 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:opacity-100" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CatalogColumn({
  label, items, parentSlug, onClose,
}: {
  label: string;
  items: Category[];
  parentSlug: string;
  onClose: () => void;
}) {
  return (
    <div>
      <h4 className="mb-3 border-b border-header-border/50 pb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-foreground/45">
        {label}
      </h4>
      <ul className="space-y-[6px]">
        {items.map((child, idx) => {
          const count = child.children?.length ?? 0;
          return (
            <li
              key={child.slug}
              className="opacity-0 animate-[megaIn_0.45s_cubic-bezier(0.16,1,0.3,1)_forwards]"
              style={{ animationDelay: `${60 + idx * 30}ms` }}
            >
              <Link
                to={categoryHref(parentSlug, child.slug)}
                onClick={onClose}
                className="group flex items-baseline justify-between gap-3 py-1"
              >
                <span className="relative text-[14px] font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-party-green">
                  {child.name}
                  <span
                    aria-hidden
                    className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-party-green/70 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                  />
                </span>
                {count > 0 && (
                  <span className="shrink-0 rounded-full bg-foreground/[0.05] px-1.5 py-px text-[10px] font-semibold tabular-nums text-foreground/45 transition-colors group-hover:bg-party-green/10 group-hover:text-party-green">
                    {count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}