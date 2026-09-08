import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
  useId,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  TrendingUp,
  Clock,
  Package,
  Tag,
  ShoppingBag,
  Star,
  Sparkles,
  FileText,
  Mic,
  X,
} from "lucide-react";
import { useCart, isMylarBalloon } from "@/lib/woo";
import { useProducts } from "@/lib/woo";
import { cn } from "@/lib/utils";
import { suggestCorrection } from "@/lib/search/search-utils";
import { getRecent, pushRecent } from "@/lib/search/recent";
import { usePopularSearches, logSearch } from "@/lib/search/popular";
import { suggestPages } from "@/lib/search/pages";
import { prefetchProductBySlug } from "@/lib/woo/useDbProducts";
import type { Product } from "@/lib/woo";

/* -------------------------------------------------------------------------- */
/*  Types                                                                    */
/* -------------------------------------------------------------------------- */

type LiveSearchProps = {
  variant?: "default" | "compact";
  placeholder?: string;
};

/* -------------------------------------------------------------------------- */
/*  Constants / helpers                                                      */
/* -------------------------------------------------------------------------- */

const MAX_PRODUCTS = 5;
const MAX_CATEGORIES = 4;

function getCategoryEmoji(slug: string): string {
  const map: Record<string, string> = {
    balloons: "🎈",
    "latex-balloons": "🎈",
    "mylar-balloons": "🎈",
    "balloon-bouquets": "🎁",
    "balloon-accessories": "🛠️",
    costumes: "🎭",
    birthdays: "🎂",
    seasonal: "🍂",
    halloween: "🎃",
    christmas: "🎄",
    graduation: "🎓",
    weddings: "💍",
    "party-supplies": "🎉",
    "shop-by-color": "🎨",
    "baby-shower": "👶",
    "bachelorette-party": "🍾",
    retirement: "🌴",
    "themes-occasions": "🎊",
  };
  if (map[slug]) return map[slug];
  for (const key of Object.keys(map)) {
    if (slug.includes(key) || key.includes(slug)) return map[key];
  }
  return "✨";
}

/* -------------------------------------------------------------------------- */
/*  Shimmer skeleton                                                         */
/* -------------------------------------------------------------------------- */

const SkeletonRow = () => (
  <div className="flex items-center gap-4 px-4 py-3">
    <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-sage-soft/50">
      <div className="h-full w-full animate-pulse bg-sage-soft/60" />
    </div>
    <div className="flex flex-1 flex-col gap-2">
      <div className="h-3.5 w-3/5 animate-pulse rounded bg-sage-soft/60" />
      <div className="h-3 w-1/2 animate-pulse rounded bg-sage-soft/50" />
      <div className="mt-1 h-3 w-16 animate-pulse rounded bg-sage-soft/40" />
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/*  Highlight helper                                                         */
/* -------------------------------------------------------------------------- */

const Highlight = ({ text, query }: { text: string; query: string }) => {
  if (!query.trim()) return <>{text}</>;
  const q = query.trim().toLowerCase();
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-sage/25 px-0.5 text-foreground">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  Product result item                                                      */
/* -------------------------------------------------------------------------- */

const ProductResultItem = ({
  product,
  query,
  highlighted,
  onHighlight,
  onNavigate,
  index,
}: {
  product: Product;
  query: string;
  highlighted: boolean;
  onHighlight: () => void;
  onNavigate: () => void;
  index: number;
}) => {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const price = product.salePrice ?? product.price;
  const onSale = product.salePrice != null && product.salePrice < product.price;
  const inStock = product.inStock;
  const needsConfig = isMylarBalloon(product);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (needsConfig) {
      navigate(`/product/${product.slug}`);
      onNavigate();
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? "",
      price,
      quantity: 1,
      category: product.category,
      categorySlugs: product.categorySlugs,
    });
  };

  return (
    <Link
      id={`search-result-${index}`}
      to={`/product/${product.slug}`}
      onClick={onNavigate}
      onMouseEnter={onHighlight}
      className={cn(
        "group flex items-center gap-4 px-4 py-3 transition-colors",
        highlighted ? "bg-sage-soft/60" : "hover:bg-sage-soft/30"
      )}
    >
      <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-black/[0.06]">
        <img
          src={product.images[0] ?? "/images/placeholder-product.svg"}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-[1.04]"
        />
        {onSale && (
          <span className="absolute left-1 top-1 rounded bg-badge-red px-1.5 py-[2px] text-[9px] font-bold uppercase tracking-wide text-white shadow-sm">
            Sale
          </span>
        )}
        {!inStock && (
          <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/70 text-[10px] font-bold uppercase tracking-wide text-foreground/60 backdrop-blur-[1px]">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-[14px] font-medium leading-snug text-foreground">
          <Highlight text={product.name} query={query} />
        </p>
        {product.categoryLabel && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/50">
            {product.categoryLabel}
          </p>
        )}
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-foreground tabular-nums">
            ${price.toFixed(2)}
          </span>
          {onSale && product.price > price && (
            <span className="text-[12px] text-foreground/40 line-through">
              ${product.price.toFixed(2)}
            </span>
          )}
          {product.rating > 0 && (
            <span className="ml-auto flex items-center gap-0.5 text-[11px] font-semibold text-amber-500">
              <Star className="h-3 w-3 fill-current" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {inStock && (
        <button
          type="button"
          onClick={handleAdd}
          className="hidden shrink-0 items-center justify-center gap-1 rounded-full bg-party-green px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white opacity-0 shadow-sm transition-all hover:bg-party-green-deep group-hover:opacity-100 sm:flex"
        >
          <ShoppingBag className="h-3 w-3" />
          {needsConfig ? "Choose" : "Add"}
        </button>
      )}
    </Link>
  );
};

/* -------------------------------------------------------------------------- */
/*  LiveSearch                                                               */
/* -------------------------------------------------------------------------- */

const LiveSearch = ({
  variant = "default",
  placeholder = "Search balloons, costumes, piñatas…",
}: LiveSearchProps) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const trimmed = query.trim();
  const navigate = useNavigate();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Search data
  const { products: productResults, total: productTotal } = useProducts({
    search: trimmed,
    perPage: MAX_PRODUCTS,
  });

  const { products: popularProducts } = useProducts({
    sort: "rating",
    perPage: 4,
  });

  // Recent searches
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    setRecent(getRecent());
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const next = pushRecent(term);
    setRecent(next);
  }, []);

  // Keyboard navigation state
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  // Build flat list of selectable items for keyboard nav
  const productItems = trimmed ? productResults : [];
  const categoryItems = trimmed ? suggestCategories(trimmed) : [];
  const pageItems = trimmed ? suggestPages(trimmed) : [];
  const recentItems = !trimmed ? recent.slice(0, 5) : [];
  const popularItems = !trimmed ? popularProducts : [];
  const popularTerms = usePopularSearches();

  // Voice search (Chrome / Safari on mobile)
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const voiceSupported =
    typeof window !== "undefined" &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const startVoice = useCallback(() => {
    const Ctor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      recognitionRef.current = rec;
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e: any) => {
        const said = e?.results?.[0]?.[0]?.transcript ?? "";
        if (said) {
          setQuery(said);
          setOpen(true);
        }
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  }, []);

  const selectableCount =
    productItems.length + categoryItems.length + recentItems.length;

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((i) => (i < selectableCount - 1 ? i + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((i) => (i > 0 ? i - 1 : selectableCount - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < productItems.length) {
          const p = productItems[highlightedIndex];
          addRecentSearch(trimmed);
          navigate(`/product/${p.slug}`);
          setOpen(false);
        } else if (highlightedIndex >= productItems.length) {
          const catIndex = highlightedIndex - productItems.length;
          if (catIndex < categoryItems.length) {
            addRecentSearch(trimmed);
            navigate(`/shop/${categoryItems[catIndex].slug}`);
            setOpen(false);
          }
        } else if (trimmed) {
          addRecentSearch(trimmed);
          navigate(`/search?q=${encodeURIComponent(trimmed)}`);
          setOpen(false);
        }
      } else if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    },
    [
      selectableCount,
      highlightedIndex,
      productItems,
      categoryItems,
      trimmed,
      navigate,
      addRecentSearch,
    ]
  );

  // Scroll active item into view
  const listRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (highlightedIndex < 0) return;
    const el = document.getElementById(`search-result-${highlightedIndex}`);
    if (el && listRef.current) {
      const listRect = listRef.current.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (elRect.bottom > listRect.bottom) {
        el.scrollIntoView({ block: "nearest" });
      } else if (elRect.top < listRect.top) {
        el.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedIndex]);

  // Reset highlight when results change
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [trimmed]);

  // Prefetch popular products on mount
  useEffect(() => {
    popularProducts.forEach((p) => prefetchProductBySlug(p.slug));
  }, [popularProducts]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  // Derive "did you mean?"
  const suggestion = trimmed ? suggestCorrection(trimmed) : undefined;

  const showProducts = trimmed && productItems.length > 0;
  const showCategories = trimmed && categoryItems.length > 0;
  const showRecent = !trimmed && recentItems.length > 0;
  const showPopular = !trimmed && popularItems.length > 0;
  const showPages = trimmed && pageItems.length > 0;
  const showEmpty =
    trimmed &&
    productItems.length === 0 &&
    categoryItems.length === 0 &&
    pageItems.length === 0;

  let globalIndex = 0;

  const isCompact = variant === "compact";
  const inputHeight = isCompact ? "h-11" : "h-12";

  return (
    <div ref={wrapperRef} className="relative">
      {/* Search input */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!trimmed) return;
          addRecentSearch(trimmed);
          logSearch(trimmed, productTotal);
          navigate(`/search?q=${encodeURIComponent(trimmed)}`);
          setOpen(false);
        }}
        className={cn(
          "flex w-full items-center gap-3 rounded-full border border-transparent bg-white px-4 transition-all",
          open && "border-sage/20 shadow-[0_12px_34px_-26px_rgba(15,23,42,0.55)]"
        )}
      >
        <label htmlFor={inputId} className="sr-only,only">
          Search products
        </label>
        <Search
          className="h-[18px] w-[18px] shrink-0 text-foreground/50"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
          className={cn(
            "min-w-0 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-foreground/40 focus:outline-none",
            inputHeight
          )}
        />
        {query.trim() && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-foreground/40 transition-colors hover:bg-sage-soft hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        {voiceSupported && (
          <button
            type="button"
            onClick={startVoice}
            aria-label="Search by voice"
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
              listening
                ? "bg-badge-red text-white"
                : "text-foreground/45 hover:bg-sage-soft hover:text-foreground"
            )}
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </form>

      {/* Dropdown */}
      {open && (
        <div
          ref={listRef}
          onKeyDown={handleKeyDown}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[min(78vh,640px)] overflow-y-auto overscroll-contain rounded-2xl border border-header-border bg-white shadow-[0_16px_48px_-12px_rgba(0,0,0,0.18)]"
        >
          {/* Recent searches */}
          {showRecent && (
            <section className="px-4 pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                <Clock className="h-3.5 w-3.5" />
                Recent searches
              </div>
              <div className="flex flex-wrap gap-2">
                {recentItems.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      addRecentSearch(term);
                      navigate(`/search?q=${encodeURIComponent(term)}`);
                      setOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft/50 px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-sage-soft"
                  >
                    <Clock className="h-3 w-3 text-foreground/40" />
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Trending searches (no query) */}
          {!trimmed && popularTerms.length > 0 && (
            <section className="px-4 pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                <TrendingUp className="h-3.5 w-3.5" />
                Trending searches
              </div>
              <div className="flex flex-wrap gap-2">
                {popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      addRecentSearch(term);
                      logSearch(term);
                      navigate(`/search?q=${encodeURIComponent(term)}`);
                      setOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-header-border bg-white px-3 py-1.5 text-[12px] font-semibold text-foreground transition-colors hover:bg-sage-soft/60"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Products */}
          {showProducts && (
            <section className="px-4 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                  <Package className="h-3.5 w-3.5" />
                  Products
                </div>
                <span className="text-[11px] text-foreground/40">
                  {productTotal} found
                </span>
              </div>
              <div className="flex flex-col">
                {productItems.map((p) => {
                  const idx = globalIndex++;
                  return (
                    <ProductResultItem
                      key={p.id}
                      product={p}
                      query={query}
                      highlighted={idx === highlightedIndex}
                      onHighlight={() => setHighlightedIndex(idx)}
                      onNavigate={() => {
                        addRecentSearch(trimmed);
                        setOpen(false);
                      }}
                      index={idx}
                    />
                  );
                })}
              </div>
              {productTotal > MAX_PRODUCTS && (
                <Link
                  to={`/search?q=${encodeURIComponent(trimmed)}`}
                  onClick={() => {
                    addRecentSearch(trimmed);
                    setOpen(false);
                  }}
                  className="mt-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-semibold text-sage transition-colors hover:bg-sage-soft/40"
                >
                  View all {productTotal} results
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </section>
          )}

          {/* Categories */}
          {showCategories && (
            <section className="px-4 pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                <Tag className="h-3.5 w-3.5" />
                Categories
              </div>
              <div className="flex flex-col">
                {categoryItems.map((cat) => {
                  const idx = globalIndex++;
                  return (
                    <Link
                      key={cat.slug}
                      id={`search-result-${idx}`}
                      to={`/shop/${cat.slug}`}
                      onClick={() => {
                        addRecentSearch(trimmed);
                        setOpen(false);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-foreground transition-colors",
                        idx === highlightedIndex
                          ? "bg-sage-soft/60"
                          : "hover:bg-sage-soft/30"
                      )}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft/60 text-[16px]">
                        {cat.emoji}
                      </span>
                      <span className="flex-1">
                        <Highlight text={cat.name} query={query} />
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-foreground/30" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Helpful pages */}
          {showPages && (
            <section className="px-4 pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                <FileText className="h-3.5 w-3.5" />
                Help & info
              </div>
              <div className="flex flex-col">
                {pageItems.map((pg) => (
                  <Link
                    key={pg.href}
                    to={pg.href}
                    onClick={() => {
                      addRecentSearch(trimmed);
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-sage-soft/30"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft/60">
                      <FileText className="h-4 w-4 text-foreground/60" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[14px] font-medium text-foreground">
                        {pg.title}
                      </span>
                      <span className="block text-[12px] text-foreground/55">
                        {pg.description}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-foreground/30" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Popular when no query */}
          {showPopular && (
            <section className="px-4 pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                <TrendingUp className="h-3.5 w-3.5" />
                Popular right now
              </div>
              <div className="flex flex-col">
                {popularItems.map((p) => {
                  const idx = globalIndex++;
                  return (
                    <ProductResultItem
                      key={p.id}
                      product={p}
                      query={query}
                      highlighted={idx === highlightedIndex}
                      onHighlight={() => setHighlightedIndex(idx)}
                      onNavigate={() => setOpen(false)}
                      index={idx}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* Did you mean? */}
          {suggestion && trimmed && (
            <div className="px-4 py-3">
              <p className="text-[13px] text-foreground/60">
                Did you mean{" "}
                <button
                  type="button"
                  onClick={() => {
                    setQuery(suggestion);
                    addRecentSearch(suggestion);
                    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
                    setOpen(false);
                  }}
                  className="font-semibold text-sage underline underline-offset-2 transition-colors hover:text-party-green"
                >
                  {suggestion}
                </button>
                ?
              </p>
            </div>
          )}

          {/* Empty state */}
          {showEmpty && (
            <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft/60">
                <Search className="h-6 w-6 text-foreground/40" />
              </div>
              <p className="text-[15px] font-semibold text-foreground">
                No results for “{trimmed}”
              </p>
              <p className="max-w-[280px] text-[13px] text-foreground/70">
                Try checking your spelling, using fewer words, or browse our
                categories.
              </p>
              <Link
                to="/shop"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-party-green px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-white shadow-sm transition-all hover:bg-party-green-deep"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Browse shop
              </Link>
            </div>
          )}

          {/* Search CTA footer when query exists */}
          {trimmed && (
            <div className="border-t border-header-border/50 px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  addRecentSearch(trimmed);
                  navigate(`/search?q=${encodeURIComponent(trimmed)}`);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sage-soft/50 py-2.5 text-[13px] font-semibold text-foreground transition-colors hover:bg-sage-soft"
              >
                <Search className="h-4 w-4 text-foreground/50" />
                Search for “{trimmed}”
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveSearch;
export { ProductResultItem };

/* -------------------------------------------------------------------------- */
/*  Category suggestion helper                                               */
/* -------------------------------------------------------------------------- */

function suggestCategories(query: string) {
  const q = query.toLowerCase();
  const all: { slug: string; name: string; emoji: string }[] = [];

  const map: Record<string, string> = {
    balloon: "balloons",
    latex: "latex-balloons",
    mylar: "mylar-balloons",
    foil: "mylar-balloons",
    bouquet: "balloon-bouquets",
    birthday: "birthdays",
    costume: "costumes",
    halloween: "halloween",
    christmas: "christmas",
    graduation: "graduation",
    party: "party-supplies",
    supply: "party-supplies",
    color: "shop-by-color",
    wedding: "weddings",
    baby: "baby-shower",
    shower: "baby-shower",
  };

  for (const [key, slug] of Object.entries(map)) {
    if (q.includes(key)) {
      all.push({
        slug,
        name: slug
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        emoji: getCategoryEmoji(slug),
      });
    }
  }

  const seen = new Set<string>();
  return all
    .filter((c) => {
      if (seen.has(c.slug)) return false;
      seen.add(c.slug);
      return true;
    })
    .slice(0, MAX_CATEGORIES);
}
