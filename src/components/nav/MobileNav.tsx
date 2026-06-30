import {
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  MapPin,
  Menu,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import BrandLogo from "@/components/brand/BrandLogo";

import { type Category, categoryHref } from "@/config/catalog";
import {
  flattenIn,
  topsByModeIn,
  useHydratedCatalog,
} from "@/lib/woo/useWooCategories";
import {
  HUB_NAV_IMAGES,
  accentForHub,
  iconForHub,
} from "@/lib/nav/hubIcons";

type Trigger = "hamburger" | "pill" | "tab";

type MobileNavProps = {
  trigger?: Trigger;
};

const QUICK_LINKS: Array<{ label: string; href: string }> = [
  { label: "Custom Balloon Bouquets", href: "/balloon-bouquet-builder" },
  { label: "Shop by Color", href: "/color-chart" },
  { label: "All Products", href: "/shop" },
];

// Top categories that look best as the prominent 2-col grid tiles.
const GRID_PRIORITY = [
  "balloons",
  "costumes",
  "party-supplies",
  "tableware",
  "birthdays",
  "seasonal",
  "themes-occasions",
  "themes-and-occasions",
  "themes",
  "shop-by-color",
];

function getLevelKey(stack: Category[], isSearching: boolean) {
  if (isSearching) return "search";
  return stack.map((item) => item.slug).join("/") || "root";
}

export const MobileNav = ({ trigger = "hamburger" }: MobileNavProps) => {
  const { catalog } = useHydratedCatalog();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [stack, setStack] = useState<Category[]>([]);
  const [query, setQuery] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollPositions = useRef<Record<string, number>>({});
  const previousLevelKey = useRef("root");

  const trimmedQuery = query.trim().toLowerCase();
  const currentCategory = stack[stack.length - 1];
  const isSearching = trimmedQuery.length > 0 && stack.length === 0;
  const levelKey = getLevelKey(stack, isSearching);

  const topCategories = useMemo(
    () => topsByModeIn(catalog, "type"),
    [catalog],
  );

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return flattenIn(catalog)
      .filter(({ node }) => node.name.toLowerCase().includes(trimmedQuery))
      .slice(0, 24);
  }, [catalog, isSearching, trimmedQuery]);

  useEffect(() => {
    if (open) return;
    const timeout = window.setTimeout(() => {
      setStack([]);
      setQuery("");
      scrollPositions.current = {};
      previousLevelKey.current = "root";
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    scrollPositions.current[previousLevelKey.current] = el.scrollTop;
    window.requestAnimationFrame(() => {
      el.scrollTo({
        top: scrollPositions.current[levelKey] ?? 0,
        behavior: "instant" as ScrollBehavior,
      });
    });
    previousLevelKey.current = levelKey;
  }, [levelKey]);

  const closeMenu = () => setOpen(false);
  const drillIn = (category: Category) => {
    setStack((s) => [...s, category]);
    setQuery("");
  };
  const goBack = () => setStack((s) => s.slice(0, -1));
  const clearSearch = () => setQuery("");
  const submitSearch = () => {
    const q = query.trim();
    if (!q) return;
    closeMenu();
    navigate(`/shop?q=${encodeURIComponent(q)}`);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <MobileNavTrigger trigger={trigger} />
      </SheetTrigger>

      <SheetContent
        side="left"
        aria-modal="true"
        className="flex w-screen flex-col gap-0 overflow-hidden bg-[hsl(var(--footer-surface))] p-0 sm:max-w-[420px] [&>button]:hidden"
      >
        <VisuallyHidden>
          <SheetTitle>Browse Party Planet</SheetTitle>
          <SheetDescription>
            Search products and navigate categories.
          </SheetDescription>
        </VisuallyHidden>

        <MobileNavHeader
          stack={stack}
          currentCategory={currentCategory}
          query={query}
          isSearching={isSearching}
          onBack={goBack}
          onClose={closeMenu}
          onQueryChange={setQuery}
          onClearSearch={clearSearch}
          onSubmitSearch={submitSearch}
        />

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overscroll-contain"
        >
          <div
            key={levelKey}
            className="motion-safe:animate-[mn-slide-in_220ms_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            {isSearching ? (
              <SearchResults
                results={searchResults}
                rawQuery={query}
                onPick={closeMenu}
                onClearSearch={clearSearch}
              />
            ) : stack.length === 0 ? (
              <RootLevel
                categories={topCategories}
                onDrillIn={drillIn}
                onPick={closeMenu}
              />
            ) : (
              <CategoryLevel
                chain={stack.map((item) => item.slug)}
                category={currentCategory}
                onDrillIn={drillIn}
                onPick={closeMenu}
              />
            )}
          </div>

          <style>{`
            @keyframes mn-slide-in {
              from { opacity: 0; transform: translateX(10px); }
              to { opacity: 1; transform: translateX(0); }
            }
          `}</style>
        </div>

        <MobileNavFooter onPick={closeMenu} />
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
        className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-foreground/65 transition-colors active:text-foreground focus-visible:outline-none"
      >
        <LayoutGrid className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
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
        className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-background transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2"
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
      className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors active:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2 lg:hidden"
    >
      <Menu className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
    </button>
  );
});
MobileNavTrigger.displayName = "MobileNavTrigger";

function MobileNavHeader({
  stack,
  currentCategory,
  query,
  isSearching,
  onBack,
  onClose,
  onQueryChange,
  onClearSearch,
  onSubmitSearch,
}: {
  stack: Category[];
  currentCategory?: Category;
  query: string;
  isSearching: boolean;
  onBack: () => void;
  onClose: () => void;
  onQueryChange: (value: string) => void;
  onClearSearch: () => void;
  onSubmitSearch: () => void;
}) {
  const hasStack = stack.length > 0;
  const previousLabel =
    stack.length > 1 ? stack[stack.length - 2].name : "Back";

  return (
    <div
      className="relative z-10 border-b border-black/[0.05] bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/75"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        {hasStack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={`Back to ${previousLabel}`}
            className="-ml-1 inline-flex h-10 min-w-0 items-center gap-1 rounded-full border border-black/[0.06] bg-white px-3 text-[13px] font-semibold text-foreground/75 shadow-[0_4px_14px_-10px_rgba(15,23,42,0.45)] transition-all active:scale-[0.98] active:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2"
          >
            <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-[140px] truncate">{previousLabel}</span>
          </button>
        ) : (
          <Link
            to="/"
            onClick={onClose}
            aria-label="Party Planet home"
            className="-my-2 flex h-12 min-w-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2"
          >
            <BrandLogo size="sm" asLink={false} />
          </Link>
        )}

        {hasStack && currentCategory && (
          <span className="absolute left-1/2 max-w-[55%] -translate-x-1/2 truncate text-center font-display text-[17px] font-bold tracking-tight text-foreground">
            {currentCategory.name}
          </span>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="-mr-1 grid h-10 w-10 place-items-center rounded-full border border-black/[0.06] bg-white text-foreground/65 shadow-[0_4px_14px_-10px_rgba(15,23,42,0.45)] transition-all active:scale-[0.95] active:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2"
        >
          <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {!hasStack && (
        <div className="px-4 pb-4 pt-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitSearch();
            }}
            className="relative"
          >
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-sage"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search balloons, themes, colors…"
              className="h-12 w-full rounded-full border border-black/[0.06] bg-white pl-11 pr-11 text-[14px] font-medium text-foreground shadow-[0_6px_18px_-14px_rgba(15,23,42,0.55)] placeholder:text-foreground/45 focus:border-sage/40 focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
            {query && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-foreground/[0.06] text-foreground/55 active:bg-foreground/[0.12] active:text-foreground"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-1 pb-2 pt-6 text-[10.5px] font-bold uppercase tracking-[0.18em] text-foreground/55">
      {children}
    </div>
  );
}

function ListRow({
  label,
  href,
  onClick,
  onPick,
  trailing,
  emphasis = false,
}: {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
  onPick?: () => void;
  trailing?: ReactNode;
  emphasis?: boolean;
}) {
  const base =
    "flex h-14 w-full items-center justify-between gap-3 px-5 text-left transition-colors active:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/30";
  const text = emphasis
    ? "text-[15px] font-semibold text-foreground"
    : "text-[15px] font-medium text-foreground";

  const inner = (
    <>
      <span className={`min-w-0 truncate ${text}`}>{label}</span>
      <span className="shrink-0 text-foreground/35">
        {trailing ?? <ChevronRight className="h-4 w-4" aria-hidden="true" />}
      </span>
    </>
  );

  if (href) {
    return (
      <Link to={href} onClick={onPick} className={base}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={base}>
      {inner}
    </button>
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
  // Split top categories: priority items render as visual tiles, the rest
  // fall through to a refined row list below.
  const priority = categories.filter((c) => GRID_PRIORITY.includes(c.slug));
  const seen = new Set(priority.map((c) => c.slug));
  const ordered = [
    ...GRID_PRIORITY.map((slug) => priority.find((c) => c.slug === slug)).filter(
      Boolean,
    ) as Category[],
  ];
  const tiles = ordered.slice(0, 6);
  const tileSlugs = new Set(tiles.map((c) => c.slug));
  const rest = categories.filter((c) => !tileSlugs.has(c.slug));

  return (
    <nav aria-label="Browse" className="px-5 pb-6 pt-4">
      {/* Featured hero CTA */}
      <Link
        to="/balloon-bouquet-builder"
        onClick={onPick}
        className="group relative block overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] p-5 text-white shadow-[0_18px_40px_-22px_hsl(var(--sage)/0.7)] active:scale-[0.99] transition-transform"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-gold/30 blur-2xl"
        />
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em]">
          Most Loved
        </span>
        <h3 className="relative mt-2 font-display text-[22px] font-bold leading-tight tracking-tight">
          Build a Custom<br />Balloon Bouquet
        </h3>
        <p className="relative mt-1 text-[12.5px] font-medium text-white/85">
          Hand-tied, always inflated, ready today.
        </p>
        <span className="relative mt-3 inline-flex items-center gap-1 text-[12.5px] font-bold tracking-tight">
          Start designing
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </span>
      </Link>

      {/* Top categories — visual tile grid */}
      <SectionLabel>Shop by Category</SectionLabel>
      <ul className="grid grid-cols-2 gap-3">
        {tiles.map((cat, idx) => {
          const accent = accentForHub(cat.slug, idx);
          const img = HUB_NAV_IMAGES[cat.slug];
          const Icon = iconForHub(cat.slug);
          const hasChildren = Boolean(cat.children?.length);
          const body = (
            <>
              <div
                className="relative grid h-14 w-14 place-items-center rounded-2xl"
                style={{ background: accent.tint }}
              >
                {img ? (
                  <img
                    src={img}
                    alt=""
                    aria-hidden
                    className="h-10 w-10 object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <Icon
                    className="h-6 w-6"
                    style={{ color: accent.ink }}
                    aria-hidden
                    strokeWidth={2}
                  />
                )}
              </div>
              <div className="mt-3 min-w-0">
                <div className="truncate text-[14px] font-bold tracking-tight text-foreground">
                  {cat.name}
                </div>
                {hasChildren && (
                  <div className="mt-0.5 text-[11px] font-semibold text-foreground/45">
                    {cat.children!.length} collections
                  </div>
                )}
              </div>
              <span
                aria-hidden
                className="pointer-events-none absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-foreground/[0.04] text-foreground/35"
              >
                <ChevronRight className="h-3 w-3" />
              </span>
            </>
          );
          const cls =
            "group relative flex flex-col items-start rounded-3xl border border-black/[0.05] bg-white p-4 text-left shadow-[0_8px_22px_-18px_rgba(15,23,42,0.5)] transition-all active:scale-[0.98] active:shadow-[0_6px_16px_-14px_rgba(15,23,42,0.55)]";
          return (
            <li key={cat.slug}>
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => onDrillIn(cat)}
                  className={cls + " w-full"}
                >
                  {body}
                </button>
              ) : (
                <Link to={categoryHref(cat.slug)} onClick={onPick} className={cls}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      {/* Remaining categories as a refined card list */}
      {rest.length > 0 && (
        <>
          <SectionLabel>More to explore</SectionLabel>
          <ul className="overflow-hidden rounded-2xl border border-black/[0.05] bg-white shadow-[0_8px_22px_-20px_rgba(15,23,42,0.45)]">
            {rest.map((cat, idx) => {
              const accent = accentForHub(cat.slug, idx);
              const Icon = iconForHub(cat.slug);
              const hasChildren = Boolean(cat.children?.length);
              const content = (
                <>
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                    style={{ background: accent.tint }}
                  >
                    <Icon
                      className="h-4 w-4"
                      style={{ color: accent.ink }}
                      aria-hidden
                      strokeWidth={2.2}
                    />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-foreground">
                    {cat.name}
                  </span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-foreground/35"
                    aria-hidden
                  />
                </>
              );
              const cls =
                "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors active:bg-foreground/[0.04]";
              return (
                <li
                  key={cat.slug}
                  className="border-t border-black/[0.04] first:border-t-0"
                >
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={() => onDrillIn(cat)}
                      className={cls}
                    >
                      {content}
                    </button>
                  ) : (
                    <Link
                      to={categoryHref(cat.slug)}
                      onClick={onPick}
                      className={cls}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Quick links — pastel pills */}
      <SectionLabel>Quick links</SectionLabel>
      <div className="flex flex-wrap gap-2">
        {QUICK_LINKS.map((q) => (
          <Link
            key={q.href}
            to={q.href}
            onClick={onPick}
            className="inline-flex h-10 items-center rounded-full border border-black/[0.06] bg-white px-4 text-[12.5px] font-semibold text-foreground/80 shadow-[0_4px_12px_-10px_rgba(15,23,42,0.45)] active:scale-[0.98] active:bg-foreground/[0.04]"
          >
            {q.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function CategoryLevel({
  chain,
  category,
  onDrillIn,
  onPick,
}: {
  chain: string[];
  category: Category;
  onDrillIn: (category: Category) => void;
  onPick: () => void;
}) {
  const children = category.children ?? [];

  return (
    <nav aria-label={category.name} className="pb-6">
      <ul className="border-b border-foreground/[0.06]">
        <li>
          <ListRow
            label={`View all in ${category.name}`}
            href={categoryHref(...chain)}
            onPick={onPick}
            emphasis
          />
        </li>
      </ul>

      {children.length > 0 ? (
        <>
          <div className="px-4">
            <SectionLabel>Categories</SectionLabel>
          </div>
          <ul className="divide-y divide-foreground/[0.06] border-y border-foreground/[0.06]">
            {children.map((child) => {
              const childChain = [...chain, child.slug];
              const hasChildren = Boolean(child.children?.length);
              return (
                <li key={child.slug}>
                  <ListRow
                    label={child.name}
                    href={hasChildren ? undefined : categoryHref(...childChain)}
                    onClick={hasChildren ? () => onDrillIn(child) : undefined}
                    onPick={onPick}
                  />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="px-5 py-8 text-center text-[13.5px] text-foreground/55">
          No subcategories — tap above to view all products.
        </p>
      )}
    </nav>
  );
}

function SearchResults({
  results,
  rawQuery,
  onPick,
  onClearSearch,
}: {
  results: Array<{ chain: string[]; node: Category }>;
  rawQuery: string;
  onPick: () => void;
  onClearSearch: () => void;
}) {
  if (results.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#F4F4F2] text-foreground/45">
          <Search className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-4 text-[14px] font-semibold text-foreground">
          No matches
        </p>
        <p className="mx-auto mt-1 max-w-[260px] text-[13px] leading-5 text-foreground/55">
          We couldn't find a category for "{rawQuery}".
        </p>
        <button
          type="button"
          onClick={onClearSearch}
          className="mt-5 inline-flex items-center justify-center rounded-full border border-foreground/15 bg-white px-4 py-2 text-[13px] font-medium text-foreground active:bg-foreground/[0.04]"
        >
          Clear search
        </button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-foreground/[0.06] border-b border-foreground/[0.06]">
      {results.map(({ chain, node }) => {
        const breadcrumb = chain.slice(0, -1).join(" › ");
        return (
          <li key={chain.join("/")}>
            <Link
              to={categoryHref(...chain)}
              onClick={onPick}
              className="flex min-h-14 items-center gap-3 px-5 py-3 transition-colors active:bg-foreground/[0.04]"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-medium text-foreground">
                  {node.name}
                </div>
                {breadcrumb && (
                  <div className="mt-0.5 truncate text-[11.5px] text-foreground/50">
                    {breadcrumb}
                  </div>
                )}
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-foreground/30"
                aria-hidden="true"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function MobileNavFooter({ onPick }: { onPick: () => void }) {
  return (
    <div
      className="border-t border-black/[0.06] bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/55"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-4 gap-2 p-3">
        <FooterTile
          to="/auth"
          icon={<User className="h-[18px] w-[18px]" strokeWidth={2} />}
          label="Account"
          onPick={onPick}
        />
        <FooterTile
          to="/cart"
          icon={<Heart className="h-[18px] w-[18px]" strokeWidth={2} />}
          label="Wishlist"
          onPick={onPick}
        />
        <FooterTile
          to="/contact"
          icon={<MapPin className="h-[18px] w-[18px]" strokeWidth={2} />}
          label="Store"
          onPick={onPick}
        />
        <FooterTile
          href="tel:8133247325"
          icon={<Phone className="h-[18px] w-[18px]" strokeWidth={2} />}
          label="Call"
        />
      </div>
    </div>
  );
}

function FooterTile({
  to,
  href,
  icon,
  label,
  onPick,
}: {
  to?: string;
  href?: string;
  icon: ReactNode;
  label: string;
  onPick?: () => void;
}) {
  const cls =
    "flex h-16 flex-col items-center justify-center gap-1 rounded-2xl border border-black/[0.05] bg-white text-[11px] font-semibold text-foreground/75 shadow-[0_6px_16px_-14px_rgba(15,23,42,0.5)] transition-all active:scale-[0.96] active:bg-foreground/[0.04]";

  if (to) {
    return (
      <Link to={to} onClick={onPick} className={cls}>
        <span className="text-sage">{icon}</span>
        <span className="truncate">{label}</span>
      </Link>
    );
  }
  return (
    <a href={href} className={cls}>
      <span className="text-sage">{icon}</span>
      <span className="truncate">{label}</span>
    </a>
  );
}

export default MobileNav;