import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  LayoutGrid,
  MapPin,
  Phone,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject, type TouchEvent } from "react";
import { Link } from "react-router-dom";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import {
  type Category,
  type CatalogMode,
  categoryHref,
} from "@/config/catalog";
import {
  flattenIn,
  topsByModeIn,
  useHydratedCatalog,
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
  imageAlt: string;
  accent: string;
};

type Trigger = "hamburger" | "pill" | "tab";

type MobileNavProps = {
  trigger?: Trigger;
};

const STORE_PHONE_DISPLAY = "(813) 324-7325";
const STORE_PHONE_HREF = "tel:8133247325";

const CATEGORY_META: Record<string, CatMeta> = {
  balloons: {
    image: balloonsImg,
    eyebrow: "Featured",
    title: "Custom balloon bouquets",
    imageAlt: "Colorful custom balloon bouquet arrangement",
    accent: "from-rose-400/40 to-amber-300/40",
  },
  birthdays: {
    image: birthdaysImg,
    eyebrow: "Bestseller",
    title: "Themed birthday kits",
    imageAlt: "Birthday party supplies and themed decorations",
    accent: "from-pink-400/40 to-purple-400/40",
  },
  costumes: {
    image: costumesImg,
    eyebrow: "Trending",
    title: "Halloween & dress-up",
    imageAlt: "Costumes and dress-up party accessories",
    accent: "from-orange-400/40 to-red-400/40",
  },
  seasonal: {
    image: seasonalImg,
    eyebrow: "In season",
    title: "Holiday decor & supplies",
    imageAlt: "Seasonal holiday party decorations",
    accent: "from-amber-300/40 to-emerald-300/40",
  },
  "party-supplies": {
    image: partyImg,
    eyebrow: "Essentials",
    title: "Tableware, favors & decor",
    imageAlt: "Party tableware, favors, and event decorations",
    accent: "from-sky-300/40 to-violet-300/40",
  },
  "themes-occasions": {
    image: themesImg,
    eyebrow: "Plan ahead",
    title: "Showers, sports & more",
    imageAlt: "Party supplies organized by theme and occasion",
    accent: "from-emerald-300/40 to-teal-300/40",
  },
  "custom-printing": {
    image: customImg,
    eyebrow: "Made for you",
    title: "Personalized signs & banners",
    imageAlt: "Custom printed party signs and banners",
    accent: "from-indigo-300/40 to-fuchsia-300/40",
  },
};

const modeOptions: Array<{ value: CatalogMode; label: string }> = [
  { value: "type", label: "By Type" },
  { value: "occasion", label: "By Occasion" },
];

const quickLinks = [
  { label: "Balloon Book", to: "/balloon-book", icon: Sparkles },
  { label: "Balloon Menu", to: "/balloon-menu", icon: Clock3 },
  { label: "Color Chart", to: "/color-chart", icon: Heart },
  { label: "Store Info", to: "/contact", icon: MapPin },
];

function getLevelKey(stack: Category[], isSearching: boolean) {
  if (isSearching) return "search";
  return stack.map((item) => item.slug).join("/") || "root";
}

export const MobileNav = ({ trigger = "hamburger" }: MobileNavProps) => {
  const { catalog } = useHydratedCatalog();

  const [open, setOpen] = useState(false);
  const [stack, setStack] = useState<Category[]>([]);
  const [mode, setMode] = useState<CatalogMode>("type");
  const [query, setQuery] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollPositions = useRef<Record<string, number>>({});
  const previousLevelKey = useRef("root");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const touchStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const swipeLocked = useRef(false);

  const trimmedQuery = query.trim().toLowerCase();
  const currentCategory = stack[stack.length - 1];
  const isSearching = trimmedQuery.length > 0 && stack.length === 0;
  const levelKey = getLevelKey(stack, isSearching);
  const rootSlug = stack[0]?.slug;

  const visibleTopCategories = useMemo(() => {
    return topsByModeIn(catalog, mode);
  }, [catalog, mode]);

  const searchResults = useMemo(() => {
    if (!isSearching) return [];

    return flattenIn(catalog)
      .map(({ chain, node }) => {
        const name = node.name.toLowerCase();
        const score = name === trimmedQuery ? 5 : name.startsWith(trimmedQuery) ? 4 : name.includes(trimmedQuery) ? 3 : 0;
        return { chain, node, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.chain.length - b.chain.length)
      .slice(0, 32);
  }, [catalog, isSearching, trimmedQuery]);

  useEffect(() => {
    if (open) return;

    const timeout = window.setTimeout(() => {
      setStack([]);
      setQuery("");
      setMode("type");
      scrollPositions.current = {};
      previousLevelKey.current = "root";
    }, 220);

    return () => window.clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    scrollPositions.current[previousLevelKey.current] = element.scrollTop;

    window.requestAnimationFrame(() => {
      element.scrollTo({
        top: scrollPositions.current[levelKey] ?? 0,
        behavior: "instant" as ScrollBehavior,
      });
    });

    previousLevelKey.current = levelKey;
  }, [levelKey]);

  const closeMenu = () => setOpen(false);
  const handlePick = () => closeMenu();

  const drillIn = (category: Category) => {
    setStack((current) => [...current, category]);
    setQuery("");
  };

  const goBack = () => {
    setStack((current) => current.slice(0, -1));
  };

  const clearSearch = () => {
    setQuery("");
    searchInputRef.current?.focus();
  };

  const handleTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };

    swipeLocked.current = false;
  };

  const handleTouchMove = (event: TouchEvent) => {
    const start = touchStart.current;
    if (!start || swipeLocked.current) return;

    const touch = event.touches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaY) > 12 && Math.abs(deltaY) > Math.abs(deltaX)) {
      swipeLocked.current = true;
    }
  };

  const handleTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;

    touchStart.current = null;

    if (!start || swipeLocked.current) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;

    const isIntentionalLeftSwipe =
      deltaX < -92 && Math.abs(deltaY) < 44 && elapsed < 430;

    if (isIntentionalLeftSwipe) {
      closeMenu();
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <MobileNavTrigger trigger={trigger} />
      </SheetTrigger>

      <SheetContent
        side="left"
        aria-modal="true"
        className="flex w-screen flex-col gap-0 overflow-hidden border-r-0 bg-[linear-gradient(180deg,#ffffff_0%,#fbfcff_45%,#f7faf9_100%)] p-0 shadow-[24px_0_70px_-35px_rgba(15,23,42,0.45)] sm:max-w-[450px] md:max-w-[540px] [&>button]:hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <VisuallyHidden>
          <SheetTitle>Browse categories</SheetTitle>
          <SheetDescription>
            Navigate the Party Planet store by product type or occasion.
          </SheetDescription>
        </VisuallyHidden>

        <MobileNavHeader
          stack={stack}
          currentCategory={currentCategory}
          query={query}
          mode={mode}
          isSearching={isSearching}
          searchInputRef={searchInputRef}
          onBack={goBack}
          onClose={closeMenu}
          onQueryChange={setQuery}
          onClearSearch={clearSearch}
          onModeChange={setMode}
        />

        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <div
            key={levelKey}
            className="motion-safe:animate-[mn-slide-in_260ms_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            {isSearching ? (
              <SearchResults
                results={searchResults}
                query={trimmedQuery}
                rawQuery={query}
                onPick={handlePick}
                onClearSearch={clearSearch}
              />
            ) : stack.length === 0 ? (
              <RootLevel
                categories={visibleTopCategories}
                onDrillIn={drillIn}
                onPick={handlePick}
              />
            ) : (
              <CategoryLevel
                chain={stack.map((item) => item.slug)}
                category={currentCategory}
                rootSlug={rootSlug ?? currentCategory.slug}
                onDrillIn={drillIn}
                onPick={handlePick}
              />
            )}
          </div>

          <style>{`
            @keyframes mn-slide-in {
              from {
                opacity: 0;
                transform: translateX(16px);
                filter: blur(2px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
                filter: blur(0);
              }
            }
          `}</style>
        </div>
      </SheetContent>
    </Sheet>
  );
};

function MobileNavTrigger({ trigger }: { trigger: Trigger }) {
  if (trigger === "tab") {
    return (
      <button
        type="button"
        aria-label="Browse categories"
        className="group relative flex h-full w-full flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-semibold tracking-tight text-foreground/70 transition-all duration-200 hover:bg-foreground/[0.035] hover:text-foreground active:scale-[0.98] active:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="relative grid h-7 w-7 place-items-center">
          <LayoutGrid className="h-[22px] w-[22px]" strokeWidth={2.1} aria-hidden="true" />
        </span>
        <span>Browse</span>
      </button>
    );
  }

  if (trigger === "pill") {
    return (
      <button
        type="button"
        aria-label="Browse categories"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-sage-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-sage/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        Browse
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label="Open menu"
      className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-sage-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
    >
      <LayoutGrid className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}

function MobileNavHeader({
  stack,
  currentCategory,
  query,
  mode,
  isSearching,
  searchInputRef,
  onBack,
  onClose,
  onQueryChange,
  onClearSearch,
  onModeChange,
}: {
  stack: Category[];
  currentCategory?: Category;
  query: string;
  mode: CatalogMode;
  isSearching: boolean;
  searchInputRef: RefObject<HTMLInputElement>;
  onBack: () => void;
  onClose: () => void;
  onQueryChange: (value: string) => void;
  onClearSearch: () => void;
  onModeChange: (mode: CatalogMode) => void;
}) {
  const hasStack = stack.length > 0;
  const previousLabel = stack.length > 1 ? stack[stack.length - 2].name : "Browse";

  return (
    <div
      className="relative z-10 border-b border-stone-100/80 bg-white/90 backdrop-blur-xl"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex h-16 items-center justify-between px-5">
        {hasStack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={`Go back to ${previousLabel}`}
            className="-ml-2 flex h-11 min-w-0 items-center gap-1 rounded-full px-2 text-[13px] font-semibold text-foreground/60 transition-colors hover:bg-stone-50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="max-w-[140px] truncate">{previousLabel}</span>
          </button>
        ) : (
          <Link
            to="/"
            onClick={onClose}
            className="rounded-md text-[23px] italic tracking-[-0.02em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Party Planet
          </Link>
        )}

        {hasStack && (
          <span
            className="absolute left-1/2 max-w-[55%] -translate-x-1/2 truncate text-center text-[16px] italic text-foreground"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {currentCategory?.name}
          </span>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-stone-50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {!hasStack && (
        <div className="space-y-4 px-5 pb-5 pt-1">
          <div className="rounded-[26px] border border-stone-200 bg-white p-2 shadow-[0_16px_36px_-28px_rgba(15,23,42,0.45)]">
            <label className="relative block">
              <span className="sr-only">Search categories</span>

              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search balloons, rentals, themes..."
                className="h-11 w-full rounded-full border-0 bg-stone-50 pl-11 pr-10 text-[14px] text-foreground transition-colors placeholder:text-foreground/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-party-green/25"
              />

              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40"
                aria-hidden="true"
              />

              {query && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-2 text-foreground/40 transition-colors hover:bg-stone-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </label>
          </div>

          {!isSearching && (
            <>
              <div
                role="tablist"
                aria-label="Browse categories"
                className="grid grid-cols-2 gap-1 rounded-full bg-stone-100 p-1"
              >
                {modeOptions.map((option) => {
                  const active = option.value === mode;

                  return (
                    <button
                      key={option.value}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => onModeChange(option.value)}
                      className={`rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        active
                          ? "bg-white text-foreground shadow-sm"
                          : "text-foreground/50 hover:text-foreground/80"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <QuickLinks onPick={onClose} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function QuickLinks({ onPick }: { onPick: () => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {quickLinks.map(({ label, to, icon: Icon }) => (
        <Link
          key={label}
          to={to}
          onClick={onPick}
          className="group flex min-h-12 items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 text-[12.5px] font-semibold text-foreground/75 shadow-sm transition-all hover:-translate-y-0.5 hover:border-sage/30 hover:text-party-green hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/30"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-party-green/10 text-party-green transition-colors group-hover:bg-party-green group-hover:text-white">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {label}
        </Link>
      ))}
    </div>
  );
}

function RootLevel({
  categories,
  onDrillIn,
  onPick,
}: {
  categories: Category[];
  onDrillIn: (category: Category) => void;
  onPick: () => void;
}) {
  return (
    <div className="flex min-h-full flex-col">
      <nav className="px-5 py-3" aria-label="Main categories">
        <ul className="overflow-hidden rounded-[26px] border border-stone-200 bg-white shadow-[0_18px_45px_-35px_rgba(15,23,42,0.45)]">
          {categories.map((category, index) => {
            const hasChildren = Boolean(category.children?.length);
            const isLast = index === categories.length - 1;

            return (
              <li key={category.slug}>
                <CategoryRow
                  category={category}
                  isLast={isLast}
                  hasChildren={hasChildren}
                  onClick={() => onDrillIn(category)}
                  onPick={onPick}
                  href={categoryHref(category.slug)}
                />
              </li>
            );
          })}
        </ul>
      </nav>

      <MobileNavUtilityFooter />
    </div>
  );
}

function CategoryLevel({
  chain,
  category,
  rootSlug,
  onDrillIn,
  onPick,
}: {
  chain: string[];
  category: Category;
  rootSlug: string;
  onDrillIn: (category: Category) => void;
  onPick: () => void;
}) {
  const isTopLevel = chain.length === 1;
  const meta = isTopLevel ? CATEGORY_META[rootSlug] : undefined;
  const children = category.children ?? [];

  return (
    <div className="pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {meta ? (
        <FeaturedCategoryCard
          chain={chain}
          categoryName={category.name}
          meta={meta}
          onPick={onPick}
        />
      ) : (
        <ShopAllLink chain={chain} categoryName={category.name} onPick={onPick} />
      )}

      {children.length > 0 ? (
        <ul className="mx-5 mt-3 overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-[0_18px_45px_-35px_rgba(15,23,42,0.45)]">
          {children.map((child, index) => {
            const childChain = [...chain, child.slug];
            const hasChildren = Boolean(child.children?.length);
            const isLast = index === children.length - 1;

            return (
              <li key={child.slug}>
                <CategoryRow
                  category={child}
                  isLast={isLast}
                  hasChildren={hasChildren}
                  onClick={() => onDrillIn(child)}
                  onPick={onPick}
                  href={categoryHref(...childChain)}
                  size="sm"
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="px-6 py-10 text-center">
          <p className="text-sm text-foreground/55">
            No subcategories found for {category.name}.
          </p>

          <Link
            to={categoryHref(...chain)}
            onClick={onPick}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-party-green px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-party-green/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Shop all {category.name}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

function CategoryRow({
  category,
  href,
  hasChildren,
  isLast,
  onClick,
  onPick,
  size = "base",
}: {
  category: Category;
  href: string;
  hasChildren: boolean;
  isLast: boolean;
  onClick: () => void;
  onPick: () => void;
  size?: "base" | "sm";
}) {
  const textSize = size === "base" ? "text-[17px]" : "text-[15.5px]";

  const content = (
    <div
      className={`group flex min-h-[58px] items-center justify-between px-4 transition-all duration-200 active:scale-[0.995] ${
        !isLast ? "border-b border-stone-100" : ""
      }`}
    >
      <span
        className={`${textSize} font-semibold tracking-[-0.01em] text-foreground/85 transition-colors group-hover:text-party-green`}
      >
        {category.name}
      </span>

      <span className="grid h-8 w-8 place-items-center rounded-full bg-stone-50 text-stone-300 transition-all group-hover:bg-party-green/10 group-hover:text-party-green">
        <ChevronRight
          className="h-4 w-4 shrink-0"
          strokeWidth={2.25}
          aria-hidden="true"
        />
      </span>
    </div>
  );

  if (hasChildren) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`View ${category.name} categories`}
        className="block w-full text-left transition-colors hover:bg-stone-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      to={href}
      onClick={onPick}
      className="block transition-colors hover:bg-stone-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {content}
    </Link>
  );
}

function FeaturedCategoryCard({
  chain,
  categoryName,
  meta,
  onPick,
}: {
  chain: string[];
  categoryName: string;
  meta: CatMeta;
  onPick: () => void;
}) {
  return (
    <div className="px-5 pt-4">
      <Link
        to={categoryHref(...chain)}
        onClick={onPick}
        className="group relative flex aspect-[21/10] flex-col justify-end overflow-hidden rounded-[28px] bg-stone-200 ring-1 ring-foreground/5 shadow-[0_18px_42px_-28px_rgba(15,23,42,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={`Shop all ${categoryName}`}
      >
        <img
          src={meta.image}
          alt={meta.imageAlt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />

        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br ${meta.accent}`}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent"
        />

        <div className="relative p-5 text-white">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white/80 backdrop-blur">
            {meta.eyebrow}
          </span>

          <p
            className="mt-2 text-[24px] italic leading-[1.1] tracking-[-0.02em]"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            {meta.title}
          </p>

          <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em]">
            Shop all
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </div>
  );
}

function ShopAllLink({
  chain,
  categoryName,
  onPick,
}: {
  chain: string[];
  categoryName: string;
  onPick: () => void;
}) {
  return (
    <Link
      to={categoryHref(...chain)}
      onClick={onPick}
      className="mx-5 mt-4 flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 text-[12px] font-black uppercase tracking-[0.16em] text-foreground/60 shadow-sm transition-all hover:-translate-y-0.5 hover:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      Shop all {categoryName}
      <ArrowRight className="h-3.5 w-3.5 text-party-green" aria-hidden="true" />
    </Link>
  );
}

function MobileNavUtilityFooter() {
  return (
    <div className="mt-auto space-y-5 bg-[linear-gradient(180deg,#f8fafc_0%,#f3f8f6_100%)] px-5 py-6">
      <div className="rounded-[26px] border border-stone-200 bg-white p-4 shadow-[0_16px_40px_-30px_rgba(15,23,42,0.45)]">
        <p className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-foreground/45">
          Need help?
        </p>

        <div className="grid grid-cols-2 gap-2">
          <UtilityLink
            to="/auth"
            icon={<User className="h-[17px] w-[17px]" strokeWidth={1.8} />}
            label="Account"
          />
          <UtilityLink
            to="/cart"
            icon={<Heart className="h-[17px] w-[17px]" strokeWidth={1.8} />}
            label="Cart"
          />
          <UtilityLink
            to="/contact"
            icon={<MapPin className="h-[17px] w-[17px]" strokeWidth={1.8} />}
            label="Store Info"
          />
          <UtilityLink
            href={STORE_PHONE_HREF}
            icon={<Phone className="h-[17px] w-[17px]" strokeWidth={1.8} />}
            label="Call Us"
          />
        </div>
      </div>

      <a
        href={STORE_PHONE_HREF}
        className="flex items-center justify-between rounded-[24px] bg-[linear-gradient(135deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] px-5 py-4 text-white shadow-[0_18px_36px_-24px_rgba(15,23,42,0.6)]"
      >
        <span>
          <span className="block text-[11px] font-black uppercase tracking-[0.18em] text-white/70">
            Local help
          </span>
          <span className="mt-0.5 block text-[15px] font-black">
            {STORE_PHONE_DISPLAY}
          </span>
        </span>
        <Phone className="h-5 w-5" aria-hidden="true" />
      </a>

      <div
        className="flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/40"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <FooterLink to="/about">About</FooterLink>
        <FooterLink to="/contact">Delivery</FooterLink>
        <FooterLink to="/color-chart">Color Chart</FooterLink>
        <FooterLink to="/faqs">FAQ</FooterLink>
      </div>
    </div>
  );
}

function UtilityLink({
  to,
  href,
  icon,
  label,
}: {
  to?: string;
  href?: string;
  icon: ReactNode;
  label: string;
}) {
  const className =
    "flex min-h-11 items-center gap-2 rounded-2xl bg-stone-50 px-3 text-[12.5px] font-semibold text-foreground/70 transition-all hover:bg-party-green/10 hover:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  const content = (
    <>
      <span className="text-party-green">{icon}</span>
      {label}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} className={className}>
      {content}
    </a>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="transition-colors hover:text-foreground/70">
      {children}
    </Link>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;

  const start = text.toLowerCase().indexOf(query.toLowerCase());

  if (start === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-[hsl(var(--gold))]/25 px-0.5 text-foreground">
        {text.slice(start, start + query.length)}
      </mark>
      {text.slice(start + query.length)}
    </>
  );
}

function SearchResults({
  results,
  query,
  rawQuery,
  onPick,
  onClearSearch,
}: {
  results: Array<{ chain: string[]; node: Category; score: number }>;
  query: string;
  rawQuery: string;
  onPick: () => void;
  onClearSearch: () => void;
}) {
  if (results.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-stone-100 text-foreground/40">
          <Search className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="mt-4 text-sm font-bold text-foreground">
          No categories found
        </p>

        <p className="mx-auto mt-1 max-w-[270px] text-[13px] leading-5 text-foreground/55">
          We could not find a match for "{rawQuery}". Try a product type, theme,
          character, color, or occasion.
        </p>

        <button
          type="button"
          onClick={onClearSearch}
          className="mt-5 inline-flex items-center justify-center rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Clear search
        </button>
      </div>
    );
  }

  return (
    <div className="px-5 py-3">
      <p className="mb-2 px-1 text-[11px] font-black uppercase tracking-[0.16em] text-foreground/45">
        Matching categories
      </p>

      <ul className="overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-[0_18px_45px_-35px_rgba(15,23,42,0.45)]">
        {results.map(({ chain, node }, index) => {
          const breadcrumb = chain.slice(0, -1).join(" > ");
          const isLast = index === results.length - 1;

          return (
            <li key={chain.join("/")}>
              <Link
                to={categoryHref(...chain)}
                onClick={onPick}
                className={`flex min-h-[58px] items-center gap-3 px-4 transition-colors hover:bg-stone-50 active:bg-party-green/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  !isLast ? "border-b border-stone-100" : ""
                }`}
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-party-green/10 text-party-green">
                  <Search className="h-4 w-4" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-semibold text-foreground">
                    <Highlight text={node.name} query={query} />
                  </div>

                  {breadcrumb && (
                    <div className="mt-0.5 truncate text-[11.5px] text-foreground/50">
                      {breadcrumb}
                    </div>
                  )}
                </div>

                <ArrowRight className="h-4 w-4 shrink-0 text-foreground/30" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default MobileNav;
