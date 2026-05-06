import { useEffect, useMemo, useRef, useState, type ComponentType, type SVGProps } from "react";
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
import { type Category, categoryHref, pinnedChildren } from "@/config/catalog";
import { useHydratedCatalog } from "@/lib/woo/useWooCategories";
import balloonsImg from "@/assets/mega-menu/balloons.png";
import costumesImg from "@/assets/mega-menu/costumes.png";
import birthdayImg from "@/assets/mega-menu/birthdays.png";
import seasonalImg from "@/assets/mega-menu/seasonal.png";
import partyImg from "@/assets/mega-menu/party-supplies.png";
import themesImg from "@/assets/mega-menu/themes-occasions.png";
import customImg from "@/assets/mega-menu/custom-printing.png";

/**
 * Horizontal mega-nav across the green strip.
 * Each top-level category opens a per-category panel with:
 *   • featured image hero (left)
 *   • playful emoji tile grid of subcategories (right)
 *   • "Shop all" CTA + delivery footer
 */

const OPEN_DELAY = 50;
const CLOSE_DELAY = 140;
const TILE_LIMIT = 12;

/** Quick fun emoji-fallbacks per top-level so leaves without an emoji still feel playful. */
const SUBCATEGORY_EMOJI: Record<string, Record<string, string>> = {
  balloons: {
    latex: "🎈", mylar: "✨", shapes: "⭐", bouquets: "💐",
    "birthday-balloons": "🎂", "balloon-accessories": "🎀",
  },
  birthdays: {
    milestone: "🎯", barbie: "💖", bluey: "🐶", encanto: "🦋",
    frozen: "❄️", "harry-potter": "⚡", mario: "🍄", "mickey-mouse": "🐭",
    "paw-patrol": "🐾", spiderman: "🕷️",
  },
  costumes: {
    theme: "🎭", accessories: "👑", superheroes: "🦸",
    "horror-scary": "👻", "beach-tropical": "🌴", funny: "🤡",
    "movie-tv": "🎬",
  },
  seasonal: {
    christmas: "🎄", easter: "🐰", fall: "🍂", halloween: "🎃",
    "fathers-day": "👔", "mothers-day": "💐", "new-years": "🎆",
    "st-patricks-day": "☘️", thanksgiving: "🦃", "valentines-day": "💝",
  },
  "party-supplies": {
    candles: "🕯️", candy: "🍬", "favor-bags": "🎁", "gift-bags": "🛍️",
    "party-favors": "🎉", pinatas: "🪅", streamers: "🎊",
    "tiaras-crowns": "👑", "tissue-paper": "🌸", "wrapping-paper": "🎁",
  },
  "themes-occasions": {
    "baby-shower": "👶", bachelorette: "💍", casino: "🎰",
    decades: "📻", fiesta: "🌶️", graduation: "🎓",
    military: "🎖️", patriotic: "🇺🇸", pride: "🌈", retirement: "🏖️",
  },
};

type CatTheme = {
  icon: LucideIcon | ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;
  image: string;
  eyebrow: string;
  title: string;
  cta: string;
  href: string;
  /** Tile background (Tailwind classes): soft pastel surface */
  tileBg: string;
  /** Tile hover ring color */
  tileHover: string;
  /** Hero overlay tint */
  heroTint: string;
  /** Header chip color */
  chipText: string;
  chipBg: string;
  /** Tailwind text-color class used to tint the icon in the green nav strip */
  navIconClass: string;
};

const THEME: Record<string, CatTheme> = {
  balloons: {
    icon: BalloonIcon, image: balloonsImg, eyebrow: "Featured", title: "Custom balloon bouquets",
    cta: "Build a bouquet", href: "/shop/balloons/bouquets",
    tileBg: "bg-rose-50", tileHover: "hover:ring-rose-300",
    heroTint: "from-rose-500/30 to-amber-400/20",
    chipText: "text-rose-700", chipBg: "bg-rose-100",
    navIconClass: "text-rose-200",
  },
  birthdays: {
    icon: Cake, image: birthdayImg, eyebrow: "Bestseller", title: "Themed birthday kits",
    cta: "Shop themes", href: "/shop/birthdays",
    tileBg: "bg-pink-50", tileHover: "hover:ring-pink-300",
    heroTint: "from-pink-500/30 to-purple-500/20",
    chipText: "text-pink-700", chipBg: "bg-pink-100",
    navIconClass: "text-pink-200",
  },
  costumes: {
    icon: Ghost, image: costumesImg, eyebrow: "Trending", title: "Halloween & dress-up",
    cta: "Find your look", href: "/shop/costumes",
    tileBg: "bg-orange-50", tileHover: "hover:ring-orange-300",
    heroTint: "from-orange-600/35 to-red-500/20",
    chipText: "text-orange-700", chipBg: "bg-orange-100",
    navIconClass: "text-orange-200",
  },
  seasonal: {
    icon: Snowflake, image: seasonalImg, eyebrow: "In season", title: "Holiday décor & supplies",
    cta: "Shop seasonal", href: "/shop/seasonal",
    tileBg: "bg-amber-50", tileHover: "hover:ring-amber-300",
    heroTint: "from-amber-500/30 to-emerald-500/20",
    chipText: "text-amber-700", chipBg: "bg-amber-100",
    navIconClass: "text-sky-100",
  },
  "party-supplies": {
    icon: PartyPopper, image: partyImg, eyebrow: "Essentials", title: "Tableware, favors & décor",
    cta: "Shop supplies", href: "/shop/party-supplies",
    tileBg: "bg-sky-50", tileHover: "hover:ring-sky-300",
    heroTint: "from-sky-500/30 to-violet-500/20",
    chipText: "text-sky-700", chipBg: "bg-sky-100",
    navIconClass: "text-yellow-200",
  },
  "themes-occasions": {
    icon: Heart, image: themesImg, eyebrow: "Plan ahead", title: "Showers, sports & more",
    cta: "Browse occasions", href: "/shop/themes-occasions",
    tileBg: "bg-emerald-50", tileHover: "hover:ring-emerald-300",
    heroTint: "from-emerald-500/30 to-teal-500/20",
    chipText: "text-emerald-700", chipBg: "bg-emerald-100",
    navIconClass: "text-red-300",
  },
  "custom-printing": {
    icon: Printer, image: customImg, eyebrow: "Made for you", title: "Personalized signs & banners",
    cta: "Start a custom order", href: "/shop/custom-printing",
    tileBg: "bg-indigo-50", tileHover: "hover:ring-indigo-300",
    heroTint: "from-indigo-500/30 to-fuchsia-500/20",
    chipText: "text-indigo-700", chipBg: "bg-indigo-100",
    navIconClass: "text-violet-200",
  },
};

const FALLBACK_THEME: CatTheme = {
  icon: Gift, image: partyImg, eyebrow: "Featured", title: "Shop the collection",
  cta: "Explore", href: "/shop",
  tileBg: "bg-muted/40", tileHover: "hover:ring-party-green/40",
  heroTint: "from-party-green/30 to-party-green-deep/20",
  chipText: "text-party-green", chipBg: "bg-party-green/10",
  navIconClass: "text-background",
};

export const ShopNavBar = () => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const { catalog } = useHydratedCatalog();

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };
  const scheduleOpen = (slug: string) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpenSlug(slug), OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  };

  useEffect(() => clearTimers, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenSlug(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Preload all mega-menu hero images immediately so switching categories is instant.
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
              onEnter={() => { preloadAll(); scheduleOpen(cat.slug); }}
              onFocus={() => { preloadAll(); scheduleOpen(cat.slug); }}
              onClick={() => setOpenSlug((s) => (s === cat.slug ? null : cat.slug))}
            />
          </li>
        ))}
      </ul>

      {openSlug && (
        <CategoryPanel
          slug={openSlug}
          catalog={catalog}
          onMouseEnter={clearTimers}
          onMouseLeave={scheduleClose}
          onClose={() => setOpenSlug(null)}
        />
      )}
    </nav>
  );
};

function CategoryTrigger({
  cat, isOpen, onEnter, onFocus, onClick,
}: {
  cat: Category; isOpen: boolean;
  onEnter: () => void; onFocus: () => void; onClick: () => void;
}) {
  const Theme = THEME[cat.slug] ?? FALLBACK_THEME;
  const Icon = Theme.icon;
  return (
    <button
      type="button"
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
        <ChevronDown className={`h-3.5 w-3.5 opacity-80 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
      )}
      {isOpen && (
        <span aria-hidden className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-background/90" />
      )}
    </button>
  );
}

function CategoryPanel({
  slug, catalog, onMouseEnter, onMouseLeave, onClose,
}: {
  slug: string;
  catalog: Category[];
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  const cat = catalog.find((c) => c.slug === slug);
  const theme = THEME[slug] ?? FALLBACK_THEME;
  const Icon = theme.icon;

  const tiles = useMemo(() => {
    if (!cat) return [] as Category[];
    const pinned = pinnedChildren(cat);
    const source = pinned.length ? pinned : cat.children ?? [];
    return source.slice(0, TILE_LIMIT);
  }, [cat]);

  const totalChildren = cat?.children?.length ?? 0;
  const hiddenCount = Math.max(0, totalChildren - tiles.length);

  if (!cat) return null;
  const hasChildren = totalChildren > 0;
  const emojiMap = SUBCATEGORY_EMOJI[slug] ?? {};

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-label={`${cat.name} categories`}
      className="fixed left-1/2 z-40 w-[min(1180px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-2xl border border-header-border/70 bg-card text-foreground shadow-[0_30px_70px_-30px_rgba(15,25,45,0.45)] ring-1 ring-foreground/[0.04] animate-in fade-in slide-in-from-top-2 duration-200"
      ref={(el) => {
        if (!el) return;
        const header = document.querySelector("header");
        const rect = header?.getBoundingClientRect();
        if (rect) el.style.top = `${rect.bottom + 6}px`;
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
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-party-green" />
                  {theme.eyebrow}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p
                  className="text-[22px] font-bold leading-[1.1] tracking-tight text-foreground"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: "italic" }}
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
                const emoji = child.emoji ?? emojiMap[child.slug] ?? "🎉";
                return (
                  <Link
                    key={child.slug}
                    to={categoryHref(cat.slug, child.slug)}
                    onClick={onClose}
                    className={`group relative flex items-center gap-3 overflow-hidden rounded-xl ${theme.tileBg} px-3 py-2.5 ring-1 ring-foreground/5 transition-all hover:-translate-y-0.5 ${theme.tileHover} hover:ring-2 hover:shadow-[0_12px_24px_-14px_rgba(20,30,50,0.25)]`}
                  >
                    <span
                      aria-hidden
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-card text-[22px] leading-none ring-1 ring-foreground/5 shadow-sm transition-transform group-hover:rotate-[-6deg] group-hover:scale-110"
                    >
                      {emoji}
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
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-foreground/30 transition-all group-hover:translate-x-0.5 group-hover:text-foreground" />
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
            </div>
          </div>
          <div className="relative flex flex-col justify-center p-8">
            <p className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] ${theme.chipText}`}>
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} /> {cat.name}
            </p>
            <h4 className="mt-3 text-[26px] font-extrabold leading-tight text-foreground">Make it personal.</h4>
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
          <Truck className="h-3.5 w-3.5 text-party-green" aria-hidden />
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
