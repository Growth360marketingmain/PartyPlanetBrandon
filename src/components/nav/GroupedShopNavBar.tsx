import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronDown, ClipboardList, ShoppingBag, Sparkles, Heart } from "lucide-react";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

/**
 * Top nav driven LIVE from the `woo_categories` table.
 * Each top-level Woo category becomes its own nav item with a mega-menu
 * dropdown that lists its child categories. Plus a bright "Sale" pill.
 */

const OPEN_DELAY = 50;
const CLOSE_DELAY = 160;
const PANEL_MAX_WIDTH = 960;
const VIEWPORT_PAD = 16;
const CHILD_COLUMNS = 3;
const MAX_CHILDREN = 18;
const MAX_TOP_HUBS = 8;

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

/** Emoji per top-level hub slug (falls back to 🎉). */
const HUB_EMOJI: Record<string, string> = {
  "party-supplies": "🎉",
  "seasonal": "❄️",
  "seasonal-holiday": "❄️",
  "shop-by-color": "🎨",
  "themes-occasions": "🎁",
  "balloons": "🎈",
  "balloons-bouquets": "🎈",
  "birthdays": "🎂",
  "graduation": "🎓",
  "costumes": "🎭",
  "weddings": "💍",
  "baby-shower": "🍼",
  "bridal-shower": "👰",
  "anniversary": "💝",
};

/** Emoji per child link, matched by slug substring then name keyword. */
const CHILD_EMOJI_RULES: Array<[RegExp, string]> = [
  [/bead/i, "🟢"], [/cater/i, "🍽️"], [/gift\s*bag/i, "🛍️"], [/favor\s*bag/i, "🛍️"],
  [/party\s*favor/i, "⭐"], [/sash/i, "🎀"], [/tiara|crown/i, "👑"], [/button/i, "🔘"],
  [/curtain/i, "🎪"], [/hair/i, "🧴"], [/pinata|piñata/i, "🪅"], [/silly/i, "🎊"],
  [/tissue/i, "🧻"], [/candle/i, "🕯️"], [/paper\s*shred|shred/i, "💛"],
  [/puff/i, "🔵"], [/streamer/i, "〰️"], [/wrap/i, "🎁"], [/balloon/i, "🎈"],
  [/cake|birthday/i, "🎂"], [/grad/i, "🎓"], [/wedding|brid/i, "💍"], [/baby/i, "🍼"],
  [/hallow/i, "🎃"], [/christmas|xmas/i, "🎄"], [/easter/i, "🐰"], [/valentine/i, "💝"],
  [/star/i, "⭐"], [/heart/i, "❤️"], [/unicorn/i, "🦄"], [/mermaid/i, "🧜‍♀️"],
  [/shark/i, "🦈"], [/pirate/i, "🏴‍☠️"], [/dino/i, "🦖"], [/sport|ball/i, "⚽"],
  [/music/i, "🎵"], [/disco/i, "🪩"], [/flower|floral/i, "🌸"], [/gold/i, "🟡"],
  [/silver/i, "⚪"], [/pink/i, "🌷"], [/blue/i, "🔵"], [/red/i, "🔴"],
  [/green/i, "🟢"], [/purple|violet/i, "🟣"], [/black/i, "⚫"], [/white/i, "⚪"],
  [/orange/i, "🟠"], [/yellow/i, "🟡"],
];

function childEmoji(slug: string, name: string): string {
  const hay = `${slug} ${name}`;
  for (const [re, e] of CHILD_EMOJI_RULES) if (re.test(hay)) return e;
  return "✨";
}

const COL_META = [
  { label: "Browse", emoji: "🛍️", Icon: ShoppingBag },
  { label: "More", emoji: "✨", Icon: Sparkles },
  { label: "Also In", emoji: "💚", Icon: Heart },
] as const;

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
      className="flex w-full items-stretch justify-between h-full"
      onMouseLeave={scheduleClose}
    >
      <ul className="flex items-stretch gap-0.5 pl-4">
        {loading && hubs.length === 0 && (
          <li className="flex items-center px-5 text-[13px] text-background/70">
            Loading…
          </li>
        )}
        {!loading && hubs.length === 0 && (
          <li className="flex items-center px-5 text-[13px] text-background/70">
            {error ?? "Catalog coming soon"}
          </li>
        )}
        {hubs.map((hub) => {
          const isOpen = openSlug === hub.slug;
          const hasChildren = hub.children.length > 0;
          const emoji = HUB_EMOJI[hub.slug.toLowerCase()] ?? "🎉";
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
                className={`group/trigger relative inline-flex h-full items-center gap-2.5 px-5 text-[12px] font-extrabold uppercase tracking-[0.055em] whitespace-nowrap border-r border-white/10 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 ${
                  isOpen
                    ? "text-white bg-gradient-to-br from-emerald-400/30 to-emerald-700/50"
                    : "text-white/90 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="text-[20px] leading-none saturate-[1.1]" aria-hidden>{emoji}</span>
                <span>{hub.name.replace(/&amp;/g, "&")}</span>
                {hasChildren && (
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-white/80 transition-transform duration-300 ${isOpen ? "rotate-180 opacity-100" : "opacity-80 group-hover/trigger:opacity-100"}`}
                    aria-hidden
                  />
                )}
                {/* Active gradient pill underline */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute inset-x-[22px] bottom-0 h-[3px] rounded-full transition-opacity duration-300 ${
                    isOpen ? "opacity-100" : "opacity-0 group-hover/trigger:opacity-60"
                  }`}
                  style={{ background: "linear-gradient(90deg,#73ffc8,#35a8ff)" }}
                />
              </button>
            </li>
          );
        })}
      </ul>

      {/* Right side — Studio links (visually separated from category nav) */}
      <div className="flex items-center gap-2.5 pl-4 pr-1">
        <span aria-hidden className="mr-1 h-7 w-px bg-gradient-to-b from-transparent via-gold/40 to-transparent" />
        <Link
          to="/balloon-book"
          className="group relative block rounded-full p-[2px] transition-transform duration-300 hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, hsl(var(--gold)) 0%, hsl(44 70% 78%) 50%, hsl(var(--gold)) 100%)" }}
        >
          <span className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-background pl-2 pr-4 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-party-green-deep">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-party-green text-background">
              <BookOpen className="h-3 w-3" aria-hidden strokeWidth={2.5} />
            </span>
            Balloon Book
          </span>
        </Link>
        <Link
          to="/balloon-menu"
          className="group relative block rounded-full p-[2px] transition-transform duration-300 hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, hsl(var(--gold)) 0%, hsl(44 70% 78%) 50%, hsl(var(--gold)) 100%)" }}
        >
          <span className="relative inline-flex h-9 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-background pl-2 pr-4 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-party-green-deep">
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-10 w-10 -skew-x-12 bg-gold/40 opacity-0 transition-all duration-500 group-hover:left-[120%] group-hover:opacity-100" />
            <span className="grid h-6 w-6 place-items-center rounded-full bg-party-green text-background">
              <ClipboardList className="h-3 w-3" aria-hidden strokeWidth={2.75} />
            </span>
            Balloon Menu
          </span>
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
  // Distribute sequentially (6 per column) so column reads top-to-bottom.
  const perCol = Math.ceil(childrenAll.length / CHILD_COLUMNS) || 1;
  const columns: Array<typeof childrenAll> = Array.from(
    { length: CHILD_COLUMNS },
    (_, i) => childrenAll.slice(i * perCol, (i + 1) * perCol),
  );
  const hubEmoji = hub ? HUB_EMOJI[hub.slug.toLowerCase()] ?? "🎉" : "🎉";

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
      className="fixed z-40 overflow-hidden rounded-[18px] border border-[rgba(6,37,74,0.08)] text-foreground shadow-[0_24px_70px_rgba(3,26,54,0.16)]"
    >
      {hub && (
        <div
          className="grid grid-cols-12 gap-0"
          style={{ background: "linear-gradient(135deg,#ffffff 0%,#ffffff 58%,#f6fbff 100%)" }}
        >
          {/* Left — category columns */}
          <div className="col-span-12 p-7 md:col-span-8 md:p-8">
            <div className="flex items-end justify-between gap-6 border-b border-[rgba(7,25,47,0.08)] pb-5">
              <div>
                <p className="text-[10.5px] font-black uppercase tracking-[0.28em] text-emerald-700">
                  Shop
                </p>
                <h4 className="mt-1.5 font-display text-[26px] font-black leading-[1.05] tracking-[-0.025em] text-[#07192f]">
                  {cleanName(hub.name)}
                </h4>
              </div>
              <Link
                to={categoryHref(hub.slug)}
                onClick={onClose}
                className="group/all inline-flex items-center gap-1.5 border-b border-emerald-700/80 pb-1 text-[11px] font-black uppercase tracking-[0.14em] text-emerald-700 transition-colors hover:text-emerald-800"
              >
                View all
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover/all:translate-x-0.5" />
              </Link>
            </div>
            {childrenAll.length > 0 ? (
              <div
                className="grid gap-x-6 pt-6"
                style={{ gridTemplateColumns: `repeat(${CHILD_COLUMNS}, minmax(0, 1fr))` }}
              >
                {columns.map((col, ci) => (
                  <div
                    key={ci}
                    className={`min-w-0 ${ci < CHILD_COLUMNS - 1 ? "md:pr-6 md:border-r md:border-[rgba(6,37,74,0.08)]" : ""}`}
                  >
                    <div className="mb-3 flex items-center gap-2 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#6f7c8c]">
                      <span
                        className="grid h-6 w-6 place-items-center rounded-full text-[12px]"
                        style={{ background: "linear-gradient(135deg,#e9f8f3,#eaf4ff)" }}
                        aria-hidden
                      >
                        {COL_META[ci]?.emoji ?? "✨"}
                      </span>
                      {COL_META[ci]?.label ?? "More"}
                    </div>
                    <ul className="space-y-0.5">
                      {col.map((child) => (
                        <li key={child.slug} className="group/link">
                          <Link
                            to={categoryHref(hub.slug, child.slug)}
                            onClick={onClose}
                            className="grid min-h-[34px] grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg px-2 text-[13px] font-semibold text-[#07192f] transition-colors duration-150 hover:bg-emerald-50/70 hover:text-emerald-700"
                          >
                            <span className="text-center text-[15px] leading-none" aria-hidden>
                              {childEmoji(child.slug, child.name)}
                            </span>
                            <span className="truncate">{cleanName(child.name)}</span>
                            {child.descendant_product_count > 0 && (
                              <span className="shrink-0 text-[11px] font-bold tabular-nums text-[#97a2af]">
                                {child.descendant_product_count}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={categoryHref(hub.slug)}
                      onClick={onClose}
                      className="mt-4 inline-flex items-center gap-1 text-[10.5px] font-black uppercase tracking-[0.14em] text-emerald-700 hover:text-emerald-800"
                    >
                      Shop {COL_META[ci]?.label ?? "More"} →
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pt-9 text-[14px] text-foreground/55">
                Browse all products in this category.
              </div>
            )}
            {hidden > 0 && (
              <div className="mt-5">
                <Link
                  to={categoryHref(hub.slug)}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-emerald-700 hover:underline"
                >
                  +{hidden} more in {cleanName(hub.name)}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          {/* Right — featured promo card (compact, contained) */}
          <aside
            className="relative col-span-12 flex flex-col justify-between overflow-hidden border-t border-[rgba(6,37,74,0.08)] p-7 md:col-span-4 md:border-l md:border-t-0"
            style={{
              background:
                "radial-gradient(120% 80% at 100% 0%, rgba(0,168,121,0.16), transparent 55%), radial-gradient(120% 80% at 100% 100%, rgba(0,107,214,0.14), transparent 55%), linear-gradient(160deg,#f0fbf7 0%,#f6fbff 100%)",
            }}
          >
            {/* Decorative balloon glyphs, contained */}
            <span
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                width: 84, height: 108, right: 18, top: 24,
                borderRadius: "50% 50% 48% 52%",
                background: "linear-gradient(145deg,#7bffd4,#00a879 65%,#00745e)",
                boxShadow: "inset -10px -14px 20px rgba(3,26,54,0.16), 0 12px 22px rgba(3,26,54,0.12)",
              }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                width: 64, height: 80, right: 96, top: 80,
                borderRadius: "50% 50% 48% 52%",
                background: "linear-gradient(145deg,#70c8ff,#006bd6 70%,#064fa8)",
                boxShadow: "inset -8px -10px 16px rgba(3,26,54,0.16), 0 10px 18px rgba(3,26,54,0.12)",
                opacity: 0.9,
              }}
            />

            <div className="relative z-10 max-w-[230px]">
              <p className="text-[10.5px] font-black uppercase tracking-[0.28em] text-emerald-700">
                Featured
              </p>
              <h3 className="mt-2 font-display text-[20px] font-black leading-[1.18] tracking-[-0.02em] text-[#07192f]">
                Everything for {cleanName(hub.name).toLowerCase()}
              </h3>
              <p className="mt-2.5 text-[12.5px] leading-[1.55] text-[#6f7c8c]">
                Hand-picked essentials, ready to ship same-day across Tampa Bay.
              </p>
            </div>

            <Link
              to={categoryHref(hub.slug)}
              onClick={onClose}
              className="group/cta relative z-10 mt-6 flex h-11 items-center justify-between rounded-full px-5 text-[11px] font-black uppercase tracking-[0.14em] text-white transition-all hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg,#00a879,#006b57)",
                boxShadow: "0 12px 24px rgba(0,107,87,0.28)",
              }}
            >
              Shop {cleanName(hub.name)}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default GroupedShopNavBar;