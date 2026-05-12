import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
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
  Printer,
  Truck,
  type LucideIcon,
} from "lucide-react";
import BalloonIcon from "@/components/nav/icons/BalloonIcon";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import { type Category, categoryHref, pinnedChildren } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import balloonsImg from "@/assets/mega-menu/v3/balloons.jpg";
import costumesImg from "@/assets/mega-menu/v3/costumes.jpg";
import birthdayImg from "@/assets/mega-menu/v3/birthdays.jpg";
import seasonalImg from "@/assets/mega-menu/v3/seasonal.jpg";
import partyImg from "@/assets/mega-menu/v3/party-supplies.jpg";
import themesImg from "@/assets/mega-menu/v3/themes-occasions.jpg";
import customImg from "@/assets/mega-menu/v3/custom-printing.jpg";

/**
 * Premium horizontal mega-nav.
 * - Panel anchors to the hovered category trigger (smart-clamped to viewport).
 * - Persistent panel container; inner content cross-fades between categories.
 * - Subcategory tiles use branded Lucide icon chips (no emoji).
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 180;
const TILE_LIMIT = 12;
const PANEL_MAX_WIDTH = 1180;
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
  birthdays: {
    icon: Cake, image: birthdayImg, eyebrow: "Make a wish",  title: "Themed birthday kits",
    cta: "Shop themes", href: "/shop/birthdays",
    heroGradient: "from-amber-300 via-orange-400 to-rose-400",
    heroSticker: "bg-amber-50",
    pillBg: "bg-fuchsia-400", pillText: "text-white",
    accentBar: "bg-amber-400", navIconClass: "text-background/95",
    hoverAccent: "text-orange-600",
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
  seasonal: {
    icon: Snowflake, image: seasonalImg, eyebrow: "In season now", title: "Holiday décor & supplies",
    cta: "Shop seasonal", href: "/shop/seasonal",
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
  "custom-printing": {
    icon: Printer, image: customImg, eyebrow: "Made just for you", title: "Personalized signs & banners",
    cta: "Start a custom order", href: "/shop/custom-printing",
    heroGradient: "from-indigo-500 via-blue-500 to-cyan-400",
    heroSticker: "bg-indigo-50",
    pillBg: "bg-yellow-300", pillText: "text-indigo-900",
    accentBar: "bg-indigo-500", navIconClass: "text-background/95",
    hoverAccent: "text-indigo-600",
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
  { bg: "bg-rose-100",   text: "text-rose-700",   hoverBg: "group-hover:bg-rose-500",   hoverRing: "group-hover:ring-rose-300/70",   shadow: "group-hover:shadow-[0_8px_20px_-8px_rgba(244,63,94,0.55)]" },
  { bg: "bg-amber-100",  text: "text-amber-700",  hoverBg: "group-hover:bg-amber-500",  hoverRing: "group-hover:ring-amber-300/70",  shadow: "group-hover:shadow-[0_8px_20px_-8px_rgba(245,158,11,0.55)]" },
  { bg: "bg-sky-100",    text: "text-sky-700",    hoverBg: "group-hover:bg-sky-500",    hoverRing: "group-hover:ring-sky-300/70",    shadow: "group-hover:shadow-[0_8px_20px_-8px_rgba(14,165,233,0.55)]" },
  { bg: "bg-violet-100", text: "text-violet-700", hoverBg: "group-hover:bg-violet-500", hoverRing: "group-hover:ring-violet-300/70", shadow: "group-hover:shadow-[0_8px_20px_-8px_rgba(139,92,246,0.55)]" },
  { bg: "bg-emerald-100",text: "text-emerald-700",hoverBg: "group-hover:bg-emerald-500",hoverRing: "group-hover:ring-emerald-300/70",shadow: "group-hover:shadow-[0_8px_20px_-8px_rgba(16,185,129,0.55)]" },
  { bg: "bg-pink-100",   text: "text-pink-700",   hoverBg: "group-hover:bg-pink-500",   hoverRing: "group-hover:ring-pink-300/70",   shadow: "group-hover:shadow-[0_8px_20px_-8px_rgba(236,72,153,0.55)]" },
];

export const ShopNavBar = () => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [anchorLeft, setAnchorLeft] = useState<number>(0);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggersRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const { catalog } = useHydratedCatalog();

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

  const scheduleOpen = (slug: string) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      positionForSlug(slug);
      setOpenSlug(slug);
    }, OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  };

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
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenSlug(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
      <ul className="flex items-stretch gap-0.5">
        {catalog.map((cat) => (
          <li key={cat.slug} className="flex">
            <CategoryTrigger
              cat={cat}
              isOpen={openSlug === cat.slug}
              triggerRef={registerTrigger(cat.slug)}
              onEnter={() => { preloadAll(); scheduleOpen(cat.slug); }}
              onFocus={() => { preloadAll(); scheduleOpen(cat.slug); }}
              onClick={() => {
                if (openSlug === cat.slug) {
                  setOpenSlug(null);
                } else {
                  positionForSlug(cat.slug);
                  setOpenSlug(cat.slug);
                }
              }}
            />
          </li>
        ))}
      </ul>

      <CategoryPanel
        slug={openSlug}
        anchorLeft={anchorLeft}
        catalog={catalog}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpenSlug(null)}
      />
    </nav>
  );
};

function CategoryTrigger({
  cat, isOpen, onEnter, onFocus, onClick, triggerRef,
}: {
  cat: Category;
  isOpen: boolean;
  onEnter: () => void;
  onFocus: () => void;
  onClick: () => void;
  triggerRef: (el: HTMLButtonElement | null) => void;
}) {
  const Theme = THEME[cat.slug] ?? FALLBACK_THEME;
  const Icon = Theme.icon;
  return (
    <button
      ref={triggerRef}
      type="button"
      data-cat-trigger={cat.slug}
      onMouseEnter={onEnter}
      onFocus={onFocus}
      onClick={onClick}
      aria-expanded={isOpen}
      aria-haspopup="true"
      className={`relative inline-flex h-12 items-center gap-1.5 px-3.5 text-[13px] font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60 ${
        isOpen
          ? "text-background bg-party-green-deep"
          : "text-background/95 hover:bg-party-green-deep/60 hover:text-background"
      }`}
    >
      <Icon className={`h-4 w-4 ${Theme.navIconClass} drop-shadow-[0_1px_0_rgba(0,0,0,0.25)]`} aria-hidden strokeWidth={2.25} />
      <span className="whitespace-nowrap">{cat.name}</span>
      {(cat.children?.length ?? 0) > 0 && (
        <ChevronDown className={`h-3.5 w-3.5 opacity-80 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden />
      )}
      {isOpen && (
        <span aria-hidden className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-background/90" />
      )}
    </button>
  );
}

function CategoryPanel({
  slug, anchorLeft, catalog, onMouseEnter, onMouseLeave, onClose,
}: {
  slug: string | null;
  anchorLeft: number;
  catalog: Category[];
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  const isOpen = !!slug;
  // Keep last-known slug while closing so the cross-fade out has content.
  const [renderedSlug, setRenderedSlug] = useState<string | null>(slug);
  useEffect(() => {
    if (slug) setRenderedSlug(slug);
  }, [slug]);

  const containerRef = useRef<HTMLDivElement | null>(null);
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
      ref={containerRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-hidden={!isOpen}
      aria-label={cat ? `${cat.name} categories` : undefined}
      style={{
        top: topPx,
        left: anchorLeft,
        width: `min(${PANEL_MAX_WIDTH}px, calc(100vw - ${VIEWPORT_PAD * 2}px))`,
        transitionProperty: "opacity, transform",
        transitionDuration: "420ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen
          ? "translateY(0) scale(1)"
          : "translateY(-10px) scale(0.98)",
        pointerEvents: isOpen ? "auto" : "none",
        willChange: "opacity, transform",
      }}
      className="fixed z-40 overflow-hidden rounded-2xl border border-header-border/70 bg-card text-foreground shadow-[0_30px_70px_-30px_rgba(15,25,45,0.45)] ring-1 ring-foreground/[0.04]"
    >
      {/* Top accent bar tied to the active category */}
      <span aria-hidden className={`block h-[3px] w-full ${theme.accentBar} transition-colors duration-500`} />

      {/* Inner content keyed by slug = cross-fade on switch */}
      <PanelContent key={renderedSlug ?? "empty"} slug={renderedSlug} cat={cat} theme={theme} onClose={onClose} />
    </div>
  );
}

function PanelContent({
  slug, cat, theme, onClose,
}: {
  slug: string | null;
  cat: Category | null;
  theme: CatTheme;
  onClose: () => void;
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
        transform: mounted ? "translateY(0)" : "translateY(6px)",
        transition: "opacity 360ms cubic-bezier(0.16,1,0.3,1), transform 360ms cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {hasChildren ? (
        <div className="grid grid-cols-[360px_1fr]">
          {/* LEFT — featured hero card */}
          <div className="p-5">
            <Link
              to={theme.href}
              onClick={onClose}
              className="group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-2xl bg-emerald-950 text-background ring-1 ring-foreground/5 shadow-[0_24px_50px_-20px_rgba(15,40,30,0.55)] transition-transform duration-300 active:scale-[0.985]"
            >
              {/* Full-bleed image */}
              <img
                src={theme.image}
                alt={theme.title}
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover scale-[1.02] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]"
              />
              {/* Layered gradients for premium legibility */}
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/55 to-emerald-950/10" />
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-900/30 via-transparent to-emerald-700/10" />
              <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-emerald-300/10 blur-3xl" />

              {/* Content */}
              <div className="relative p-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-200/90">
                  {theme.eyebrow}
                </p>
                <h4
                  className="mt-3 text-[28px] italic font-medium leading-[1.12] text-background drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {theme.title}
                </h4>
                <p className="mt-3 max-w-[34ch] text-[12.5px] leading-relaxed text-background/80 font-light">
                  {cat.hint ?? `Hand-picked ${cat.name.toLowerCase()} for Tampa's most elegant celebrations.`}
                </p>
                <span className="mt-6 inline-flex w-fit items-center gap-2 border-b border-emerald-300/50 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-background transition-all duration-300 group-hover:gap-3 group-hover:border-emerald-200">
                  {theme.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </div>

          {/* RIGHT — header + tile grid */}
          <div className="min-w-0 px-7 py-6 pl-2">
            <div className="mb-7 flex items-end justify-between gap-4 border-b border-stone-200 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-stone-400">
                  Our Collections
                </p>
                <h3
                  className="mt-1 text-[22px] italic font-medium leading-tight text-foreground"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {cat.name}
                </h3>
              </div>
              <Link
                to={categoryHref(cat.slug)}
                onClick={onClose}
                className="group inline-flex shrink-0 items-center gap-1.5 border-b border-stone-300 pb-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-foreground transition-all hover:border-emerald-900 hover:text-emerald-900"
              >
                Shop all
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-10 gap-y-6">
              {tiles.map((child) => {
                const childCount = child.children?.length ?? 0;
                const TileIcon = subcategoryIcon(slug, child.slug);
                return (
                  <Link
                    key={child.slug}
                    to={categoryHref(cat.slug, child.slug)}
                    onClick={onClose}
                    className="group flex items-center gap-4 py-1 transition-transform duration-200 active:scale-[0.97]"
                  >
                    <span
                      aria-hidden
                      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-stone-50 to-stone-100 text-emerald-900 ring-1 ring-stone-200/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(15,40,30,0.04)] transition-all duration-300 ease-out group-hover:from-emerald-900 group-hover:to-emerald-800 group-hover:text-background group-hover:ring-emerald-900/40 group-hover:scale-[1.06] group-hover:shadow-[0_8px_20px_-8px_rgba(6,78,59,0.45)]"
                    >
                      <TileIcon className="h-[18px] w-[18px] transition-transform duration-300 ease-out group-hover:rotate-[-3deg] group-hover:scale-110" strokeWidth={1.4} aria-hidden />
                      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-emerald-300/0 transition-all duration-300 group-hover:ring-emerald-300/50 group-hover:ring-offset-1 group-hover:ring-offset-card" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[13.5px] font-semibold tracking-tight text-foreground transition-all duration-200 group-hover:text-emerald-900 group-hover:translate-x-0.5">
                        {child.name}
                      </span>
                      {childCount > 0 && (
                        <span className="text-[11px] font-light text-stone-400">
                          {childCount} {childCount === 1 ? "option" : "options"}
                        </span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>

            {hiddenCount > 0 && (
              <Link
                to={categoryHref(cat.slug)}
                onClick={onClose}
                className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500 hover:text-emerald-900"
              >
                +{hiddenCount} more {cat.name.toLowerCase()} categories
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      ) : (
        // No-children fallback (Custom Printing)
        <div className="grid grid-cols-[360px_1fr]">
          <div className="p-5">
            <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl bg-muted/30 ring-1 ring-foreground/5 shadow-[0_20px_40px_-20px_rgba(20,30,50,0.4)]">
              <img src={theme.image} alt={theme.title} loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-foreground/10" />
            </div>
          </div>
          <div className="relative flex flex-col justify-center p-8">
            <p className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] ${theme.chipText}`}>
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} /> {cat.name}
            </p>
            <h4
              className="mt-3 text-[26px] font-semibold leading-tight text-foreground"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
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

      <div className="flex items-center justify-between border-t border-header-border/60 bg-muted/30 px-6 py-3">
        <p className="inline-flex items-center gap-2 text-[12px] text-foreground/60">
          <Truck className={`h-3.5 w-3.5 ${theme.iconAccent}`} aria-hidden />
          Same-day balloon delivery across Tampa Bay
        </p>
        <Link to="/shop" onClick={onClose} className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground hover:text-party-green">
          Shop all products <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default ShopNavBar;