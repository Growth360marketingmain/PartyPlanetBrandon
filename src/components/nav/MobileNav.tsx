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
import { forwardRef, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
};

type Trigger = "hamburger" | "pill" | "tab";

type MobileNavProps = {
  trigger?: Trigger;
};

const CATEGORY_META: Record<string, CatMeta> = {
  balloons: {
    image: balloonsImg,
    eyebrow: "Featured",
    title: "Custom balloon bouquets",
    imageAlt: "Colorful custom balloon bouquet arrangement",
  },
  birthdays: {
    image: birthdaysImg,
    eyebrow: "Bestseller",
    title: "Themed birthday kits",
    imageAlt: "Birthday party supplies and themed decorations",
  },
  costumes: {
    image: costumesImg,
    eyebrow: "Trending",
    title: "Halloween & dress-up",
    imageAlt: "Costumes and dress-up party accessories",
  },
  seasonal: {
    image: seasonalImg,
    eyebrow: "In season",
    title: "Holiday decor & supplies",
    imageAlt: "Seasonal holiday party decorations",
  },
  "party-supplies": {
    image: partyImg,
    eyebrow: "Essentials",
    title: "Tableware, favors & decor",
    imageAlt: "Party tableware, favors, and event decorations",
  },
  "themes-occasions": {
    image: themesImg,
    eyebrow: "Plan ahead",
    title: "Showers, sports & more",
    imageAlt: "Party supplies organized by theme and occasion",
  },
  "custom-printing": {
    image: customImg,
    eyebrow: "Made for you",
    title: "Personalized signs & banners",
    imageAlt: "Custom printed party signs and banners",
  },
};

const modeOptions: Array<{ value: CatalogMode; label: string }> = [
  { value: "type", label: "By Type" },
  { value: "occasion", label: "By Occasion" },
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
      .filter(({ node }) => node.name.toLowerCase().includes(trimmedQuery))
      .slice(0, 30);
  }, [catalog, isSearching, trimmedQuery]);

  useEffect(() => {
    if (open) return;

    const timeout = window.setTimeout(() => {
      setStack([]);
      setQuery("");
      setMode("type");
      scrollPositions.current = {};
      previousLevelKey.current = "root";
    }, 250);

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

  const handlePick = () => {
    closeMenu();
  };

  const drillIn = (category: Category) => {
    setStack((current) => [...current, category]);
    setQuery("");
  };

  const goBack = () => {
    setStack((current) => current.slice(0, -1));
  };

  const clearSearch = () => {
    setQuery("");
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };

    swipeLocked.current = false;
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    const start = touchStart.current;
    if (!start || swipeLocked.current) return;

    const touch = event.touches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaY) > 12 && Math.abs(deltaY) > Math.abs(deltaX)) {
      swipeLocked.current = true;
    }
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;

    touchStart.current = null;

    if (!start || swipeLocked.current) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;

    const isIntentionalLeftSwipe =
      deltaX < -80 && Math.abs(deltaY) < 45 && elapsed < 450;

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
        className="flex w-screen flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-[440px] md:max-w-[520px] [&>button]:hidden"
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
                transform: translateX(14px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
              }
            }
          `}</style>
        </div>
      </SheetContent>
    </Sheet>
  );
};

const MobileNavTrigger = forwardRef<
  HTMLButtonElement,
  { trigger: Trigger } & React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ trigger, ...props }, ref) => {
  if (trigger === "tab") {
    return (
      <button
        ref={ref}
        type="button"
        aria-label="More — browse categories"
        {...props}
        className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-foreground/65 transition-colors active:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <LayoutGrid className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" />
        <span className="text-[10px] font-semibold tracking-tight">More</span>
      </button>
    );
  }

  if (trigger === "pill") {
    return (
      <button
        ref={ref}
        type="button"
        aria-label="Browse categories"
        {...props}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-sage-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-sage/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        Browse
      </button>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Open menu"
      {...props}
      className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-sage-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
    >
      <LayoutGrid className="h-6 w-6" aria-hidden="true" />
    </button>
  );
});
MobileNavTrigger.displayName = "MobileNavTrigger";

function MobileNavHeader({
  stack,
  currentCategory,
  query,
  mode,
  isSearching,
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
      className="relative z-10 border-b border-stone-100 bg-white"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex h-16 items-center justify-between px-5">
        {hasStack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={`Go back to ${previousLabel}`}
            className="-ml-2 flex h-11 min-w-0 items-center gap-1 rounded-full px-2 text-[13px] font-normal text-foreground/60 transition-colors hover:bg-stone-50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="max-w-[140px] truncate">{previousLabel}</span>
          </button>
        ) : (
          <Link
            to="/"
            onClick={onClose}
            className="rounded-md text-[22px] italic text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
        <div className="space-y-5 px-5 pb-5 pt-1">
          <label className="relative block">
            <span className="sr-only">Search categories</span>

            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search balloons, rentals, themes..."
              className="h-11 w-full border-0 border-b border-stone-300 bg-transparent pl-0 pr-10 text-[14px] text-foreground transition-colors placeholder:text-foreground/40 focus:border-party-green focus:outline-none focus:ring-0"
            />

            <Search
              className="pointer-events-none absolute right-7 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40"
              aria-hidden="true"
            />

            {query && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-foreground/40 transition-colors hover:bg-stone-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </label>

          {!isSearching && (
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
                    className={`rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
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
          )}
        </div>
      )}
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
      <nav className="px-5 py-2" aria-label="Main categories">
        <ul>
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
        <ul className="mt-2 px-5">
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
  const textSize = size === "base" ? "text-[18px]" : "text-[16px]";

  const content = (
    <div
      className={`group flex items-center justify-between py-4 transition-all duration-200 active:scale-[0.99] ${
        !isLast ? "border-b border-stone-100" : ""
      }`}
    >
      <span
        className={`${textSize} font-light text-foreground/85 transition-colors group-hover:text-party-green`}
      >
        {category.name}
      </span>

      <ChevronRight
        className="h-4 w-4 shrink-0 text-stone-300 transition-colors group-hover:text-[hsl(var(--gold))]"
        strokeWidth={2}
        aria-hidden="true"
      />
    </div>
  );

  if (hasChildren) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`View ${category.name} categories`}
        className="block w-full rounded-md text-left transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      to={href}
      onClick={onPick}
      className="block rounded-md transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
        className="group relative flex aspect-[21/9] flex-col justify-end overflow-hidden rounded-2xl ring-1 ring-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={`Shop all ${categoryName}`}
      >
        <img
          src={meta.image}
          alt={meta.imageAlt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />

        <div
          aria-hidden="true"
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
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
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
      className="mx-5 mt-4 flex items-center justify-between border-b border-stone-200 px-0 py-3 text-[12px] font-medium uppercase tracking-[0.18em] text-foreground/60 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      Shop all {categoryName}
      <ArrowRight className="h-3.5 w-3.5 text-[hsl(var(--gold))]" aria-hidden="true" />
    </Link>
  );
}

function MobileNavUtilityFooter() {
  return (
    <div className="mt-auto space-y-6 bg-stone-50 px-5 py-6">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
        <UtilityLink
          to="/auth"
          icon={<User className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          label="Account"
        />
        <UtilityLink
          to="/cart"
          icon={<Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          label="Cart"
        />
        <UtilityLink
          to="/contact"
          icon={<MapPin className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          label="Store Locator"
        />
        <UtilityLink
          href="tel:8133247325"
          icon={<Phone className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          label="Contact Us"
        />
      </div>

      <div
        className="flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-[10px] font-medium uppercase tracking-[0.18em] text-foreground/40"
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
    "flex items-center gap-3 rounded-md text-[13px] font-light text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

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
      <mark className="rounded-sm bg-[hsl(var(--gold))]/20 px-0.5 text-foreground">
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
  results: Array<{ chain: string[]; node: Category }>;
  query: string;
  rawQuery: string;
  onPick: () => void;
  onClearSearch: () => void;
}) {
  if (results.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-stone-100 text-foreground/40">
          <Search className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-4 text-sm font-medium text-foreground">
          No categories found
        </p>

        <p className="mx-auto mt-1 max-w-[260px] text-[13px] leading-5 text-foreground/55">
          We could not find a match for "{rawQuery}". Try a different product,
          theme, color, or occasion.
        </p>

        <button
          type="button"
          onClick={onClearSearch}
          className="mt-5 inline-flex items-center justify-center rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Clear search
        </button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-stone-100 px-2 py-2">
      {results.map(({ chain, node }) => {
        const breadcrumb = chain.slice(0, -1).join(" > ");

        return (
          <li key={chain.join("/")}>
            <Link
              to={categoryHref(...chain)}
              onClick={onPick}
              className="flex min-h-14 items-center gap-3 rounded-md px-3 py-3 transition-colors hover:bg-stone-50 active:bg-party-green/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-medium text-foreground">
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
  );
}

export default MobileNav;
