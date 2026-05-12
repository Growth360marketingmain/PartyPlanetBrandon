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
import balloonsImg from "@/assets/mega-menu/v2/balloons.webp";
import costumesImg from "@/assets/mega-menu/v2/costumes.webp";
import birthdayImg from "@/assets/mega-menu/v2/birthdays.webp";
import seasonalImg from "@/assets/mega-menu/v2/seasonal.webp";
import partyImg from "@/assets/mega-menu/v2/party-supplies.webp";
import themesImg from "@/assets/mega-menu/v2/themes-occasions.webp";
import customImg from "@/assets/mega-menu/v2/custom-printing.webp";

/**
 * Premium horizontal mega-nav.
 * - Panel anchors to the hovered category trigger (smart-clamped to viewport).
 * - Persistent panel container; inner content cross-fades between categories.
 * - Subcategory tiles use branded Lucide icon chips (no emoji).
 */

const OPEN_DELAY = 60;
const CLOSE_DELAY = 160;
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
  tileBg: string;
  tileHover: string;
  heroTint: string;
  chipText: string;
  chipBg: string;
  /** Solid accent color (text + ring) for icon chips inside tiles. */
  iconAccent: string;
  /** CSS hsl-ish color for the footer accent bar. */
  accentBar: string;
  /** Nav-strip icon color (over green bar). */
  navIconClass: string;
};

const THEME: Record<string, CatTheme> = {
  balloons: {
    icon: BalloonIcon, image: balloonsImg, eyebrow: "Featured", title: "Custom balloon bouquets",
    cta: "Build a bouquet", href: "/shop/balloons/bouquets",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
  birthdays: {
    icon: Cake, image: birthdayImg, eyebrow: "Bestseller", title: "Themed birthday kits",
    cta: "Shop themes", href: "/shop/birthdays",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
  costumes: {
    icon: Ghost, image: costumesImg, eyebrow: "Trending", title: "Halloween & dress-up",
    cta: "Find your look", href: "/shop/costumes",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
  seasonal: {
    icon: Snowflake, image: seasonalImg, eyebrow: "In season", title: "Holiday décor & supplies",
    cta: "Shop seasonal", href: "/shop/seasonal",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
  "party-supplies": {
    icon: PartyPopper, image: partyImg, eyebrow: "Essentials", title: "Tableware, favors & décor",
    cta: "Shop supplies", href: "/shop/party-supplies",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
  "themes-occasions": {
    icon: Heart, image: themesImg, eyebrow: "Plan ahead", title: "Showers, sports & more",
    cta: "Browse occasions", href: "/shop/themes-occasions",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
  "custom-printing": {
    icon: Printer, image: customImg, eyebrow: "Made for you", title: "Personalized signs & banners",
    cta: "Start a custom order", href: "/shop/custom-printing",
    tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
    heroTint: "from-emerald-900/30 to-emerald-700/10",
    chipText: "text-emerald-900", chipBg: "bg-emerald-50",
    iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
    navIconClass: "text-background/85",
  },
};

const FALLBACK_THEME: CatTheme = {
  icon: Gift, image: partyImg, eyebrow: "Featured", title: "Shop the collection",
  cta: "Explore", href: "/shop",
  tileBg: "bg-stone-50", tileHover: "hover:ring-emerald-900/30",
  heroTint: "from-emerald-900/30 to-emerald-700/10",
  chipText: "text-emerald-900", chipBg: "bg-emerald-50",
  iconAccent: "text-emerald-900", accentBar: "bg-emerald-900",
  navIconClass: "text-background/85",
};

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
        transitionDuration: "320ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen
          ? "translateY(0) scale(1)"
          : "translateY(-8px) scale(0.985)",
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
        transform: mounted ? "translateY(0)" : "translateY(4px)",
        transition: "opacity 240ms ease-out, transform 240ms ease-out",
      }}
    >
      {hasChildren ? (
        <div className="grid grid-cols-[360px_1fr]">
          {/* LEFT — featured hero card */}
          <div className="p-5">
            <Link
              to={theme.href}
              onClick={onClose}
              className="group flex h-full min-h-[400px] flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/5 shadow-[0_20px_40px_-20px_rgba(20,30,50,0.4)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/30">
                <img
                  src={theme.image}
                  alt={theme.title}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                />
                {/* Glossy top inner highlight */}
                <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-foreground/10" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground shadow-sm">
                  <span className={`h-1.5 w-1.5 rounded-full ${theme.accentBar}`} />
                  {theme.eyebrow}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p
                  className="text-[22px] font-semibold leading-[1.15] tracking-tight text-foreground"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {theme.title}
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/65">
                  {cat.hint ?? `Explore the full ${cat.name.toLowerCase()} collection.`}
                </p>
                <span className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-background shadow-sm transition-all group-hover:translate-x-0.5 group-hover:bg-party-green">
                  {theme.cta} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          </div>

          {/* RIGHT — header + tile grid */}
          <div className="min-w-0 px-7 py-6 pl-2">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${theme.chipBg} ${theme.chipText} ring-1 ring-foreground/5`}>
                  <Icon className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${theme.chipText}`}>
                    Shop by category
                  </p>
                  <h3 className="text-[18px] font-extrabold tracking-tight text-foreground">
                    {cat.name}
                  </h3>
                </div>
              </div>
              <Link
                to={categoryHref(cat.slug)}
                onClick={onClose}
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-foreground/10 bg-background px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground transition-all hover:border-party-green hover:bg-party-green hover:text-background"
              >
                Shop all
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {tiles.map((child) => {
                const childCount = child.children?.length ?? 0;
                const TileIcon = subcategoryIcon(slug, child.slug);
                return (
                  <Link
                    key={child.slug}
                    to={categoryHref(cat.slug, child.slug)}
                    onClick={onClose}
                    className={`group relative flex items-center gap-3 overflow-hidden rounded-xl ${theme.tileBg} px-3 py-2.5 ring-1 ring-foreground/5 transition-all duration-300 hover:-translate-y-0.5 ${theme.tileHover} hover:ring-2 hover:shadow-[0_12px_24px_-14px_rgba(20,30,50,0.25)]`}
                  >
                    <span
                      aria-hidden
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-card ${theme.iconAccent} ring-1 ring-foreground/5 shadow-sm transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110`}
                    >
                      <TileIcon className="h-[22px] w-[22px]" strokeWidth={2.1} aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[13px] font-bold tracking-tight text-foreground">
                        {child.name}
                      </span>
                      {childCount > 0 && (
                        <span className="text-[10.5px] font-medium text-foreground/55">
                          {childCount} options
                        </span>
                      )}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-foreground/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </div>

            {hiddenCount > 0 && (
              <Link
                to={categoryHref(cat.slug)}
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-foreground/60 hover:text-party-green"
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