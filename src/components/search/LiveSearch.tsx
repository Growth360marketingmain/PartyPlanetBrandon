import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";

import { useProducts } from "@/lib/woo";
import { ProductImage } from "@/components/shop/ProductImage";
import Stars from "@/components/shop/Stars";
import { type Category, categoryHref } from "@/config/catalog";
import { flattenIn, useHydratedCatalog } from "@/lib/woo/useWooCategories";
import {
  TRENDING_SEARCHES,
  getRecent,
  pushRecent,
  removeRecent,
} from "@/lib/search/recent";

const DEBOUNCE_MS = 150;
const MIN_SEARCH_LENGTH = 2;
const MAX_CATEGORY_HITS = 5;
const MAX_PRODUCT_HITS = 6;
const MAX_TRENDING = 8;
const MAX_NO_MATCH_TRENDING = 5;

type CategoryHit = {
  chain: string[];
  node: Category;
};

type LiveSearchProps = {
  /** Compact = mobile/smaller input height. */
  variant?: "default" | "compact";
  className?: string;
  placeholder?: string;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatMoney(value?: number | null) {
  if (typeof value !== "number" || Number.isNaN(value)) return "";
  return currencyFormatter.format(value);
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timeout);
  }, [value, delay]);

  return debounced;
}

function useOnOutsidePress({
  enabled,
  ref,
  onOutsidePress,
}: {
  enabled: boolean;
  ref: RefObject<HTMLElement>;
  onOutsidePress: () => void;
}) {
  useEffect(() => {
    if (!enabled) return;

    const handlePress = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (!ref.current?.contains(target)) {
        onOutsidePress();
      }
    };

    document.addEventListener("mousedown", handlePress);
    document.addEventListener("touchstart", handlePress, { passive: true });

    return () => {
      document.removeEventListener("mousedown", handlePress);
      document.removeEventListener("touchstart", handlePress);
    };
  }, [enabled, onOutsidePress, ref]);
}

function scoreCategory(name: string, query: string) {
  const normalizedName = name.toLowerCase();

  if (normalizedName === query) return 5;
  if (normalizedName.startsWith(query)) return 4;
  if (normalizedName.includes(query)) return 3;

  return 0;
}

export const LiveSearch = ({
  variant = "default",
  className = "",
  placeholder = "Search balloons, costumes, party supplies...",
}: LiveSearchProps) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const listboxId = useId();
  const navigate = useNavigate();

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, DEBOUNCE_MS);
  const normalizedQuery = debouncedQuery.toLowerCase();

  const meetsSearchLength = debouncedQuery.length >= MIN_SEARCH_LENGTH;
  const isTyping = trimmedQuery !== debouncedQuery;
  const isSearching = meetsSearchLength;
  const showSuggestions =
    open && !meetsSearchLength && (recent.length > 0 || TRENDING_SEARCHES.length > 0);
  const showResults = open && meetsSearchLength;

  const { products, total } = useProducts({
    search: meetsSearchLength ? debouncedQuery : "",
    perPage: MAX_PRODUCT_HITS,
  });

  const { catalog } = useHydratedCatalog();

  const categoryHits: CategoryHit[] = useMemo(() => {
    if (!meetsSearchLength) return [];

    return flattenIn(catalog)
      .map(({ chain, node }) => ({
        hit: { chain, node },
        score: scoreCategory(node.name, normalizedQuery),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.hit.chain.length - b.hit.chain.length;
      })
      .slice(0, MAX_CATEGORY_HITS)
      .map((item) => item.hit);
  }, [catalog, meetsSearchLength, normalizedQuery]);

  const noMatches =
    showResults && !isTyping && categoryHits.length === 0 && products.length === 0;

  useOnOutsidePress({
    enabled: open,
    ref: containerRef,
    onOutsidePress: () => setOpen(false),
  });

  useEffect(() => {
    if (open) {
      setRecent(getRecent());
    }
  }, [open]);

  const close = () => {
    setOpen(false);
  };

  const clearQuery = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  const saveSearch = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    setRecent(pushRecent(cleaned));
  };

  const submitSearch = (event?: FormEvent) => {
    event?.preventDefault();

    const cleaned = trimmedQuery;
    if (!cleaned) return;

    saveSearch(cleaned);
    navigate(`/search?q=${encodeURIComponent(cleaned)}`);
    close();
    inputRef.current?.blur();
  };

  const selectSuggestion = (value: string) => {
    setQuery(value);
    setOpen(true);
    inputRef.current?.focus();
  };

  const handlePick = () => {
    if (debouncedQuery) saveSearch(debouncedQuery);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      close();
      inputRef.current?.blur();
    }

    if (event.key === "ArrowDown") {
      const firstLink = containerRef.current?.querySelector<HTMLElement>(
        "[data-live-search-item='true']"
      );
      firstLink?.focus();
    }
  };

  const inputHeight = variant === "compact" ? "h-11" : "h-12";
  const buttonSize = variant === "compact" ? "h-8 w-8" : "h-9 w-9";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={submitSearch}
        role="search"
        className={`group relative flex ${inputHeight} w-full items-center gap-2.5 rounded-full bg-background pl-5 pr-1.5 shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_2px_10px_-6px_rgba(20,30,50,0.18)] ring-1 ring-header-border/80 transition-all focus-within:shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_8px_24px_-10px_rgba(20,30,50,0.25)] focus-within:ring-2 focus-within:ring-party-green/40`}
      >
        <Search className="h-4 w-4 shrink-0 text-foreground/45" aria-hidden="true" />

        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search products and categories"
          aria-expanded={showSuggestions || showResults}
          aria-controls={listboxId}
          aria-autocomplete="list"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-foreground placeholder:text-foreground/45 focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={clearQuery}
            aria-label="Clear search"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-foreground/40 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          aria-label="Search"
          className={`grid ${buttonSize} shrink-0 place-items-center rounded-full bg-party-green text-background shadow-sm transition-all hover:scale-[1.04] hover:bg-party-green-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40 focus-visible:ring-offset-2`}
        >
          {isTyping ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-px left-6 right-6 h-0.5 origin-left rounded-full bg-party-green transition-all duration-300 ${
            isTyping ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
          }`}
        />
      </form>

      {showSuggestions && (
        <Dropdown id={listboxId}>
          <SearchSuggestions
            recent={recent}
            onSelect={selectSuggestion}
            onRemoveRecent={(value) => setRecent(removeRecent(value))}
          />
        </Dropdown>
      )}

      {showResults && (
        <Dropdown id={listboxId}>
          {noMatches ? (
            <NoMatches
              query={debouncedQuery}
              onSelectSuggestion={selectSuggestion}
            />
          ) : (
            <>
              {categoryHits.length > 0 && (
                <CategoryResults
                  hits={categoryHits}
                  query={debouncedQuery}
                  onPick={handlePick}
                />
              )}

              <ProductResults
                products={products}
                total={total}
                query={debouncedQuery}
                isTyping={isTyping}
                onPick={handlePick}
              />
            </>
          )}
        </Dropdown>
      )}
    </div>
  );
};

function SearchSuggestions({
  recent,
  onSelect,
  onRemoveRecent,
}: {
  recent: string[];
  onSelect: (value: string) => void;
  onRemoveRecent: (value: string) => void;
}) {
  return (
    <>
      {recent.length > 0 && (
        <div className="px-4 pt-3.5">
          <p className="mb-2 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Recent searches
          </p>

          <div className="flex flex-wrap gap-1.5">
            {recent.map((value) => (
              <span
                key={value}
                className="inline-flex items-center gap-1 rounded-full border border-header-border bg-muted/50 py-1 pl-3 pr-1 text-[12.5px] text-foreground/80"
              >
                <button
                  type="button"
                  onClick={() => onSelect(value)}
                  className="hover:text-foreground focus-visible:outline-none focus-visible:underline"
                >
                  {value}
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveRecent(value)}
                  aria-label={`Remove ${value} from recent searches`}
                  className="ml-0.5 grid h-5 w-5 place-items-center rounded-full text-foreground/40 hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      <TrendingSearches onSelect={onSelect} className="px-4 py-3.5" />
    </>
  );
}

function TrendingSearches({
  onSelect,
  className = "",
  limit = MAX_TRENDING,
}: {
  onSelect: (value: string) => void;
  className?: string;
  limit?: number;
}) {
  return (
    <div className={className}>
      <p className="mb-2 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
        <Sparkles className="h-3 w-3" aria-hidden="true" />
        Trending
      </p>

      <div className="flex flex-wrap gap-1.5">
        {TRENDING_SEARCHES.slice(0, limit).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onSelect(value)}
            className="rounded-full bg-party-green/10 px-3 py-1 text-[12.5px] font-medium text-party-green transition-colors hover:bg-party-green hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}

function NoMatches({
  query,
  onSelectSuggestion,
}: {
  query: string;
  onSelectSuggestion: (value: string) => void;
}) {
  return (
    <div className="px-5 py-8 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-muted text-foreground/40">
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>

      <p className="mt-3 text-sm font-semibold text-foreground">
        No matches for "{query}"
      </p>

      <p className="mx-auto mt-1 max-w-[260px] text-[12.5px] leading-5 text-foreground/60">
        Try a broader term, a character name, a color, or one of these popular
        searches.
      </p>

      <TrendingSearches
        onSelect={onSelectSuggestion}
        className="mt-3"
        limit={MAX_NO_MATCH_TRENDING}
      />
    </div>
  );
}

function CategoryResults({
  hits,
  query,
  onPick,
}: {
  hits: CategoryHit[];
  query: string;
  onPick: () => void;
}) {
  return (
    <div className="border-b border-header-border/60 px-2 py-2">
      <p className="px-3 pb-1.5 pt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/50">
        Categories
      </p>

      <ul className="space-y-0.5">
        {hits.map((hit) => {
          const breadcrumb = hit.chain.slice(0, -1).map(slugToName).join(" > ");

          return (
            <li key={hit.chain.join("/")}>
              <Link
                to={categoryHref(...hit.chain)}
                onClick={onPick}
                data-live-search-item="true"
                className="flex items-start gap-2.5 rounded-lg px-3 py-1.5 text-[13.5px] text-foreground/85 transition-colors hover:bg-party-green/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
              >
                <span aria-hidden="true" className="mt-0.5 text-[15px] leading-none">
                  {hit.node.emoji ?? "📁"}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-foreground">
                    <Highlight text={hit.node.name} query={query} />
                  </span>

                  {breadcrumb && (
                    <span className="block truncate text-[11px] text-foreground/55">
                      {breadcrumb}
                    </span>
                  )}
                </span>

                <ArrowRight
                  className="mt-1.5 h-3 w-3 shrink-0 text-foreground/30"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ProductResults({
  products,
  total,
  query,
  isTyping,
  onPick,
}: {
  products: any[];
  total: number;
  query: string;
  isTyping: boolean;
  onPick: () => void;
}) {
  const hasProducts = products.length > 0;

  return (
    <div className="px-2 py-2">
      <div className="flex items-center justify-between px-3 pb-1.5 pt-1">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/50">
          {!hasProducts && isTyping
            ? "Searching..."
            : `Products${total ? ` · ${total}` : ""}`}
        </p>

        {hasProducts && (
          <Link
            to={`/search?q=${encodeURIComponent(query)}`}
            onClick={onPick}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold uppercase tracking-[0.12em] text-party-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
          >
            See all
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        )}
      </div>

      {!hasProducts && isTyping ? (
        <ProductSkeletons />
      ) : (
        <ul className="space-y-0.5">
          {products.map((product) => (
            <ProductResultItem
              key={product.id}
              product={product}
              query={query}
              onPick={onPick}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductSkeletons() {
  return (
    <div className="space-y-1.5 px-1 pb-1">
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="h-12 w-12 shrink-0 animate-pulse rounded-md bg-muted" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductResultItem({
  product,
  query,
  onPick,
}: {
  product: any;
  query: string;
  onPick: () => void;
}) {
  const price = formatMoney(product.price);
  const salePrice = formatMoney(product.salePrice);

  return (
    <li>
      <Link
        to={`/product/${product.slug}`}
        onClick={onPick}
        data-live-search-item="true"
        className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-party-green/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
      >
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-card ring-1 ring-header-border">
          <ProductImage
            src={product.images?.[0]}
            alt={product.name}
            size="thumb"
            imgClassName="h-full w-full object-contain p-1"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-[13.5px] font-semibold text-foreground">
            <Highlight text={product.name} query={query} />
          </p>

          <div className="mt-0.5 flex items-center gap-2">
            <Stars rating={product.rating} size={11} />

            {product.categoryLabel && (
              <span className="truncate text-[11px] text-foreground/50">
                · {product.categoryLabel}
              </span>
            )}
          </div>
        </div>

        {product.salePrice ? (
          <div className="shrink-0 text-right">
            <div className="text-[13.5px] font-bold text-badge-red tabular-nums">
              {salePrice}
            </div>
            {price && (
              <div className="text-[10.5px] text-foreground/40 line-through tabular-nums">
                {price}
              </div>
            )}
          </div>
        ) : (
          <span className="shrink-0 text-[13.5px] font-bold text-party-green tabular-nums">
            {price}
          </span>
        )}
      </Link>
    </li>
  );
}

function Dropdown({
  children,
  id,
}: {
  children: ReactNode;
  id?: string;
}) {
  return (
    <div
      id={id}
      role="listbox"
      className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[min(70vh,560px)] overflow-y-auto overscroll-contain rounded-2xl border border-header-border/70 bg-card shadow-[0_24px_60px_-20px_rgba(15,25,45,0.35)] ring-1 ring-foreground/[0.03] animate-in fade-in slide-in-from-top-1 duration-150"
    >
      {children}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;

  const index = text.toLowerCase().indexOf(query.toLowerCase());

  if (index < 0) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-party-green/20 px-0.5 text-foreground">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  );
}

function slugToName(slug: string) {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

export default LiveSearch;
