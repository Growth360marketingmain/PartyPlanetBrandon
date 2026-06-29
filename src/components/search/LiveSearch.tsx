import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  TrendingUp,
  Clock,
  X,
  Package,
  Tag,
  ShoppingBag,
  Star,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/lib/woo";
import { useProducts } from "@/lib/woo";
import { cn } from "@/lib/utils";
import { searchCache } from "@/lib/search/search-cache";
import { suggestCorrection } from "@/lib/search/search-utils";
import { useRecentSearches, addRecentSearch } from "@/lib/search/recent";
import { prefetchProductBySlug } from "@/lib/woo/useDbProducts";
import type { Product } from "@/lib/woo";

/* -------------------------------------------------------------------------- */
/*  Types                                                                    */
/* -------------------------------------------------------------------------- */

type LiveSearchProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onClose?: () => void;
  anchorRef?: React.RefObject<HTMLElement | null>;
};

/* -------------------------------------------------------------------------- */
/*  Constants / helpers                                                      */
/* -------------------------------------------------------------------------- */

const MAX_PRODUCTS = 5;
const MAX_CATEGORIES = 4;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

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
    <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-sage-soft/50 skeleton-pulse" />
    <div className="flex flex-1 flex-col gap-2">
      <div className="h-3.5 w-3/5 rounded bg-sage-soft/60 skeleton-pulse" />
      <div className="h-3 w-1/2 rounded bg-sage-soft/50 skeleton-pulse" />
      <div className="mt-1 h-3 w-16 rounded bg-sage-soft/40 skeleton-pulse" />
    </div>
  </div>
);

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
  const price = product.salePrice ?? product.price;
  const onSale = product.salePrice != null && product.salePrice < product.price;
  const inStock = product.inStock;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
          Add
        </button>
      )}
    </Link>
  );
};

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
/*  LiveSearch                                                               */
/* -------------------------------------------------------------------------- */

const LiveSearch = ({
  query,
  onQueryChange,
  onClose,
  anchorRef,
}: LiveSearchProps) => {
  const trimmed = query.trim();
  const navigate = useNavigate();

  // Search data
  const {
    products: productResults,
    total: productTotal,
  } = useProducts({
    search: trimmed,
    perPage: MAX_PRODUCTS,
  });

  const { products: popularProducts } = useProducts({
    sort: "rating",
    perPage: 4,
  });

  // Recent searches
  const recent = useRecentSearches();

  // Keyboard navigation state
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  // Build flat list of selectable items for keyboard nav
  const productItems = trimmed ? productResults : [];
  const categoryItems = trimmed ? suggestCategories(trimmed) : [];
  const recentItems = !trimmed ? recent.slice(0, 5) : [];
  const popularItems = !trimmed ? popularProducts : [];

  const selectableCount =
    productItems.length + categoryItems.length + recentItems.length;

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((i) =>
          i < selectableCount - 1 ? i + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((i) =>
          i > 0 ? i - 1 : selectableCount - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < productItems.length) {
          const p = productItems[highlightedIndex];
          addRecentSearch(trimmed);
          navigate(`/product/${p.slug}`);
          onClose?.();
        } else if (highlightedIndex >= productItems.length) {
          const catIndex = highlightedIndex - productItems.length;
          if (catIndex < categoryItems.length) {
            addRecentSearch(trimmed);
            navigate(`/shop/${categoryItems[catIndex].slug}`);
            onClose?.();
          }
        } else if (trimmed) {
          addRecentSearch(trimmed);
          navigate(`/search?q=${encodeURIComponent(trimmed)}`);
          onClose?.();
        }
      } else if (e.key === "Escape") {
        onClose?.();
      }
    },
    [
      selectableCount,
      highlightedIndex,
      productItems,
      categoryItems,
      trimmed,
      navigate,
      onClose,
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

  // Derive "did you mean?"
  const suggestion = trimmed ? suggestCorrection(trimmed) : undefined;

  const showProducts = trimmed && productItems.length > 0;
  const showCategories = trimmed && categoryItems.length > 0;
  const showRecent = !trimmed && recentItems.length > 0;
  const showPopular = !trimmed && popularItems.length > 0;
  const showEmpty = trimmed && productItems.length === 0 && categoryItems.length === 0;

  let globalIndex = 0;

  return (
    <div
      ref={listRef}
      onKeyDown={handleKeyDown}
      role="listbox"
      aria-label="Search suggestions"
      className="max-h-[70vh] w-full overflow-y-auto rounded-2xl border border-header-border bg-white shadow-[0_16px_48px_-12px_rgba(0,0,0,0.18)]"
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
                  onQueryChange(term);
                  addRecentSearch(term);
                  navigate(`/search?q=${encodeURIComponent(term)}`);
                  onClose?.();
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
                    onClose?.();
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
                onClose?.();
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
                    onClose?.();
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-foreground transition-colors",
                    idx === highlightedIndex ? "bg-sage-soft/60" : "hover:bg-sage-soft/30"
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
                  onNavigate={() => onClose?.()}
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
                onQueryChange(suggestion);
                addRecentSearch(suggestion);
                navigate(`/search?q=${encodeURIComponent(suggestion)}`);
                onClose?.();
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
          <p className="max-w-[280px] text-[13px] text-foreground/55">
            Try checking your spelling, using fewer words, or browse our categories.
          </p>
          <Link
            to="/shop"
            onClick={onClose}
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
              onClose?.();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sage-soft/50 py-2.5 text-[13px] font-semibold text-foreground transition-colors hover:bg-sage-soft"
          >
            <Search className="h-4 w-4 text-foreground/50" />
            Search for “{trimmed}”
          </button>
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

  // Hardcoded common category mappings for quick suggestions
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
      all.push({ slug, name: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), emoji: getCategoryEmoji(slug) });
    }
  }

  // Deduplicate
  const seen = new Set<string>();
  return all.filter((c) => {
    if (seen.has(c.slug)) return false;
    seen.add(c.slug);
    return true;
  }).slice(0, MAX_CATEGORIES);
}
