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
const TILE_LIMIT = 6;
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
      className="fixed z-40 overflow-hidden rounded-[20px] border border-header-border/60 bg-card/95 text-foreground shadow-[0_24px_60px_-24px_rgba(15,25,45,0.35),0_2px_8px_-2px_rgba(15,25,45,0.06)] ring-1 ring-foreground/[0.04] backdrop-blur-xl supports-[backdrop-filter]:bg-card/85"
    >
      {/* Hairline accent — subtle, premium, not a candy bar */}
      <span
        aria-hidden
        className={`block h-[2px] w-full ${theme.accentBar} opacity-90 transition-colors duration-500`}
      />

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
        />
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

      <div className="flex flex-col items-center justify-between gap-3 border-t border-header-border/60 bg-muted/30 px-6 py-3.5 sm:flex-row">
        <p className="inline-flex items-center gap-2.5 text-[12px] text-foreground/65">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          Same-day balloon delivery across <span className="font-bold text-foreground">Tampa Bay</span>
        </p>
        <Link
          to="/shop"
          onClick={onClose}
          className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-background shadow-[0_4px_0_rgba(0,0,0,0.15)] transition-all hover:-translate-y-0.5 hover:bg-party-green hover:shadow-[0_6px_0_rgba(0,0,0,0.18)] active:translate-y-0.5 active:shadow-[0_2px_0_rgba(0,0,0,0.15)]"
        >
          Shop all products
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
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
}: {
  cat: Category;
  slug: string;
  theme: CatTheme;
  tiles: Category[];
  hiddenCount: number;
  totalChildren: number;
  onClose: () => void;
}) {
  // Split tiles into two balanced columns for the catalog list.
  const mid = Math.ceil(tiles.length / 2);
  const colA = tiles.slice(0, mid);
  const colB = tiles.slice(mid);

  return (
    <div className="grid grid-cols-[260px_minmax(0,1fr)_260px] min-h-[420px]">
      {/* LEFT — Featured Hero */}
      <Link
        to={theme.href}
        onClick={onClose}
        className="group relative overflow-hidden border-r border-header-border/50"
      >
        <img
          src={theme.image}
          alt={theme.title}
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
        />
        <div className="relative flex h-full flex-col justify-end p-7">
          <span className="mb-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/75">
            {theme.eyebrow}
          </span>
          <h3
            className="mb-5 text-[22px] italic leading-tight text-white/95"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {theme.title}
          </h3>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)] transition-all duration-300 group-hover:bg-white group-hover:translate-x-0.5">
            {theme.cta}
            <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </Link>

      {/* CENTER — Structured catalog */}
      <div className="grid grid-cols-2 gap-x-10 gap-y-8 px-10 py-9">
        <CatalogColumn
          label={cat.name}
          items={colA}
          parentSlug={cat.slug}
          onClose={onClose}
        />
        <div className="flex flex-col">
          <CatalogColumn
            label="More to explore"
            items={colB}
            parentSlug={cat.slug}
            onClose={onClose}
          />
          <div className="mt-auto pt-7 border-t border-header-border/40">
            <Link
              to={categoryHref(cat.slug)}
              onClick={onClose}
              className="group inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-party-green transition-transform duration-300 hover:translate-x-1"
            >
              {hiddenCount > 0 ? `See all ${totalChildren} ${cat.name.toLowerCase()}` : `See all ${cat.name.toLowerCase()}`}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* RIGHT — Editorial rail */}
      <div className="flex flex-col border-l border-header-border/50 bg-muted/25 p-7">
        <div className="mb-5 h-36 overflow-hidden rounded-[6px]">
          <img
            src={theme.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
          />
        </div>
        <h5
          className="mb-3 text-[18px] italic leading-snug text-foreground"
          style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
        >
          The Art of Celebration
        </h5>
        <p className="text-[12.5px] font-light leading-relaxed text-foreground/65">
          {cat.hint
            ? `${cat.hint}. Curated for intimate gatherings and grand moments alike.`
            : `Curated ${cat.name.toLowerCase()} for intimate gatherings and grand moments alike.`}
        </p>
        <Link
          to={theme.href}
          onClick={onClose}
          className="group mt-6 inline-flex w-fit items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-foreground/75 transition-colors hover:text-party-green"
        >
          Explore the edit
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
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
      <h4 className="mb-6 border-b border-header-border/50 pb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-foreground/45">
        {label}
      </h4>
      <ul className="space-y-[18px]">
        {items.map((child, idx) => {
          const count = child.children?.length ?? 0;
          return (
            <li
              key={child.slug}
              className="opacity-0 animate-[megaIn_0.45s_cubic-bezier(0.16,1,0.3,1)_forwards]"
              style={{ animationDelay: `${100 + idx * 45}ms` }}
            >
              <Link
                to={categoryHref(parentSlug, child.slug)}
                onClick={onClose}
                className="group flex flex-col gap-0.5"
              >
                <span className="relative w-fit text-[14.5px] font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-party-green">
                  {child.name}
                  <span
                    aria-hidden
                    className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-party-green/70 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                  />
                </span>
                <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground/40">
                  {count > 0 ? `${count} ${count === 1 ? "style" : "styles"}` : "Shop the edit"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}