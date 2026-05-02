import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Search, Sparkles, X } from "lucide-react";
import { useProducts, useCategories } from "@/lib/woo";
import Stars from "@/components/shop/Stars";
import {
  type Category,
  categoryHref,
  flattenCategories,
} from "@/config/catalog";
import {
  TRENDING_SEARCHES,
  getRecent,
  pushRecent,
  removeRecent,
} from "@/lib/search/recent";

const DEBOUNCE_MS = 130;
const MAX_CATEGORY_HITS = 5;

type CategoryHit = { chain: string[]; node: Category; score: number };

const useDebouncedValue = <T,>(value: T, delay: number) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

export const InstantSearchOverlay = ({
  open,
  onClose,
  id,
}: {
  open: boolean;
  onClose: () => void;
  id?: string;
}) => {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const navigate = useNavigate();

  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, DEBOUNCE_MS);
  const isLoading = trimmed !== debounced;
  const isSearching = debounced.length > 0;

  const { products, total } = useProducts({ search: debounced, perPage: 6 });
  const popular = useProducts({ sort: "rating", perPage: 4 }).products;
  const categories = useCategories();

  // Category matches against the full taxonomy
  const categoryHits: CategoryHit[] = useMemo(() => {
    if (!isSearching) return [];
    const q = debounced.toLowerCase();
    const hits: CategoryHit[] = [];
    for (const { chain, node } of flattenCategories()) {
      const name = node.name.toLowerCase();
      if (name.startsWith(q)) hits.push({ chain, node, score: 3 });
      else if (name.includes(q)) hits.push({ chain, node, score: 2 });
    }
    hits.sort((a, b) => b.score - a.score || a.chain.length - b.chain.length);
    return hits.slice(0, MAX_CATEGORY_HITS);
  }, [isSearching, debounced]);

  const noMatches =
    isSearching && !isLoading && categoryHits.length === 0 && products.length === 0;

  // Reset and lock scroll while open
  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    setRecent(getRecent());
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    setRecent(pushRecent(trimmed));
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    onClose();
  };

  const handlePick = () => {
    if (debounced) pushRecent(debounced);
    onClose();
  };

  return (
    <div
      id={id}
      className="fixed inset-0 z-50 flex flex-col bg-foreground/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full bg-background shadow-[0_24px_48px_-12px_rgba(0,0,0,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto w-full max-w-[1100px] px-4 py-5">
          {/* Search bar */}
          <form
            onSubmit={submit}
            className="relative flex h-14 items-center gap-3 rounded-full border border-header-border bg-card px-5 focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/20"
          >
            <Search className="h-5 w-5 shrink-0 text-foreground/55" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, categories, brands…"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-foreground/40 focus:outline-none"
            />
            {trimmed && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/50 hover:bg-sage-soft hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ml-1 hidden sm:inline-flex h-9 items-center rounded-full px-3 text-[12px] font-medium text-foreground/60 hover:bg-sage-soft hover:text-foreground"
            >
              Esc
            </button>
            {/* Loading bar */}
            <div
              aria-hidden
              className={`pointer-events-none absolute -bottom-px left-6 right-6 h-0.5 rounded-full bg-sage transition-all duration-300 ${
                isLoading ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
              }`}
              style={{ transformOrigin: "left" }}
            />
          </form>

          {/* Suggestion chips when empty */}
          {!isSearching && (recent.length > 0 || TRENDING_SEARCHES.length > 0) && (
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              {recent.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                    <Clock className="h-3 w-3" /> Recent
                  </span>
                  {recent.map((q) => (
                    <span
                      key={q}
                      className="inline-flex items-center gap-1 rounded-full border border-header-border bg-card pl-3 pr-1 py-1 text-[12.5px] text-foreground/80"
                    >
                      <button
                        type="button"
                        onClick={() => setQuery(q)}
                        className="hover:text-foreground"
                      >
                        {q}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecent(removeRecent(q))}
                        aria-label={`Remove ${q}`}
                        className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full text-foreground/40 hover:bg-sage-soft hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                  <Sparkles className="h-3 w-3" /> Trending
                </span>
                {TRENDING_SEARCHES.slice(0, 6).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuery(q)}
                    className="rounded-full bg-sage-soft/70 px-3 py-1 text-[12.5px] font-medium text-foreground/85 hover:bg-sage hover:text-sage-foreground"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Body grid */}
          <div className="mt-5 grid gap-6 md:grid-cols-[220px_1fr]">
            {/* Left: categories rail (hits when typing, popular when empty) */}
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                {isSearching
                  ? categoryHits.length > 0
                    ? `Categories · ${categoryHits.length}`
                    : "Try a category"
                  : "Popular categories"}
              </p>
              {isSearching && categoryHits.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {categoryHits.map((hit) => {
                    const breadcrumb = hit.chain
                      .slice(0, -1)
                      .map(slugToName)
                      .join(" › ");
                    return (
                      <li key={hit.chain.join("/")}>
                        <Link
                          to={categoryHref(...hit.chain)}
                          onClick={handlePick}
                          className="flex items-start gap-2 rounded-md px-2.5 py-2 text-[13.5px] text-foreground/80 hover:bg-sage-soft hover:text-foreground"
                        >
                          <span aria-hidden className="mt-0.5">
                            {hit.node.emoji ?? "📁"}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-foreground">
                              <Highlight text={hit.node.name} q={debounced} />
                            </span>
                            {breadcrumb && (
                              <span className="block truncate text-[11px] text-foreground/55">
                                {breadcrumb}
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="flex flex-col gap-1">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        to={`/shop?category=${c.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[14px] text-foreground/80 hover:bg-sage-soft hover:text-foreground"
                      >
                        <span aria-hidden>{c.emoji}</span> {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Right: products */}
            <div className="min-w-0">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                  {isSearching
                    ? products.length === 0
                      ? "No matches"
                      : `Top results · ${total}`
                    : "Popular right now"}
                </p>
                {isSearching && products.length > 0 && (
                  <Link
                    to={`/search?q=${encodeURIComponent(debounced)}`}
                    onClick={handlePick}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-sage hover:underline"
                  >
                    See all <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>

              {noMatches ? (
                <NoMatches query={debounced} onPick={(q) => setQuery(q)} onClose={onClose} />
              ) : (
                <ul className="divide-y divide-header-border rounded-[10px] bg-card ring-1 ring-header-border">
                  {(isSearching ? products : popular).map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/product/${p.slug}`}
                        onClick={handlePick}
                        className="flex items-center gap-3 px-3 py-2.5 hover:bg-sage-soft/40"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-full w-full object-contain p-1"
                            loading="lazy"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[14px] font-semibold text-foreground">
                            <Highlight text={p.name} q={debounced} />
                          </p>
                          <div className="mt-0.5 flex items-center gap-2">
                            <Stars rating={p.rating} size={12} />
                            <span className="text-[11.5px] text-foreground/50">
                              · {p.categoryLabel}
                            </span>
                            {p.salePrice && (
                              <span className="rounded-sm bg-badge-red/10 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-badge-red">
                                Sale
                              </span>
                            )}
                          </div>
                        </div>
                        {p.salePrice ? (
                          <div className="shrink-0 text-right">
                            <div className="text-[14px] font-bold text-badge-red tabular-nums">
                              ${p.salePrice.toFixed(2)}
                            </div>
                            <div className="text-[11px] text-foreground/40 line-through tabular-nums">
                              ${p.price.toFixed(2)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[14px] font-bold text-sage tabular-nums">
                            ${p.price.toFixed(2)}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NoMatches = ({
  query,
  onPick,
  onClose,
}: {
  query: string;
  onPick: (q: string) => void;
  onClose: () => void;
}) => (
  <div className="rounded-[10px] bg-sage-soft/30 px-5 py-6 text-center">
    <p className="text-[14px] font-semibold text-foreground">
      No products matched “{query}”.
    </p>
    <p className="mt-1 text-[12.5px] text-foreground/60">
      Try a broader term or one of these popular searches:
    </p>
    <div className="mt-3 flex flex-wrap justify-center gap-2">
      {TRENDING_SEARCHES.slice(0, 5).map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onPick(q)}
          className="rounded-full bg-card px-3 py-1.5 text-[12.5px] font-medium text-foreground/85 ring-1 ring-header-border hover:bg-sage hover:text-sage-foreground hover:ring-transparent"
        >
          {q}
        </button>
      ))}
    </div>
    <Link
      to="/shop"
      onClick={onClose}
      className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-sage hover:underline"
    >
      Browse all products <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  </div>
);

const Highlight = ({ text, q }: { text: string; q: string }) => {
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-sm bg-sage/25 px-0.5 text-foreground">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
};

const slugToName = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

export default InstantSearchOverlay;
