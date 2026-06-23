import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ClipboardList,
  Compass,
  Heart,
  Star,
} from "lucide-react";
import { iconForHub } from "@/lib/nav/hubIcons";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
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
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Top nav driven LIVE from the `woo_categories` table.
 * Each top-level Woo category becomes its own nav item with a mega-menu
 * dropdown that lists its child categories.
 */

const OPEN_DELAY = 50;
const CLOSE_DELAY = 160;
const PANEL_MAX_WIDTH = 1180;
const VIEWPORT_PAD = 16;
const CHILD_COLUMNS = 3;
const MAX_CHILDREN = 21;
const MAX_TOP_HUBS = 8;

// Color palette for child icons — cycles through distinctive hues so each row
// reads like the colorful reference mock.
const CHILD_ICON_COLORS = [
  "#22c55e", // green
  "#0ea5e9", // sky
  "#f59e0b", // amber
  "#ec4899", // pink
  "#8b5cf6", // violet
  "#f97316", // orange
  "#14b8a6", // teal
  "#eab308", // gold
  "#ef4444", // red
];
const colorForSlug = (slug: string) => {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return CHILD_ICON_COLORS[h % CHILD_ICON_COLORS.length];
};

/** Per-hub featured card backgrounds so every dropdown has its own look. */
const FEATURED_BG: Record<string, { url: string; bgColor: string }> = {
  "themes-occasions": { url: themesOccasionsBg.url, bgColor: "hsl(150, 30%, 95%)" },
  "birthdays": { url: birthdaysBg.url, bgColor: "hsl(160, 15%, 94%)" },
  "shop-by-color": { url: shopByColorBg.url, bgColor: "hsl(165, 15%, 93%)" },
  "balloons": { url: balloonsBg.url, bgColor: "hsl(160, 18%, 94%)" },
  "seasonal": { url: seasonalBg.url, bgColor: "hsl(210, 15%, 96%)" },
  "party-supplies": { url: partySuppliesBg.url, bgColor: "hsl(155, 18%, 94%)" },
  "costumes": { url: costumesBg.url, bgColor: "hsl(155, 10%, 96%)" },
};
const defaultFeatured = { url: featuredBg.url, bgColor: "hsl(150, 30%, 95%)" };
const featuredFor = (slug: string) => FEATURED_BG[slug] ?? defaultFeatured;

const iconFor = iconForHub;

// Hide internal/empty Woo categories from the public nav.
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

export const GroupedShopNavBar = () => {
  const { tree, loading, error } = useLiveWooCategories();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [anchorLeft, setAnchorLeft] = useState(0);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const hubs = tree
    .filter((h) => !HIDDEN_SLUGS.has(h.slug.toLowerCase()))
    .filter((h) => h.descendant_product_count > 0 || h.children.length > 0)
    .slice(0, MAX_TOP_HUBS);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const positionFor = (slug: string) => {
    const el = triggerRefs.current.get(slug);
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
      positionFor(slug);
      setOpenSlug(slug);
    }, OPEN_DELAY);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  };

  useEffect(() => clearTimers, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSlug(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!openSlug) return;
    const onResize = () => positionFor(openSlug);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSlug]);

  const openHub = hubs.find((h) => h.slug === openSlug) ?? null;

  return (
    <nav
      aria-label="Shop"
      className="flex w-full items-center justify-between gap-2 rounded-full border border-[hsl(var(--nav-border))] bg-[hsl(var(--nav-surface))] px-2 py-1.5 shadow-[0_10px_30px_-14px_rgba(15,30,60,0.14),inset_0_1px_1px_rgba(255,255,255,0.6)] font-rounded"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex items-center gap-0 min-w-0">
        {loading && hubs.length === 0 && (
          <li className="flex items-center px-4 text-[13px] text-foreground/60">
            Loading…
          </li>
        )}
        {!loading && hubs.length === 0 && (
          <li className="flex items-center px-4 text-[13px] text-foreground/60">
            {error ?? "Catalog coming soon"}
          </li>
        )}
        {hubs.map((hub) => {
          const isOpen = openSlug === hub.slug;
          const hasChildren = hub.children.length > 0;
          const Icon = iconFor(hub.slug);
          return (
            <li key={hub.slug} className="flex">
              <button
                ref={(el) => {
                  if (el) triggerRefs.current.set(hub.slug, el);
                  else triggerRefs.current.delete(hub.slug);
                }}
                type="button"
                onMouseEnter={() => scheduleOpen(hub.slug)}
                onFocus={() => scheduleOpen(hub.slug)}
                onClick={() => {
                  if (isOpen) setOpenSlug(null);
                  else {
                    positionFor(hub.slug);
                    setOpenSlug(hub.slug);
                  }
                }}
                aria-expanded={isOpen}
                aria-haspopup={hasChildren ? "true" : undefined}
                className={`group/trigger relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[12.5px] font-extrabold tracking-[-0.005em] whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/50 ${
                  isOpen
                    ? "bg-[hsl(214,88%,52%)]/10 text-[hsl(220,55%,18%)]"
                    : "text-[hsl(220,55%,18%)] hover:bg-[hsl(var(--nav-surface-hover))] hover:text-[hsl(220,60%,12%)]"
                }`}
              >
                {hub.slug === "costumes" || hub.slug === "party-supplies" ? (
                  <img
                    src={hub.slug === "costumes" ? costumeMask.url : partyPopper.url}
                    alt=""
                    aria-hidden
                    className={`h-[18px] w-[18px] object-contain transition-all duration-200 ${
                      isOpen
                        ? "scale-110"
                        : "group-hover/trigger:scale-110 group-hover/trigger:rotate-[8deg]"
                    }`}
                  />
                ) : (
                  <Icon
                    className={`h-[15px] w-[15px] transition-all duration-200 ${
                      isOpen
                        ? "text-sage scale-110"
                        : "text-[hsl(214,75%,45%)] group-hover/trigger:text-sage group-hover/trigger:scale-110 group-hover/trigger:rotate-[8deg]"
                    }`}
                    aria-hidden
                    strokeWidth={2.25}
                  />
                )}
                <span>{hub.name.replace(/&amp;/g, "&")}</span>
                {hasChildren && (
                  <ChevronDown
                    className={`h-3 w-3 text-[hsl(218,30%,40%)]/60 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                )}
                {/* Active dot */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-1 w-1 rounded-full bg-sage transition-opacity duration-200 ${
                    isOpen ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>

      {/* Right side — Studio links */}
      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/balloon-book"
          className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[11px] font-black uppercase tracking-[0.08em] text-white shadow-[0_4px_14px_-3px_hsl(214,88%,52%/0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-5px_hsl(214,88%,52%/0.55)] active:scale-[0.97]"
          style={{ background: "var(--gradient-primary)" }}
        >
          <BookOpen className="h-[13px] w-[13px] transition-transform duration-200 group-hover:rotate-[-6deg]" aria-hidden strokeWidth={2.5} />
          Balloon Book
        </Link>
        <Link
          to="/balloon-menu"
          className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[11px] font-black uppercase tracking-[0.08em] text-white shadow-[0_4px_14px_-3px_hsl(158,58%,32%/0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-5px_hsl(158,58%,32%/0.55)] active:scale-[0.97]"
          style={{ background: "var(--gradient-sage)" }}
        >
          <ClipboardList className="h-[13px] w-[13px] transition-transform duration-200 group-hover:rotate-[6deg]" aria-hidden strokeWidth={2.5} />
          Balloon Menu
        </Link>
      </div>

      <HubPanel
        hub={openHub}
        isOpen={!!openHub}
        anchorLeft={anchorLeft}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
        onClose={() => setOpenSlug(null)}
      />
    </nav>
  );
};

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
    const header = document.querySelector("header");
    const rect = header?.getBoundingClientRect();
    if (rect) setTopPx(rect.bottom + 6);
  }, [isOpen, anchorLeft, hub?.slug]);

  const childrenAll = hub ? hub.children.slice(0, MAX_CHILDREN) : [];
  const hidden = hub ? Math.max(0, hub.children.length - childrenAll.length) : 0;
  const cleanName = (s: string) => s.replace(/&amp;/g, "&");
  const perCol = Math.ceil(childrenAll.length / CHILD_COLUMNS) || 1;
  const columns: Array<typeof childrenAll> = Array.from(
    { length: CHILD_COLUMNS },
    (_, i) => childrenAll.slice(i * perCol, (i + 1) * perCol),
  );

  const colLabels = ["Browse", "More", "Also In"] as const;
  const colIcons = [Compass, Star, Heart] as const;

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
        transitionDuration: "260ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transformOrigin: "top left",
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? "translateY(0) scale(1)" : "translateY(-6px) scale(0.985)",
        pointerEvents: isOpen ? "auto" : "none",
        willChange: "opacity, transform",
      }}
      className="fixed z-40 overflow-hidden rounded-[20px] border border-[rgba(6,37,74,0.08)] bg-white text-foreground shadow-[0_24px_70px_rgba(3,26,54,0.16)]"
    >
      {hub && (
        <div className="grid grid-cols-12 gap-0 bg-white">
          {/* Left — header + category columns */}
          <div className="col-span-12 p-6 md:col-span-8 md:p-8">
            {/* Header */}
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
                className="group/all inline-flex items-center gap-1.5 border-b-2 border-[hsl(155,42%,38%)] pb-1 text-[12px] font-black uppercase tracking-[0.16em] text-[hsl(155,42%,38%)] transition-colors hover:text-[hsl(155,48%,28%)]"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5" />
              </Link>
            </div>

            {/* Columns */}
            {childrenAll.length > 0 ? (
              <div
                className="grid gap-x-10 pt-5"
                style={{ gridTemplateColumns: `repeat(${CHILD_COLUMNS}, minmax(0, 1fr))` }}
              >
                {columns.map((col, ci) => {
                  return (
                    <div key={ci} className="min-w-0 flex flex-col">
                      {/* Items */}
                      <ul className="space-y-1 flex-1">
                        {col.map((child) => {
                          const Icon = subcategoryIcon(hub.slug, child.slug);
                          const color = colorForSlug(child.slug);
                          return (
                            <li key={child.slug}>
                              <Link
                                to={categoryHref(hub.slug, child.slug)}
                                onClick={onClose}
                                className="group/link flex min-h-[40px] items-center gap-3 rounded-lg pl-1 pr-2 text-[14px] font-semibold text-[#07192f] transition-colors duration-150 hover:text-[hsl(155,42%,38%)]"
                              >
                                <span
                                  aria-hidden
                                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center"
                                  style={{ color }}
                                >
                                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                                </span>
                                <span className="flex-1 truncate">{cleanName(child.name)}</span>
                                {child.descendant_product_count > 0 && (
                                  <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[#97a2af]">
                                    {child.descendant_product_count}
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Column footer */}
                      <Link
                        to={categoryHref(hub.slug)}
                        onClick={onClose}
                        className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[hsl(155,42%,38%)] hover:text-[hsl(155,48%,28%)]"
                      >
                        Shop {colLabels[ci]}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="pt-6 text-[14px] text-foreground/55">
                Browse all products in this category.
              </div>
            )}
          </div>

          {/* Right — featured promo card */}
          <aside className="col-span-12 p-6 md:col-span-4 md:p-6 md:pl-3">
            {(() => {
              const featured = featuredFor(hub.slug);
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
                  {/* Readability overlay so text/CTA stay legible over photo */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.55) 32%, rgba(255,255,255,0) 55%, rgba(7,25,47,0.18) 100%)",
                    }}
                  />
                  <div className="relative z-10">
                    <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[hsl(155,42%,38%)]">
                      Featured
                    </p>
                    <h3 className="mt-2 font-display text-[22px] font-black leading-[1.2] tracking-[-0.02em] text-[#07192f]">
                      Everything you need for {cleanName(hub.name).toLowerCase()}
                    </h3>
                    <p className="mt-3 text-[13px] leading-[1.55] text-[#5d6b7c]">
                      Hand-picked {cleanName(hub.name).toLowerCase()}, ready to ship same-day across Tampa Bay.
                    </p>
                  </div>

                  <Link
                    to={categoryHref(hub.slug)}
                    onClick={onClose}
                    className="group/cta relative z-10 mt-8 inline-flex h-12 w-full items-center justify-between gap-2 rounded-full px-5 text-[12px] font-black uppercase tracking-[0.14em] text-white transition-all hover:-translate-y-0.5"
                    style={{
                      background: "linear-gradient(135deg,hsl(158,48%,18%),hsl(158,52%,12%))",
                      boxShadow: "0 10px 24px hsl(158 50% 15% / 0.28)",
                    }}
                  >
                    Shop {cleanName(hub.name)}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                  </Link>
                </div>
              );
            })()}
          </aside>
        </div>
      )}
    </div>
  );
}

export default GroupedShopNavBar;