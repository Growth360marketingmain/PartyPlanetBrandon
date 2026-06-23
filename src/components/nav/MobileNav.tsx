import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  MapPin,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  type Category,
  type CatalogMode,
  categoryHref,
} from "@/config/catalog";
import {
  useHydratedCatalog,
  flattenIn,
  topsByModeIn,
} from "@/lib/woo/useWooCategories";
import balloonsImg from "@/assets/mega-menu/v2/balloons.webp";
import birthdaysImg from "@/assets/mega-menu/v2/birthdays.webp";
import costumesImg from "@/assets/mega-menu/v2/costumes.webp";
import seasonalImg from "@/assets/mega-menu/v2/seasonal.webp";
import partyImg from "@/assets/mega-menu/v2/party-supplies.webp";
import themesImg from "@/assets/mega-menu/v2/themes-occasions.webp";
import customImg from "@/assets/mega-menu/v2/custom-printing.webp";

type CatMeta = {
  image: string;
  eyebrow: string;
  title: string;
  /** tailwind gradient pair for accents */
  from: string;
  to: string;
};

const META: Record<string, CatMeta> = {
  balloons: { image: balloonsImg, eyebrow: "Featured", title: "Custom balloon bouquets", from: "from-rose-400/30", to: "to-amber-300/30" },
  birthdays: { image: birthdaysImg, eyebrow: "Bestseller", title: "Themed birthday kits", from: "from-pink-400/30", to: "to-purple-400/30" },
  costumes: { image: costumesImg, eyebrow: "Trending", title: "Halloween & dress-up", from: "from-orange-500/30", to: "to-red-500/30" },
  seasonal: { image: seasonalImg, eyebrow: "In season", title: "Holiday décor & supplies", from: "from-amber-400/30", to: "to-emerald-400/30" },
  "party-supplies": { image: partyImg, eyebrow: "Essentials", title: "Tableware, favors & décor", from: "from-sky-400/30", to: "to-violet-400/30" },
  "themes-occasions": { image: themesImg, eyebrow: "Plan ahead", title: "Showers, sports & more", from: "from-emerald-400/30", to: "to-teal-400/30" },
  "custom-printing": { image: customImg, eyebrow: "Made for you", title: "Personalized signs & banners", from: "from-indigo-400/30", to: "to-fuchsia-400/30" },
};

type Trigger = "hamburger" | "pill" | "tab";

export const MobileNav = ({ trigger = "hamburger" }: { trigger?: Trigger }) => {
  const { catalog } = useHydratedCatalog();
  const [open, setOpen] = useState(false);
  const [stack, setStack] = useState<Category[]>([]);
  const [mode, setMode] = useState<CatalogMode>("type");
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  // Preserve scroll position per level
  const scrollMemo = useRef<Record<string, number>>({});
  const prevKeyRef = useRef<string>("root");
  // Swipe-to-close tracking
  const touchStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const swipeLocked = useRef(false);

  // reset on close
  useEffect(() => {
    if (!open) {
      const t = window.setTimeout(() => {
        setStack([]);
        setQuery("");
        scrollMemo.current = {};
        prevKeyRef.current = "root";
      }, 250);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const trimmed = query.trim().toLowerCase();
  const isSearching = trimmed.length > 0 && stack.length === 0;

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return flattenIn(catalog)
      .filter(({ node }) => node.name.toLowerCase().includes(trimmed))
      .slice(0, 30);
  }, [isSearching, trimmed, catalog]);

  const close = () => setOpen(false);
  const navigate = () => close();
  const drillIn = (cat: Category) => setStack((s) => [...s, cat]);
  const back = () => setStack((s) => s.slice(0, -1));

  const current = stack[stack.length - 1];
  const visibleTops = topsByModeIn(catalog, mode);
  const rootSlug = stack[0]?.slug;
  const levelKey = isSearching ? "search" : stack.map((s) => s.slug).join("/") || "root";

  // Save scroll on level change, restore for known levels
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // save previous
    scrollMemo.current[prevKeyRef.current] = el.scrollTop;
    const next = scrollMemo.current[levelKey] ?? 0;
    // restore after paint
    requestAnimationFrame(() => {
      el.scrollTo({ top: next });
    });
    prevKeyRef.current = levelKey;
  }, [levelKey]);

  // Swipe-left to close (only when not scrolling vertically)
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY, t: Date.now() };
    swipeLocked.current = false;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const start = touchStart.current;
    if (!start || swipeLocked.current) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // If user is scrolling vertically, lock out swipe-close
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
      swipeLocked.current = true;
    }
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || swipeLocked.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dt = Date.now() - start.t;
    // horizontal left swipe: fast, long, mostly horizontal
    if (dx < -60 && Math.abs(dy) < 40 && dt < 500) {
      close();
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger === "tab" ? (
          <button
            type="button"
            aria-label="Browse categories"
            className="flex h-full w-full flex-col items-center justify-center gap-1 text-foreground/75 transition-colors active:text-party-green"
          >
            <LayoutGrid className="h-[22px] w-[22px]" strokeWidth={2.1} aria-hidden />
            <span className="text-[10.5px] font-semibold tracking-tight">Browse</span>
          </button>
        ) : trigger === "pill" ? (
          <button
            type="button"
            aria-label="Browse categories"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-sage-foreground shadow-sm transition-colors hover:bg-sage/90"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden />
            Browse
          </button>
        ) : (
          <button
            type="button"
            aria-label="Open menu"
            className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors -ml-1"
          >
            <LayoutGrid className="h-6 w-6" />
          </button>
        )}
      </SheetTrigger>

      <SheetContent
        side="left"
        aria-modal="true"
        className="w-screen sm:max-w-[440px] md:max-w-[520px] bg-white p-0 flex flex-col gap-0 [&>button]:hidden"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <VisuallyHidden>
          <SheetTitle>Browse categories</SheetTitle>
          <SheetDescription>
            Navigate the Party Planet store by type or occasion.
          </SheetDescription>
        </VisuallyHidden>
        {/* Sticky header */}
        <div
          className="relative z-10 bg-white"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="flex h-16 items-center justify-between px-5">
            {stack.length > 0 ? (
              <button
                onClick={back}
                aria-label="Back"
                className="-ml-2 flex h-11 items-center gap-1 px-2 text-[13px] font-normal text-foreground/60 hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="truncate max-w-[140px]">
                  {stack.length > 1 ? stack[stack.length - 2].name : "Browse"}
                </span>
              </button>
            ) : (
              <span
                className="text-[22px] italic text-foreground"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                Party Planet
              </span>
            )}
            {stack.length > 0 && (
              <span
                className="absolute left-1/2 -translate-x-1/2 truncate text-[16px] italic max-w-[55%] text-center text-foreground"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {current?.name ?? ""}
              </span>
            )}
            <button
              onClick={close}
              aria-label="Close menu"
              className="-mr-2 flex h-10 w-10 items-center justify-center text-foreground/50 hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {stack.length === 0 && (
            <div className="px-5 pb-5 pt-1 space-y-5">
              <label className="relative block">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search our collection…"
                  className="h-11 w-full border-0 border-b border-stone-300 bg-transparent pl-0 pr-9 text-[14px] text-foreground placeholder:text-foreground/40 transition-colors focus:border-party-green focus:outline-none focus:ring-0"
                />
                <Search className="pointer-events-none absolute right-7 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-foreground/40 hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </label>

              {!isSearching && (
                <div
                  role="tablist"
                  className="grid grid-cols-2 gap-1 rounded-full bg-stone-100 p-1"
                >
                  {(["type", "occasion"] as const).map((m) => {
                    const active = m === mode;
                    return (
                      <button
                        key={m}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-all ${
                          active
                            ? "bg-white text-foreground shadow-sm"
                            : "text-foreground/50 hover:text-foreground/80"
                        }`}
                      >
                        {m === "type" ? "By Type" : "By Occasion"}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable body */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <div
            key={levelKey}
            style={{ animation: "mn-slide-in 300ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
          >
            {isSearching ? (
              <SearchResults results={searchResults} onPick={navigate} query={trimmed} />
            ) : stack.length === 0 ? (
              <RootLevel tops={visibleTops} onDrillIn={drillIn} onPick={navigate} />
            ) : (
              <CategoryLevel
                chain={stack.map((s) => s.slug)}
                category={current!}
                rootSlug={rootSlug ?? current!.slug}
                onDrillIn={drillIn}
                onPick={navigate}
              />
            )}
          </div>
          <style>{`
            @keyframes mn-slide-in {
              from { opacity: 0; transform: translateX(14px); }
              to   { opacity: 1; transform: translateX(0); }
            }
          `}</style>
        </div>

      </SheetContent>
    </Sheet>
  );
};

/* ─── Root level ─── */
const RootLevel = ({
  tops,
  onDrillIn,
  onPick,
}: {
  tops: Category[];
  onDrillIn: (c: Category) => void;
  onPick: () => void;
}) => (
  <div className="flex min-h-full flex-col">
    {/* Typographic category list */}
    <nav className="px-5 py-2">
      <ul>
        {tops.map((cat, i) => {
          const hasChildren = !!cat.children?.length;
          const isLast = i === tops.length - 1;
          const Row = (
            <div
              className={`group flex items-center justify-between py-4 transition-all duration-200 hover:pl-2 ${
                isLast ? "" : "border-b border-stone-100"
              }`}
            >
              <span className="text-[18px] font-light text-foreground/85 transition-colors group-hover:text-party-green">
                {cat.name}
              </span>
              <ChevronRight className="h-4 w-4 text-stone-300 transition-colors group-hover:text-[hsl(var(--gold))]" strokeWidth={2} />
            </div>
          );
          return (
            <li key={cat.slug}>
              {hasChildren ? (
                <button type="button" onClick={() => onDrillIn(cat)} className="block w-full text-left">
                  {Row}
                </button>
              ) : (
                <Link to={categoryHref(cat.slug)} onClick={onPick} className="block">
                  {Row}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>

    {/* Utility & footer band */}
    <div className="mt-auto bg-stone-50 px-5 py-6 space-y-6">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
        <UtilityLink href="/auth" icon={<User className="h-[18px] w-[18px]" strokeWidth={1.5} />} label="Account" />
        <UtilityLink href="/cart" icon={<Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />} label="Cart" />
        <UtilityLink href="/contact" icon={<MapPin className="h-[18px] w-[18px]" strokeWidth={1.5} />} label="Store Locator" />
        <UtilityLink href="tel:8133247325" icon={<Phone className="h-[18px] w-[18px]" strokeWidth={1.5} />} label="Contact Us" />
      </div>

      <div
        className="flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-[10px] font-medium uppercase tracking-[0.18em] text-foreground/40"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <a href="/about" className="hover:text-foreground/70 transition-colors">About</a>
        <a href="/contact" className="hover:text-foreground/70 transition-colors">Delivery</a>
        <a href="/color-chart" className="hover:text-foreground/70 transition-colors">Color Chart</a>
        <a href="/contact" className="hover:text-foreground/70 transition-colors">FAQ</a>
      </div>
    </div>
  </div>
);

const UtilityLink = ({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) => (
  <a
    href={href}
    className="flex items-center gap-3 text-[13px] font-light text-foreground/70 transition-colors hover:text-foreground"
  >
    <span className="text-party-green">{icon}</span>
    {label}
  </a>
);

/* ─── Category level (drilled in) ─── */
const CategoryLevel = ({
  chain,
  category,
  rootSlug,
  onDrillIn,
  onPick,
}: {
  chain: string[];
  category: Category;
  rootSlug: string;
  onDrillIn: (c: Category) => void;
  onPick: () => void;
}) => {
  const isTopLevel = chain.length === 1;
  const meta = isTopLevel ? META[category.slug] : undefined;
  const children = category.children ?? [];

  return (
    <div className="pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {meta && (
        <div className="px-5 pt-4">
          <Link
            to={categoryHref(...chain)}
            onClick={onPick}
            className="group relative flex aspect-[21/9] flex-col justify-end overflow-hidden rounded-xl ring-1 ring-foreground/5"
          >
            <img
              src={meta.image}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent"
            />
            <div className="relative p-4 text-background">
              <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-background/75">
                {meta.eyebrow}
              </span>
              <p
                className="mt-1 text-[20px] italic leading-[1.15]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {meta.title}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em]">
                Shop all
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        </div>
      )}

      {!meta && (
        <Link
          to={categoryHref(...chain)}
          onClick={onPick}
          className="mx-5 mt-4 flex items-center justify-between border-b border-stone-200 px-0 py-3 text-[12px] font-medium uppercase tracking-[0.18em] text-foreground/60 hover:text-foreground"
        >
          Shop all {category.name}
          <ArrowRight className="h-3.5 w-3.5 text-[hsl(var(--gold))]" />
        </Link>
      )}

      <ul className="mt-2 px-5">
        {children.map((child) => {
          const childChain = [...chain, child.slug];
          const hasGrand = !!child.children?.length;
          const isLast = false;
          const Row = (
            <div className="group flex items-center justify-between border-b border-stone-100 py-4 transition-all duration-200 hover:pl-2">
              <span className="text-[16px] font-light text-foreground/85 transition-colors group-hover:text-party-green">
                {child.name}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-stone-300 transition-colors group-hover:text-[hsl(var(--gold))]" strokeWidth={2} />
            </div>
          );
          return (
            <li key={child.slug}>
              {hasGrand ? (
                <button type="button" onClick={() => onDrillIn(child)} className="block w-full text-left">
                  {Row}
                </button>
              ) : (
                <Link to={categoryHref(...childChain)} onClick={onPick} className="block">
                  {Row}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ─── Search results ─── */
const Highlight = ({ text, query }: { text: string; query: string }) => {
  if (!query) return <>{text}</>;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-[hsl(var(--gold))]/20 text-foreground rounded-sm px-0.5">
        {text.slice(i, i + query.length)}
      </mark>
      {text.slice(i + query.length)}
    </>
  );
};

const SearchResults = ({
  results,
  onPick,
  query,
}: {
  results: Array<{ chain: string[]; node: Category }>;
  onPick: () => void;
  query: string;
}) => {
  if (results.length === 0) {
    return (
      <p className="px-6 py-12 text-center text-[13.5px] text-foreground/55">
        No categories match "{query}".
      </p>
    );
  }
  return (
    <ul className="divide-y divide-stone-100 px-2">
      {results.map(({ chain, node }) => {
        const breadcrumb = chain.slice(0, -1).join(" › ");
        return (
          <li key={chain.join("/")}>
            <Link
              to={categoryHref(...chain)}
              onClick={onPick}
              className="flex min-h-14 items-center gap-3 px-3 py-3 rounded-md transition-colors active:bg-party-green/5 hover:bg-stone-50"
            >
              <div className="flex-1 min-w-0">
                <div className="text-[14.5px] font-medium text-foreground">
                  <Highlight text={node.name} query={query} />
                </div>
                {breadcrumb && (
                  <div className="mt-0.5 truncate text-[11.5px] text-foreground/50">
                    {breadcrumb}
                  </div>
                )}
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-foreground/30" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default MobileNav;
