import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Search, TrendingUp, X } from "lucide-react";
import { searchProducts, type MockProduct } from "@/lib/mockProducts";
import { findCategory } from "@/config/categories";

const RECENT_KEY = "pp.recentSearches.v1";
const TRENDING = ["Halloween", "Balloons", "Birthday", "Christmas", "Spider-Man"];

const loadRecent = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.slice(0, 6) : [];
  } catch {
    return [];
  }
};

const saveRecent = (q: string) => {
  if (typeof window === "undefined" || !q.trim()) return;
  const prev = loadRecent().filter((r) => r.toLowerCase() !== q.toLowerCase());
  const next = [q, ...prev].slice(0, 6);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
};

const Highlight = ({ text, q }: { text: string; q: string }) => {
  const needle = q.trim();
  if (!needle) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(needle.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-sage/20 text-foreground rounded px-0.5">{text.slice(idx, idx + needle.length)}</mark>
      {text.slice(idx + needle.length)}
    </>
  );
};

type Props = {
  autoFocus?: boolean;
  /** Optional initial query, e.g. when used on /search. */
  initialQuery?: string;
  /** Class on the root form. */
  className?: string;
};

const InstantSearch = ({ autoFocus = false, initialQuery = "", className = "" }: Props) => {
  const [query, setQuery] = useState(initialQuery);
  const [debounced, setDebounced] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLFormElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  // Debounce input → suggestions.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 120);
    return () => clearTimeout(t);
  }, [query]);

  // Load recent searches when popover opens.
  useEffect(() => {
    if (open) setRecent(loadRecent());
  }, [open]);

  // Click-outside closes popover.
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const products: MockProduct[] = useMemo(
    () => (debounced.trim() ? searchProducts(debounced, 6) : []),
    [debounced],
  );

  // Quick category matches.
  const categoryMatches = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return [] as { slug: string; name: string }[];
    const candidates = ["costumes", "balloons", "birthdays", "themes", "seasonal", "party-supplies"];
    const out: { slug: string; name: string }[] = [];
    for (const slug of candidates) {
      const c = findCategory(slug);
      if (c && c.name.toLowerCase().includes(q)) out.push({ slug: c.slug, name: c.name });
    }
    return out.slice(0, 3);
  }, [debounced]);

  const submit = (q: string) => {
    const value = q.trim();
    if (!value) return;
    saveRecent(value);
    setOpen(false);
    inputRef.current?.blur();
    navigate(`/search?q=${encodeURIComponent(value)}`);
  };

  // Keyboard navigation across product list.
  const totalRows = products.length + categoryMatches.length;
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, Math.max(0, totalRows - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && totalRows > 0) {
        if (highlight < categoryMatches.length) {
          const c = categoryMatches[highlight];
          setOpen(false);
          navigate(`/category/${c.slug}`);
          return;
        }
        const p = products[highlight - categoryMatches.length];
        if (p) {
          setOpen(false);
          navigate(p.slug ? `/product/${p.slug}` : `/search?q=${encodeURIComponent(query)}`);
          return;
        }
      }
      submit(query);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  useEffect(() => { setHighlight(0); }, [debounced]);

  return (
    <form
      ref={rootRef}
      role="search"
      onSubmit={(e) => { e.preventDefault(); submit(query); }}
      className={`relative w-full ${className}`}
    >
      <label htmlFor="instant-search-input" className="sr-only">Search</label>
      <input
        id="instant-search-input"
        ref={inputRef}
        type="search"
        autoComplete="off"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search costumes, balloons, themes…"
        aria-expanded={open}
        aria-controls="instant-search-popover"
        className="h-11 w-full rounded-full border border-header-border bg-background pl-4 sm:pl-5 pr-12 text-base sm:text-sm placeholder:text-header-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => { setQuery(""); setDebounced(""); inputRef.current?.focus(); }}
          className="absolute right-11 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-header-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-header-muted hover:text-foreground transition-colors"
      >
        <Search className="h-4 w-4" />
      </button>

      {open && (
        <div
          id="instant-search-popover"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-header-border bg-card shadow-xl"
        >
          {!debounced.trim() ? (
            <div className="p-4">
              {recent.length > 0 && (
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-header-muted">
                      <Clock className="h-3 w-3" /> Recent
                    </h3>
                    <button
                      type="button"
                      onClick={() => { window.localStorage.removeItem(RECENT_KEY); setRecent([]); }}
                      className="text-[11px] text-header-muted hover:text-foreground hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {recent.map((r) => (
                      <li key={r}>
                        <button
                          type="button"
                          onClick={() => { setQuery(r); submit(r); }}
                          className="rounded-full border border-header-border bg-background px-3 py-1 text-xs text-foreground hover:border-sage hover:text-sage"
                        >
                          {r}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-header-muted">
                <TrendingUp className="h-3 w-3" /> Trending
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {TRENDING.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => { setQuery(t); submit(t); }}
                      className="rounded-full bg-sage-soft/60 px-3 py-1 text-xs font-medium text-foreground hover:bg-sage-soft"
                    >
                      {t}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : products.length === 0 && categoryMatches.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-foreground">No matches for "{debounced}"</p>
              <p className="mt-1 text-xs text-header-muted">Try a different keyword or browse categories.</p>
            </div>
          ) : (
            <div className="py-2">
              {categoryMatches.length > 0 && (
                <div className="px-2 pb-1">
                  <h3 className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-header-muted">Categories</h3>
                  <ul>
                    {categoryMatches.map((c, i) => {
                      const active = highlight === i;
                      return (
                        <li key={c.slug}>
                          <button
                            type="button"
                            onMouseEnter={() => setHighlight(i)}
                            onClick={() => { setOpen(false); navigate(`/category/${c.slug}`); }}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm ${active ? "bg-sage-soft" : "hover:bg-sage-soft/50"}`}
                          >
                            <Search className="h-3.5 w-3.5 text-header-muted" />
                            <span className="text-foreground">
                              <Highlight text={c.name} q={debounced} />
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {products.length > 0 && (
                <div className="px-2 pt-1">
                  <h3 className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-header-muted">Products</h3>
                  <ul>
                    {products.map((p, i) => {
                      const idx = categoryMatches.length + i;
                      const active = highlight === idx;
                      return (
                        <li key={p.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setHighlight(idx)}
                            onClick={() => {
                              saveRecent(debounced);
                              setOpen(false);
                              navigate(p.slug ? `/product/${p.slug}` : `/search?q=${encodeURIComponent(debounced)}`);
                            }}
                            className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left ${active ? "bg-sage-soft" : "hover:bg-sage-soft/50"}`}
                          >
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-sage-soft/40">
                              <img src={p.image} alt="" className="h-9 w-9 object-contain" loading="lazy" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-foreground">
                                <Highlight text={p.name} q={debounced} />
                              </p>
                              <p className="mt-0.5 flex items-center gap-2 text-xs text-header-muted">
                                <span>{p.brand}</span>
                                <span aria-hidden>•</span>
                                <span className="font-semibold text-foreground">${p.price.toFixed(2)}</span>
                                <span aria-hidden>•</span>
                                <span>★ {p.rating.toFixed(1)}</span>
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              <div className="mt-1 border-t border-header-border px-2 py-2">
                <button
                  type="button"
                  onClick={() => submit(debounced)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-2 text-sm font-semibold text-sage hover:bg-sage-soft/50"
                >
                  <span>See all results for "{debounced}"</span>
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
};

export default InstantSearch;
