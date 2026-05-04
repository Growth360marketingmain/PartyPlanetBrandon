import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Search, Sparkles, X } from "lucide-react";
import { useProducts } from "@/lib/woo";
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
const MAX_PRODUCT_HITS = 6;

type CategoryHit = { chain: string[]; node: Category };

const useDebouncedValue = <T,>(value: T, delay: number) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

type Props = {
  /** Compact = mobile (smaller input height). */
  variant?: "default" | "compact";
  className?: string;
  placeholder?: string;
};

export const LiveSearch = ({
  variant = "default",
  className = "",
  placeholder = "Search balloons, costumes, party supplies…",
}: Props) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, DEBOUNCE_MS);
  const isLoading = trimmed !== debounced;
  const isSearching = debounced.length > 0;
  const showDropdown = open && isSearching;

  const { products, total } = useProducts({ search: debounced, perPage: MAX_PRODUCT_HITS });

  const categoryHits: CategoryHit[] = useMemo(() => {
    if (!isSearching) return [];
    const q = debounced.toLowerCase();
    const hits: { hit: CategoryHit; score: number }[] = [];
    for (const { chain, node } of flattenCategories()) {
      const name = node.name.toLowerCase();
      if (name.startsWith(q)) hits.push({ hit: { chain, node }, score: 3 });
      else if (name.includes(q)) hits.push({ hit: { chain, node }, score: 2 });
    }
    hits.sort((a, b) => b.score - a.score || a.hit.chain.length - b.hit.chain.length);
    return hits.slice(0, MAX_CATEGORY_HITS).map((h) => h.hit);
  }, [isSearching, debounced]);

  const noMatches =
    showDropdown && !isLoading && categoryHits.length === 0 && products.length === 0;

  // Outside click → close
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  // Refresh recent list when first opening
  useEffect(() => {
    if (open) setRecent(getRecent());
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    setRecent(pushRecent(trimmed));
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    setOpen(false);
    inputRef.current?.blur();
  };

  const handlePick = () => {
    if (debounced) setRecent(pushRecent(debounced));
    setOpen(false);
  };

  const inputHeight = variant === "compact" ? "h-11" : "h-12";
  const buttonSize = variant === "compact" ? "h-8 w-8" : "h-9 w-9";

  // Show recent/trending dropdown only when input is empty AND focused (optional helper)
  const showSuggestions = open && !isSearching && (recent.length > 0 || TRENDING_SEARCHES.length > 0);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={submit}
        className={`group relative flex ${inputHeight} w-full items-center gap-2.5 rounded-full bg-background pl-5 pr-1.5 ring-1 ring-header-border/80 shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_2px_10px_-6px_rgba(20,30,50,0.18)] transition-all focus-within:ring-2 focus-within:ring-party-green/40 focus-within:shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_8px_24px_-10px_rgba(20,30,50,0.25)]`}
      >
        <Search className="h-4 w-4 shrink-0 text-foreground/45" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          aria-label="Search products"
          aria-expanded={showDropdown}
          aria-controls="live-search-results"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-foreground placeholder:text-foreground/45 focus:outline-none"
        />
        {trimmed && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-foreground/40 transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className={`grid ${buttonSize} shrink-0 place-items-center rounded-full bg-party-green text-background shadow-sm transition-all hover:bg-party-green-deep hover:scale-[1.04]`}
        >
          <Search className="h-4 w-4" />
        </button>
        {/* Loading bar */}
        <div
          aria-hidden
          className={`pointer-events-none absolute -bottom-px left-6 right-6 h-0.5 rounded-full bg-party-green transition-all duration-300 ${
            isLoading ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
          }`}
          style={{ transformOrigin: "left" }}
        />
      </form>

      {/* Suggestion (empty + focused) — small, optional */}
      {showSuggestions && (
        <Dropdown>
          {recent.length > 0 && (
            <div className="px-4 pt-3.5">
              <p className="mb-2 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                <Clock className="h-3 w-3" /> Recent searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recent.map((q) => (
                  <span
                    key={q}
                    className="inline-flex items-center gap-1 rounded-full border border-header-border bg-muted/50 pl-3 pr-1 py-1 text-[12.5px] text-foreground/80"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(q);
                        inputRef.current?.focus();
                      }}
                      className="hover:text-foreground"
                    >
                      {q}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecent(removeRecent(q))}
                      aria-label={`Remove ${q}`}
                      className="ml-0.5 grid h-5 w-5 place-items-center rounded-full text-foreground/40 hover:bg-background hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="px-4 py-3.5">
            <p className="mb-2 inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/55">
              <Sparkles className="h-3 w-3" /> Trending
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_SEARCHES.slice(0, 8).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setQuery(q);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full bg-party-green/10 px-3 py-1 text-[12.5px] font-medium text-party-green hover:bg-party-green hover:text-background"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </Dropdown>
      )}

      {/* Live results dropdown */}
      {showDropdown && (
        <Dropdown id="live-search-results">
          {noMatches ? (
            <div className="px-5 py-8 text-center">
              <p className="text-[14px] font-semibold text-foreground">
                No matches for "{debounced}"
              </p>
              <p className="mt-1 text-[12.5px] text-foreground/60">
                Try a broader term or one of these:
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {TRENDING_SEARCHES.slice(0, 5).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setQuery(q);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full bg-party-green/10 px-3 py-1 text-[12.5px] font-medium text-party-green hover:bg-party-green hover:text-background"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {categoryHits.length > 0 && (
                <div className="border-b border-header-border/60 px-2 py-2">
                  <p className="px-3 pb-1.5 pt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                    Categories
                  </p>
                  <ul className="space-y-0.5">
                    {categoryHits.map((hit) => {
                      const breadcrumb = hit.chain.slice(0, -1).map(slugToName).join(" › ");
                      return (
                        <li key={hit.chain.join("/")}>
                          <Link
                            to={categoryHref(...hit.chain)}
                            onClick={handlePick}
                            className="flex items-start gap-2.5 rounded-lg px-3 py-1.5 text-[13.5px] text-foreground/85 transition-colors hover:bg-party-green/8 hover:text-foreground"
                          >
                            <span aria-hidden className="mt-0.5 text-[15px] leading-none">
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
                            <ArrowRight className="mt-1.5 h-3 w-3 shrink-0 text-foreground/30" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="px-2 py-2">
                <div className="flex items-center justify-between px-3 pb-1.5 pt-1">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/50">
                    {products.length === 0 && isLoading ? "Searching…" : `Products${total ? ` · ${total}` : ""}`}
                  </p>
                  {products.length > 0 && (
                    <Link
                      to={`/search?q=${encodeURIComponent(debounced)}`}
                      onClick={handlePick}
                      className="inline-flex items-center gap-1 text-[11.5px] font-bold uppercase tracking-[0.12em] text-party-green hover:underline"
                    >
                      See all <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>

                {products.length === 0 && isLoading ? (
                  <div className="space-y-1.5 px-1 pb-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-3 rounded-lg px-2 py-2">
                        <div className="h-12 w-12 shrink-0 animate-pulse rounded-md bg-muted" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                          <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted/70" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="space-y-0.5">
                    {products.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={handlePick}
                          className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-party-green/8"
                        >
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-card ring-1 ring-header-border">
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="h-full w-full object-contain p-1"
                              loading="lazy"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-[13.5px] font-semibold text-foreground">
                              <Highlight text={p.name} q={debounced} />
                            </p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <Stars rating={p.rating} size={11} />
                              <span className="truncate text-[11px] text-foreground/50">
                                · {p.categoryLabel}
                              </span>
                            </div>
                          </div>
                          {p.salePrice ? (
                            <div className="shrink-0 text-right">
                              <div className="text-[13.5px] font-bold text-badge-red tabular-nums">
                                ${p.salePrice.toFixed(2)}
                              </div>
                              <div className="text-[10.5px] text-foreground/40 line-through tabular-nums">
                                ${p.price.toFixed(2)}
                              </div>
                            </div>
                          ) : (
                            <span className="shrink-0 text-[13.5px] font-bold text-party-green tabular-nums">
                              ${p.price.toFixed(2)}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </Dropdown>
      )}
    </div>
  );
};

const Dropdown = ({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) => (
  <div
    id={id}
    role="listbox"
    className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 max-h-[min(70vh,560px)] overflow-y-auto overscroll-contain rounded-2xl border border-header-border/70 bg-card shadow-[0_24px_60px_-20px_rgba(15,25,45,0.35)] ring-1 ring-foreground/[0.03] animate-in fade-in slide-in-from-top-1 duration-150"
  >
    {children}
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
      <mark className="rounded-sm bg-party-green/20 px-0.5 text-foreground">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
};

const slugToName = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

export default LiveSearch;
