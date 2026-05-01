import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Search, Sparkles, X } from "lucide-react";
import { useProducts } from "@/lib/woo";
import Stars from "@/components/shop/Stars";
import {
  CATALOG,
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
const MAX_CATEGORIES = 4;
const MAX_PRODUCTS = 6;

type CategoryHit = { chain: string[]; node: Category; score: number };

const useDebouncedValue = <T,>(value: T, delay: number) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

const isMac = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);

export const InstantSearchOverlay = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, DEBOUNCE_MS);
  const isLoading = trimmed !== debounced;
  const isSearching = debounced.length > 0;

  // Live results
  const { products, total } = useProducts({
    search: debounced,
    perPage: MAX_PRODUCTS,
  });
  const popular = useProducts({ sort: "rating", perPage: 4 }).products;

  // Category matches against full taxonomy
  const categoryHits: CategoryHit[] = useMemo(() => {
    if (!isSearching) return [];
    const q = debounced.toLowerCase();
    const hits: CategoryHit[] = [];
    for (const { chain, node } of flattenCategories()) {
      const name = node.name.toLowerCase();
      if (name.startsWith(q)) hits.push({ chain, node, score: 3 });
      else if (name.includes(q)) hits.push({ chain, node, score: 2 });
      else if (chain.some((s) => s.includes(q))) hits.push({ chain, node, score: 1 });
    }
    hits.sort((a, b) => b.score - a.score || a.chain.length - b.chain.length);
    return hits.slice(0, MAX_CATEGORIES);
  }, [isSearching, debounced]);

  // Build flat keyboard-nav rows
  type Row =
    | { kind: "category"; hit: CategoryHit }
    | { kind: "product"; product: (typeof products)[number] }
    | { kind: "see-all" };
  const rows: Row[] = useMemo(() => {
    if (!isSearching) return [];
    const r: Row[] = [];
    categoryHits.forEach((hit) => r.push({ kind: "category", hit }));
    products.forEach((product) => r.push({ kind: "product", product }));
    if (total > products.length) r.push({ kind: "see-all" });
    return r;
  }, [isSearching, categoryHits, products, total]);

  const noMatches =
    isSearching && !isLoading && categoryHits.length === 0 && products.length === 0;

  // Reset / lock body scroll on open
  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      return;
    }
    setRecent(getRecent());
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Reset highlighted row when results change
  useEffect(() => setActiveIndex(0), [debounced]);

  // Keyboard nav (Esc + arrows + Enter handled here for arrows/Esc)
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (rows.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % rows.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + rows.length) % rows.length);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose, rows.length]);

  if (!open) return null;

  const goToQuery = (q: string) => {
    const t = q.trim();
    if (!t) return;
    setRecent(pushRecent(t));
    navigate(`/search?q=${encodeURIComponent(t)}`);
    onClose();
  };

  const navigateRow = (row: Row) => {
    if (row.kind === "category") {
      navigate(categoryHref(...row.hit.chain));
      if (debounced) pushRecent(debounced);
      onClose();
    } else if (row.kind === "product") {
      navigate(`/product/${row.product.slug}`);
      if (debounced) pushRecent(debounced);
      onClose();
    } else {
      goToQuery(debounced);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rows.length > 0) {
      navigateRow(rows[activeIndex]);
    } else if (trimmed) {
      goToQuery(trimmed);
    }
  };

  const featured = CATALOG.filter((c) => c.featured).slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="flex min-h-full items-start justify-center px-3 py-[8vh] sm:py-[10vh]">
        <div
          className="relative w-full max-w-[720px] overflow-hidden rounded-2xl bg-card shadow-2xl ring-1 ring-foreground/10 animate-in zoom-in-95 slide-in-from-top-2 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search input */}
          <form onSubmit={submit} className="relative">
            <div className="flex h-16 items-center gap-3 border-b border-header-border/70 px-5">
              <Search className="h-5 w-5 shrink-0 text-foreground/55" />
              <input
                ref={inputRef}
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, categories & more…"
                className="min-w-0 flex-1 bg-transparent text-[16px] text-foreground placeholder:text-foreground/40 focus:outline-none"
                aria-label="Search"
                aria-autocomplete="list"
                aria-activedescendant={
                  rows.length > 0 ? `search-row-${activeIndex}` : undefined
                }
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
              <kbd className="hidden sm:inline-flex h-7 items-center rounded-md border border-header-border bg-muted/50 px-2 text-[11px] font-semibold text-foreground/60">
                Esc
              </kbd>
            </div>
            {/* Loading bar */}
            <div
              aria-hidden
              className={`absolute bottom-0 left-0 h-0.5 bg-sage transition-all duration-300 ${
                isLoading ? "w-1/2 opacity-100" : "w-0 opacity-0"
              }`}
            />
          </form>

          {/* Body */}
          <div className="max-h-[min(64vh,560px)] overflow-y-auto">
            {!isSearching ? (
              <EmptyState
                recent={recent}
                onPickQuery={(q) => setQuery(q)}
                onRemoveRecent={(q) => setRecent(removeRecent(q))}
                onSubmitQuery={goToQuery}
                featured={featured}
                popular={popular}
                onClose={onClose}
              />
            ) : noMatches ? (
              <NoResults query={debounced} onPickQuery={(q) => setQuery(q)} onClose={onClose} />
            ) : (
              <ResultsList
                rows={rows}
                activeIndex={activeIndex}
                setActiveIndex={setActiveIndex}
                onNavigate={navigateRow}
                total={total}
                query={debounced}
              />
            )}
          </div>

          {/* Footer hint */}
          <div className="flex items-center justify-between gap-2 border-t border-header-border/70 bg-muted/30 px-4 py-2.5 text-[11px] text-foreground/55">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <KbdKey>↑</KbdKey><KbdKey>↓</KbdKey> navigate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <KbdKey>↵</KbdKey> open
              </span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <KbdKey>{isMac() ? "⌘" : "Ctrl"}</KbdKey><KbdKey>K</KbdKey> to toggle
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Empty state (no query) ─── */
const EmptyState = ({
  recent,
  onPickQuery,
  onRemoveRecent,
  onSubmitQuery,
  featured,
  popular,
  onClose,
}: {
  recent: string[];
  onPickQuery: (q: string) => void;
  onRemoveRecent: (q: string) => void;
  onSubmitQuery: (q: string) => void;
  featured: Category[];
  popular: ReturnType<typeof useProducts>["products"];
  onClose: () => void;
}) => (
  <div className="space-y-6 p-5">
    {recent.length > 0 && (
      <Section
        icon={<Clock className="h-3.5 w-3.5" />}
        label="Recent searches"
      >
        <div className="flex flex-wrap gap-2">
          {recent.map((q) => (
            <span
              key={q}
              className="group inline-flex items-center gap-1 rounded-full border border-header-border bg-background pl-3 pr-1 py-1 text-[13px] text-foreground/80"
            >
              <button
                type="button"
                onClick={() => onSubmitQuery(q)}
                className="hover:text-foreground"
              >
                {q}
              </button>
              <button
                type="button"
                onClick={() => onRemoveRecent(q)}
                aria-label={`Remove ${q}`}
                className="ml-1 flex h-5 w-5 items-center justify-center rounded-full text-foreground/40 hover:bg-sage-soft hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </Section>
    )}

    <Section icon={<Sparkles className="h-3.5 w-3.5" />} label="Trending searches">
      <div className="flex flex-wrap gap-2">
        {TRENDING_SEARCHES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onPickQuery(q)}
            className="rounded-full bg-sage-soft/70 px-3 py-1.5 text-[13px] font-medium text-foreground/85 transition-colors hover:bg-sage hover:text-sage-foreground"
          >
            {q}
          </button>
        ))}
      </div>
    </Section>

    <Section label="Browse categories">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {featured.map((cat) => (
          <Link
            key={cat.slug}
            to={categoryHref(cat.slug)}
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg border border-header-border bg-background px-3 py-2.5 text-[13px] font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-sage/60 hover:shadow-sm"
          >
            <span aria-hidden className="text-base">{cat.emoji}</span>
            <span className="truncate">{cat.name}</span>
          </Link>
        ))}
      </div>
    </Section>

    {popular.length > 0 && (
      <Section label="Popular right now">
        <ul className="divide-y divide-header-border/60 overflow-hidden rounded-xl ring-1 ring-header-border/60">
          {popular.map((p) => (
            <li key={p.id}>
              <Link
                to={`/product/${p.slug}`}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 hover:bg-sage-soft/40"
              >
                <Thumb src={p.images[0]} alt={p.name} />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[13.5px] font-semibold text-foreground">{p.name}</p>
                  <Stars rating={p.rating} size={11} />
                </div>
                <Price price={p.price} salePrice={p.salePrice} />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    )}
  </div>
);

/* ─── Results list ─── */
const ResultsList = ({
  rows,
  activeIndex,
  setActiveIndex,
  onNavigate,
  total,
  query,
}: {
  rows: Array<
    | { kind: "category"; hit: CategoryHit }
    | { kind: "product"; product: ReturnType<typeof useProducts>["products"][number] }
    | { kind: "see-all" }
  >;
  activeIndex: number;
  setActiveIndex: (i: number) => void;
  onNavigate: (row: any) => void;
  total: number;
  query: string;
}) => {
  // Group rows for display
  let cursor = 0;
  const categoryRows = rows.filter((r) => r.kind === "category");
  const productRows = rows.filter((r) => r.kind === "product");
  const seeAllRow = rows.find((r) => r.kind === "see-all");

  return (
    <div className="p-3">
      {categoryRows.length > 0 && (
        <Section label={`Categories · ${categoryRows.length}`} compact>
          <ul role="listbox" className="space-y-0.5">
            {categoryRows.map((row) => {
              const idx = cursor++;
              const active = idx === activeIndex;
              const hit = (row as any).hit as CategoryHit;
              const breadcrumb = hit.chain
                .slice(0, -1)
                .map((slug) => slugToName(slug))
                .join(" › ");
              return (
                <li key={hit.chain.join("/")}>
                  <button
                    id={`search-row-${idx}`}
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => onNavigate(row)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                      active ? "bg-sage-soft text-foreground" : "hover:bg-sage-soft/50"
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-lg ring-1 ring-header-border/60">
                      {hit.node.emoji ?? "📁"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-foreground">
                        <Highlight text={hit.node.name} q={query} />
                      </span>
                      {breadcrumb && (
                        <span className="block truncate text-[11.5px] text-foreground/55">
                          {breadcrumb}
                        </span>
                      )}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-foreground/40" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {productRows.length > 0 && (
        <Section label={`Products · ${total}`} compact>
          <ul role="listbox" className="space-y-0.5">
            {productRows.map((row) => {
              const idx = cursor++;
              const active = idx === activeIndex;
              const p = (row as any).product;
              return (
                <li key={p.id}>
                  <button
                    id={`search-row-${idx}`}
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => onNavigate(row)}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${
                      active ? "bg-sage-soft" : "hover:bg-sage-soft/50"
                    }`}
                  >
                    <Thumb src={p.images[0]} alt={p.name} />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[13.5px] font-semibold text-foreground">
                        <Highlight text={p.name} q={query} />
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="text-[11.5px] text-foreground/55">{p.categoryLabel}</span>
                        {p.salePrice && (
                          <span className="rounded-sm bg-badge-red/10 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-badge-red">
                            Sale
                          </span>
                        )}
                      </div>
                    </div>
                    <Price price={p.price} salePrice={p.salePrice} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {seeAllRow && (
        <button
          id={`search-row-${cursor}`}
          role="option"
          aria-selected={cursor === activeIndex}
          onMouseEnter={() => setActiveIndex(cursor)}
          onClick={() => onNavigate(seeAllRow)}
          className={`mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-bold uppercase tracking-[0.1em] text-sage transition-colors ${
            cursor === activeIndex ? "bg-sage-soft" : "hover:bg-sage-soft/50"
          }`}
        >
          See all {total} results
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

/* ─── No results ─── */
const NoResults = ({
  query,
  onPickQuery,
  onClose,
}: {
  query: string;
  onPickQuery: (q: string) => void;
  onClose: () => void;
}) => (
  <div className="px-6 py-10 text-center">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft">
      <Search className="h-5 w-5 text-foreground/55" />
    </div>
    <h3 className="mt-4 text-[16px] font-bold text-foreground">
      No matches for "{query}"
    </h3>
    <p className="mt-1 text-[13px] text-foreground/60">
      Try a broader keyword or browse one of these instead.
    </p>
    <div className="mt-5 flex flex-wrap justify-center gap-2">
      {TRENDING_SEARCHES.slice(0, 5).map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onPickQuery(q)}
          className="rounded-full bg-sage-soft/70 px-3 py-1.5 text-[12.5px] font-medium text-foreground/85 hover:bg-sage hover:text-sage-foreground"
        >
          {q}
        </button>
      ))}
    </div>
    <Link
      to="/shop"
      onClick={onClose}
      className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12px] font-bold uppercase tracking-[0.1em] text-background hover:bg-sage hover:text-sage-foreground"
    >
      Browse all products
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  </div>
);

/* ─── Bits ─── */
const Section = ({
  icon,
  label,
  compact,
  children,
}: {
  icon?: React.ReactNode;
  label: string;
  compact?: boolean;
  children: React.ReactNode;
}) => (
  <div className={compact ? "mb-2" : ""}>
    <div className={`flex items-center gap-1.5 ${compact ? "px-2 pb-1.5 pt-2" : "mb-2"} text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/50`}>
      {icon}
      {label}
    </div>
    {children}
  </div>
);

const Thumb = ({ src, alt }: { src: string; alt: string }) => (
  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border">
    <img src={src} alt={alt} className="h-full w-full object-contain p-1" loading="lazy" />
  </div>
);

const Price = ({ price, salePrice }: { price: number; salePrice?: number }) => (
  <div className="shrink-0 text-right">
    {salePrice ? (
      <>
        <div className="text-[13.5px] font-bold text-badge-red tabular-nums">${salePrice.toFixed(2)}</div>
        <div className="text-[11px] text-foreground/40 line-through tabular-nums">${price.toFixed(2)}</div>
      </>
    ) : (
      <div className="text-[13.5px] font-bold text-foreground tabular-nums">${price.toFixed(2)}</div>
    )}
  </div>
);

const KbdKey = ({ children }: { children: React.ReactNode }) => (
  <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-header-border bg-background px-1 text-[10px] font-semibold text-foreground/70">
    {children}
  </kbd>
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
