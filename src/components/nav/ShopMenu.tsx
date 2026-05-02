import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, LayoutGrid } from "lucide-react";
import { CATALOG, type Category, categoryHref, pinnedChildren } from "@/config/catalog";
import balloonsImg from "@/assets/mega-menu/balloons.png";
import costumesImg from "@/assets/mega-menu/costumes.png";
import birthdayImg from "@/assets/mega-menu/birthdays.png";
import seasonalImg from "@/assets/mega-menu/seasonal.png";
import partyImg from "@/assets/mega-menu/party-supplies.png";
import themesImg from "@/assets/mega-menu/themes-occasions.png";
import customImg from "@/assets/mega-menu/custom-printing.png";

/**
 * "Browse Now" mega menu.
 * 3 panes: category rail (left) · columns of curated children (middle) · promo (right).
 */
const OPEN_DELAY = 60;
const CLOSE_DELAY = 160;
const MAX_COLS = 4;
const MAX_LEAVES_PER_COL = 9;
const FLAT_TILE_LIMIT = 15;

const PROMO_BY_CATEGORY: Record<
  string,
  { image: string; eyebrow: string; title: string; cta: string; href: string }
> = {
  balloons: {
    image: balloonsImg,
    eyebrow: "Featured",
    title: "Custom balloon bouquets",
    cta: "Build a bouquet",
    href: "/shop/balloons/bouquets",
  },
  birthdays: {
    image: birthdayImg,
    eyebrow: "Bestseller",
    title: "Themed birthday kits",
    cta: "Shop themes",
    href: "/shop/birthdays",
  },
  costumes: {
    image: costumesImg,
    eyebrow: "Trending",
    title: "Halloween & dress-up",
    cta: "Find your look",
    href: "/shop/costumes",
  },
  seasonal: {
    image: seasonalImg,
    eyebrow: "In season",
    title: "Holiday décor & supplies",
    cta: "Shop seasonal",
    href: "/shop/seasonal",
  },
  "party-supplies": {
    image: partyImg,
    eyebrow: "Essentials",
    title: "Tableware, favors & décor",
    cta: "Shop supplies",
    href: "/shop/party-supplies",
  },
  "themes-occasions": {
    image: themesImg,
    eyebrow: "Plan ahead",
    title: "Showers, sports & more",
    cta: "Browse occasions",
    href: "/shop/themes-occasions",
  },
  "custom-printing": {
    image: customImg,
    eyebrow: "Made for you",
    title: "Personalized signs & banners",
    cta: "Start a custom order",
    href: "/shop/custom-printing",
  },
};

export const ShopMenu = () => {
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string>(CATALOG[0]?.slug ?? "");
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };
  const scheduleOpen = () => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpen(true), OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  useEffect(() => clearTimers, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeCat = CATALOG.find((c) => c.slug === activeSlug) ?? CATALOG[0];

  // Build the columns to display: prefer pinned children, fall back to all children.
  const { columns, hiddenCount } = useMemo(() => {
    if (!activeCat) return { columns: [] as Category[], hiddenCount: 0 };
    const pinned = pinnedChildren(activeCat);
    const source = pinned.length ? pinned : activeCat.children ?? [];
    const cols = source.slice(0, MAX_COLS);
    const hidden = Math.max(0, (activeCat.children?.length ?? 0) - cols.length);
    return { columns: cols, hiddenCount: hidden };
  }, [activeCat]);

  // "Deep" layout only when the MAJORITY of pinned columns actually have
  // grandchildren — otherwise the deep layout produces lopsided columns
  // (one filled, the rest collapsed to "Shop X →" links).
  const isDeep = useMemo(() => {
    if (columns.length === 0) return false;
    const withKids = columns.filter((c) => (c.children?.length ?? 0) >= 3).length;
    return withKids >= Math.ceil(columns.length / 2);
  }, [columns]);

  // Flat tiles: prefer pinned children, fall back to first N of all children.
  const flatTiles = useMemo(() => {
    if (!activeCat) return [] as Category[];
    const pinned = pinnedChildren(activeCat);
    const source = pinned.length ? pinned : activeCat.children ?? [];
    return source.slice(0, FLAT_TILE_LIMIT);
  }, [activeCat]);
  const flatHidden = Math.max(
    0,
    (activeCat?.children?.length ?? 0) - flatTiles.length,
  );

  const promo = activeCat ? PROMO_BY_CATEGORY[activeCat.slug] : undefined;

  return (
    <div
      className="relative"
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={scheduleOpen}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-5 text-[13px] font-bold uppercase tracking-[0.1em] text-sage-foreground shadow-sm transition-colors hover:bg-sage/90"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden />
        Browse Now
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {/* Anchored to header viewport, not the button — keeps it on-screen */}
      {open && (
        <div
          onMouseEnter={clearTimers}
          onMouseLeave={scheduleClose}
          role="region"
          aria-label="Shop categories"
          className="fixed left-1/2 top-[var(--mega-top,128px)] z-40 w-[min(1200px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-2xl ring-1 ring-foreground/[0.04] animate-in fade-in slide-in-from-top-2 duration-150"
          style={{ top: "var(--header-bottom, 128px)" }}
          ref={(el) => {
            if (!el) return;
            const header = document.querySelector("header");
            const rect = header?.getBoundingClientRect();
            if (rect) el.style.top = `${rect.bottom + 8}px`;
          }}
        >
          <div className="grid grid-cols-[240px_1fr_300px]">
            {/* ── Left rail ── */}
            <ul className="border-r border-header-border/60 bg-muted/30 py-2">
              {CATALOG.map((cat) => {
                const isActive = cat.slug === activeSlug;
                return (
                  <li key={cat.slug}>
                    <Link
                      to={categoryHref(cat.slug)}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setActiveSlug(cat.slug)}
                      onFocus={() => setActiveSlug(cat.slug)}
                      className={`group flex items-center gap-3 border-l-[3px] px-4 py-3 text-[13.5px] font-semibold transition-colors ${
                        isActive
                          ? "border-sage bg-card text-foreground"
                          : "border-transparent text-foreground/75 hover:bg-card/60 hover:text-foreground"
                      }`}
                    >
                      {cat.emoji && (
                        <span aria-hidden className="text-[17px] leading-none">
                          {cat.emoji}
                        </span>
                      )}
                      <span className="flex-1 truncate">{cat.name}</span>
                      <ChevronRight
                        className={`h-4 w-4 transition-all ${
                          isActive
                            ? "text-sage translate-x-0.5"
                            : "text-foreground/25 group-hover:text-foreground/50"
                        }`}
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* ── Middle pane ── */}
            <div className="min-w-0 px-7 py-6">
              {activeCat && (
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="text-[18px] font-extrabold tracking-tight text-foreground">
                      {activeCat.name}
                    </h3>
                    {activeCat.hint && (
                      <p className="mt-0.5 text-[12px] text-foreground/55">
                        {activeCat.hint}
                      </p>
                    )}
                  </div>
                  <Link
                    to={categoryHref(activeCat.slug)}
                    onClick={() => setOpen(false)}
                    className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-sage hover:underline"
                  >
                    Shop all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {isDeep ? (
                <>
                  <div className={`grid gap-x-7 gap-y-7 ${columnsClass(columns.length)}`}>
                    {columns.map((child) => {
                      const leaves = child.children ?? [];
                      const visibleLeaves = leaves.slice(0, MAX_LEAVES_PER_COL);
                      const hiddenLeaves = leaves.length - visibleLeaves.length;
                      return (
                        <div key={child.slug} className="min-w-0">
                          <Link
                            to={categoryHref(activeCat!.slug, child.slug)}
                            onClick={() => setOpen(false)}
                            className="block border-b border-header-border/60 pb-2 text-[12.5px] font-bold uppercase tracking-[0.1em] text-foreground hover:text-sage"
                          >
                            {child.name}
                          </Link>
                          {visibleLeaves.length > 0 ? (
                            <ul className="mt-3 space-y-2">
                              {visibleLeaves.map((leaf) => (
                                <li key={leaf.slug}>
                                  <Link
                                    to={categoryHref(activeCat!.slug, child.slug, leaf.slug)}
                                    onClick={() => setOpen(false)}
                                    className="block text-[12.5px] text-foreground/70 transition-colors hover:text-foreground"
                                  >
                                    {leaf.name}
                                  </Link>
                                </li>
                              ))}
                              {hiddenLeaves > 0 && (
                                <li>
                                  <Link
                                    to={categoryHref(activeCat!.slug, child.slug)}
                                    onClick={() => setOpen(false)}
                                    className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-sage hover:underline"
                                  >
                                    +{hiddenLeaves} more
                                    <ArrowRight className="h-3 w-3" />
                                  </Link>
                                </li>
                              )}
                            </ul>
                          ) : (
                            <Link
                              to={categoryHref(activeCat!.slug, child.slug)}
                              onClick={() => setOpen(false)}
                              className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-sage hover:underline"
                            >
                              Shop {child.name}
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {hiddenCount > 0 && (
                    <Link
                      to={categoryHref(activeCat!.slug)}
                      onClick={() => setOpen(false)}
                      className="mt-6 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-foreground/70 hover:text-sage"
                    >
                      View all {activeCat!.children?.length ?? 0} {activeCat!.name.toLowerCase()} categories
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </>
              ) : flatTiles.length > 0 ? (
                <>
                  <div className="grid grid-cols-3 gap-2.5">
                    {flatTiles.map((child) => (
                      <Link
                        key={child.slug}
                        to={categoryHref(activeCat!.slug, child.slug)}
                        onClick={() => setOpen(false)}
                        className="group flex items-center justify-between gap-2 rounded-lg border border-header-border/60 bg-background/60 px-3.5 py-3 text-[13px] font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-sage/60 hover:bg-sage-soft/40 hover:text-foreground hover:shadow-sm"
                      >
                        <span className="truncate">{child.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-foreground/30 transition-all group-hover:translate-x-0.5 group-hover:text-sage" />
                      </Link>
                    ))}
                  </div>
                  {flatHidden > 0 && (
                    <Link
                      to={categoryHref(activeCat!.slug)}
                      onClick={() => setOpen(false)}
                      className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-foreground/70 hover:text-sage"
                    >
                      View all {activeCat!.children?.length ?? 0} {activeCat!.name.toLowerCase()} categories
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </>
              ) : (
                // No children at all (e.g. Custom Printing) — fill with a hero CTA.
                <div className="flex h-full min-h-[280px] flex-col justify-between rounded-2xl bg-gradient-to-br from-sage-soft/60 via-background to-background p-6 ring-1 ring-header-border/50">
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-sage">
                      {activeCat?.emoji} {activeCat?.name}
                    </p>
                    <h4 className="mt-3 text-[22px] font-extrabold leading-tight text-foreground">
                      Make it personal.
                    </h4>
                    <p className="mt-2 max-w-[34ch] text-[13px] text-foreground/65">
                      {activeCat?.hint ?? `Browse all ${activeCat?.name}.`} Upload artwork or work with our team to design something one-of-a-kind.
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      to={categoryHref(activeCat!.slug)}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-background transition-colors hover:bg-sage hover:text-sage-foreground"
                    >
                      Start a custom order
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href="tel:8133247325"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-background px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground/40"
                    >
                      Call 813-324-7325
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* ── Right promo ── */}
            <div className="border-l border-header-border/60 p-3">
              {promo ? (
                <Link
                  to={promo.href}
                  onClick={() => setOpen(false)}
                  className="group relative flex h-full min-h-[360px] flex-col justify-end overflow-hidden rounded-2xl shadow-md ring-1 ring-foreground/5"
                >
                  <img
                    src={promo.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-foreground/95 via-foreground/55 to-transparent"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-foreground backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                    {promo.eyebrow}
                  </span>
                  <div className="relative p-5 text-background">
                    <p
                      className="text-[22px] font-bold leading-[1.1] tracking-tight"
                      style={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: "italic" }}
                    >
                      {promo.title}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-background px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground shadow-sm transition-all group-hover:translate-x-0.5 group-hover:bg-sage group-hover:text-sage-foreground">
                      {promo.cta}
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="h-full min-h-[360px] rounded-2xl bg-muted/40" />
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-header-border/60 bg-muted/30 px-6 py-3">
            <p className="text-[12px] text-foreground/55">
              Same-day balloon delivery across Tampa Bay
            </p>
            <Link
              to="/shop"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground hover:text-sage"
            >
              Shop all products
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

function columnsClass(n: number) {
  if (n <= 1) return "grid-cols-1";
  if (n === 2) return "grid-cols-2";
  if (n === 3) return "grid-cols-3";
  return "grid-cols-4";
}

export default ShopMenu;
