import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Sparkles,
  PartyPopper,
  Cake,
  Drama,
  Leaf,
  Gift,
  CalendarHeart,
  Printer,
  type LucideIcon,
} from "lucide-react";
import { CATALOG, type Category, categoryHref, pinnedChildren } from "@/config/catalog";
import balloonsImg from "@/assets/mega-menu/balloons.png";
import costumesImg from "@/assets/mega-menu/costumes.png";
import birthdayImg from "@/assets/mega-menu/birthdays.png";
import seasonalImg from "@/assets/mega-menu/seasonal.png";
import partyImg from "@/assets/mega-menu/party-supplies.png";
import themesImg from "@/assets/mega-menu/themes-occasions.png";
import customImg from "@/assets/mega-menu/custom-printing.png";

/**
 * Horizontal mega-nav across the green strip.
 * Each top-level category is its own trigger; hovering opens a per-category panel.
 */

const OPEN_DELAY = 50;
const CLOSE_DELAY = 140;
const MAX_COLS = 4;
const MAX_LEAVES_PER_COL = 8;
const FLAT_TILE_LIMIT = 12;

type CatMeta = {
  icon: LucideIcon;
  image: string;
  eyebrow: string;
  title: string;
  cta: string;
  href: string;
  /** Tailwind gradient classes for the column header / decorative accents. */
  accentFrom: string;
  accentTo: string;
};

const META_BY_CATEGORY: Record<string, CatMeta> = {
  balloons: {
    icon: Sparkles,
    image: balloonsImg,
    eyebrow: "Featured",
    title: "Custom balloon bouquets",
    cta: "Build a bouquet",
    href: "/shop/balloons/bouquets",
    accentFrom: "from-rose-400/20",
    accentTo: "to-amber-300/20",
  },
  birthdays: {
    icon: Cake,
    image: birthdayImg,
    eyebrow: "Bestseller",
    title: "Themed birthday kits",
    cta: "Shop themes",
    href: "/shop/birthdays",
    accentFrom: "from-pink-400/20",
    accentTo: "to-purple-400/20",
  },
  costumes: {
    icon: Drama,
    image: costumesImg,
    eyebrow: "Trending",
    title: "Halloween & dress-up",
    cta: "Find your look",
    href: "/shop/costumes",
    accentFrom: "from-orange-500/20",
    accentTo: "to-red-500/20",
  },
  seasonal: {
    icon: Leaf,
    image: seasonalImg,
    eyebrow: "In season",
    title: "Holiday décor & supplies",
    cta: "Shop seasonal",
    href: "/shop/seasonal",
    accentFrom: "from-amber-400/20",
    accentTo: "to-emerald-400/20",
  },
  "party-supplies": {
    icon: PartyPopper,
    image: partyImg,
    eyebrow: "Essentials",
    title: "Tableware, favors & décor",
    cta: "Shop supplies",
    href: "/shop/party-supplies",
    accentFrom: "from-sky-400/20",
    accentTo: "to-violet-400/20",
  },
  "themes-occasions": {
    icon: CalendarHeart,
    image: themesImg,
    eyebrow: "Plan ahead",
    title: "Showers, sports & more",
    cta: "Browse occasions",
    href: "/shop/themes-occasions",
    accentFrom: "from-emerald-400/20",
    accentTo: "to-teal-400/20",
  },
  "custom-printing": {
    icon: Printer,
    image: customImg,
    eyebrow: "Made for you",
    title: "Personalized signs & banners",
    cta: "Start a custom order",
    href: "/shop/custom-printing",
    accentFrom: "from-indigo-400/20",
    accentTo: "to-fuchsia-400/20",
  },
};

const FALLBACK_META: CatMeta = {
  icon: Gift,
  image: partyImg,
  eyebrow: "Featured",
  title: "Shop the collection",
  cta: "Explore",
  href: "/shop",
  accentFrom: "from-party-green/20",
  accentTo: "to-party-green-deep/10",
};

function columnsClass(n: number) {
  if (n <= 1) return "grid-cols-1";
  if (n === 2) return "grid-cols-2";
  if (n === 3) return "grid-cols-3";
  return "grid-cols-4";
}

export const ShopNavBar = () => {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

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

  return (
    <nav
      aria-label="Shop categories"
      className="flex items-stretch h-full"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex items-stretch gap-0.5">
        {CATALOG.map((cat) => (
          <li key={cat.slug} className="flex">
            <CategoryTrigger
              cat={cat}
              isOpen={openSlug === cat.slug}
              onEnter={() => scheduleOpen(cat.slug)}
              onFocus={() => scheduleOpen(cat.slug)}
              onClick={() => setOpenSlug((s) => (s === cat.slug ? null : cat.slug))}
            />
          </li>
        ))}
      </ul>

      {openSlug && (
        <CategoryPanel
          slug={openSlug}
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
  const Meta = META_BY_CATEGORY[cat.slug] ?? FALLBACK_META;
  const Icon = Meta.icon;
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
      <Icon className="h-4 w-4 opacity-90" aria-hidden strokeWidth={2.25} />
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
  slug, onMouseEnter, onMouseLeave, onClose,
}: {
  slug: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  const cat = CATALOG.find((c) => c.slug === slug);
  const meta = META_BY_CATEGORY[slug] ?? FALLBACK_META;
  const Icon = meta.icon;

  const { columns, hiddenCount } = useMemo(() => {
    if (!cat) return { columns: [] as Category[], hiddenCount: 0 };
    const pinned = pinnedChildren(cat);
    const source = pinned.length ? pinned : cat.children ?? [];
    const cols = source.slice(0, MAX_COLS);
    const hidden = Math.max(0, (cat.children?.length ?? 0) - cols.length);
    return { columns: cols, hiddenCount: hidden };
  }, [cat]);

  const isDeep = useMemo(() => {
    if (columns.length === 0) return false;
    const withKids = columns.filter((c) => (c.children?.length ?? 0) >= 3).length;
    return withKids >= Math.ceil(columns.length / 2);
  }, [columns]);

  const flatTiles = useMemo(() => {
    if (!cat) return [] as Category[];
    const pinned = pinnedChildren(cat);
    const source = pinned.length ? pinned : cat.children ?? [];
    return source.slice(0, FLAT_TILE_LIMIT);
  }, [cat]);
  const flatHidden = Math.max(0, (cat?.children?.length ?? 0) - flatTiles.length);

  if (!cat) return null;
  const hasChildren = (cat.children?.length ?? 0) > 0;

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
      {/* subtle decorative gradient ribbon */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${meta.accentFrom} ${meta.accentTo}`}
      />

      <div className={hasChildren ? "grid grid-cols-[1fr_340px]" : "grid grid-cols-1"}>
        <div className="min-w-0 px-8 py-7">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${meta.accentFrom} ${meta.accentTo} text-party-green ring-1 ring-foreground/5 shadow-sm`}
              >
                <Icon className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <div>
                <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-party-green">
                  Shop by category
                </p>
                <h3 className="text-[19px] font-extrabold tracking-tight text-foreground">
                  {cat.name}
                </h3>
                {cat.hint && <p className="mt-0.5 text-[12.5px] text-foreground/55">{cat.hint}</p>}
              </div>
            </div>
            <Link
              to={categoryHref(cat.slug)}
              onClick={onClose}
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-party-green/25 bg-party-green/5 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-party-green transition-all hover:bg-party-green hover:text-background"
            >
              Shop all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {isDeep ? (
            <>
              <div className={`grid gap-x-8 gap-y-7 ${columnsClass(columns.length)}`}>
                {columns.map((child) => {
                  const leaves = child.children ?? [];
                  const visible = leaves.slice(0, MAX_LEAVES_PER_COL);
                  const hidden = leaves.length - visible.length;
                  return (
                    <div key={child.slug} className="min-w-0">
                      <Link
                        to={categoryHref(cat.slug, child.slug)}
                        onClick={onClose}
                        className="group/head flex items-center gap-2.5 border-b border-header-border/60 pb-2.5 text-foreground transition-colors hover:text-party-green"
                      >
                        <span
                          aria-hidden
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-md bg-gradient-to-br ${meta.accentFrom} ${meta.accentTo} text-[12px] font-extrabold text-party-green ring-1 ring-foreground/5 transition-colors group-hover/head:from-party-green group-hover/head:to-party-green-deep group-hover/head:text-background`}
                        >
                          {child.emoji ?? child.name.charAt(0)}
                        </span>
                        <span className="text-[12.5px] font-bold uppercase tracking-[0.08em]">
                          {child.name}
                        </span>
                      </Link>
                      {visible.length > 0 ? (
                        <ul className="mt-3 space-y-0.5">
                          {visible.map((leaf) => (
                            <li key={leaf.slug}>
                              <Link
                                to={categoryHref(cat.slug, child.slug, leaf.slug)}
                                onClick={onClose}
                                className="group/leaf -mx-2 flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] text-foreground/70 transition-colors hover:bg-party-green/5 hover:text-foreground"
                              >
                                <span className="truncate">{leaf.name}</span>
                                <ArrowRight className="h-3 w-3 shrink-0 -translate-x-1 text-transparent transition-all group-hover/leaf:translate-x-0 group-hover/leaf:text-party-green" />
                              </Link>
                            </li>
                          ))}
                          {hidden > 0 && (
                            <li>
                              <Link
                                to={categoryHref(cat.slug, child.slug)}
                                onClick={onClose}
                                className="ml-2 inline-flex items-center gap-1 pt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-party-green hover:underline"
                              >
                                +{hidden} more <ArrowRight className="h-3 w-3" />
                              </Link>
                            </li>
                          )}
                        </ul>
                      ) : (
                        <Link
                          to={categoryHref(cat.slug, child.slug)}
                          onClick={onClose}
                          className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-party-green hover:underline"
                        >
                          Shop {child.name} <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
              {hiddenCount > 0 && (
                <Link
                  to={categoryHref(cat.slug)}
                  onClick={onClose}
                  className="mt-7 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-foreground/70 hover:text-party-green"
                >
                  View all {cat.children?.length ?? 0} {cat.name.toLowerCase()} categories
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </>
          ) : flatTiles.length > 0 ? (
            <>
              <div className="grid grid-cols-3 gap-3">
                {flatTiles.map((child) => (
                  <Link
                    key={child.slug}
                    to={categoryHref(cat.slug, child.slug)}
                    onClick={onClose}
                    className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-header-border/60 bg-background/70 p-3 text-foreground transition-all hover:-translate-y-0.5 hover:border-party-green/40 hover:bg-card hover:shadow-[0_14px_30px_-18px_rgba(20,30,50,0.3)]"
                  >
                    <span
                      aria-hidden
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${meta.accentFrom} ${meta.accentTo} text-[18px] font-extrabold text-party-green ring-1 ring-party-green/15 transition-colors group-hover:from-party-green group-hover:to-party-green-deep group-hover:text-background group-hover:ring-party-green-deep/30`}
                    >
                      {child.emoji ?? child.name.charAt(0)}
                    </span>
                    <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold tracking-tight">
                        {child.name}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-foreground/25 transition-all group-hover:translate-x-0.5 group-hover:text-party-green" />
                    </span>
                  </Link>
                ))}
              </div>
              {flatHidden > 0 && (
                <Link
                  to={categoryHref(cat.slug)}
                  onClick={onClose}
                  className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-foreground/70 hover:text-party-green"
                >
                  View all {cat.children?.length ?? 0} {cat.name.toLowerCase()} categories
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </>
          ) : (
            <div className="relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-party-green/10 via-background to-background p-6 ring-1 ring-header-border/50">
              <div
                aria-hidden
                className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br ${meta.accentFrom} ${meta.accentTo} blur-3xl opacity-70`}
              />
              <div className="relative">
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-party-green">
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.5} /> {cat.name}
                </p>
                <h4 className="mt-3 text-[22px] font-extrabold leading-tight text-foreground">Make it personal.</h4>
                <p className="mt-2 max-w-[34ch] text-[13px] text-foreground/65">
                  {cat.hint ?? `Browse all ${cat.name}.`} Upload artwork or work with our team to design something one-of-a-kind.
                </p>
              </div>
              <div className="relative mt-5 flex flex-wrap gap-2">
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
          )}
        </div>

        {hasChildren && (
          <div className="border-l border-header-border/60 bg-muted/20 p-3">
            <Link
              to={meta.href}
              onClick={onClose}
              className="group relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl shadow-[0_20px_40px_-20px_rgba(20,30,50,0.4)] ring-1 ring-foreground/5"
            >
              <img
                src={meta.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-foreground/95 via-foreground/45 to-transparent"
              />
              <div
                aria-hidden
                className={`absolute inset-0 bg-gradient-to-br ${meta.accentFrom} ${meta.accentTo} mix-blend-overlay opacity-60`}
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-foreground backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-party-green" />
                {meta.eyebrow}
              </span>
              <div className="relative p-5 text-background">
                <p
                  className="text-[20px] font-bold leading-[1.1] tracking-tight"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: "italic" }}
                >
                  {meta.title}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-background px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground shadow-sm transition-all group-hover:translate-x-0.5 group-hover:bg-party-green group-hover:text-background">
                  {meta.cta} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-header-border/60 bg-muted/30 px-6 py-3">
        <p className="text-[12px] text-foreground/55">Same-day balloon delivery across Tampa Bay</p>
        <Link to="/shop" onClick={onClose} className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground hover:text-party-green">
          Shop all products <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default ShopNavBar;
