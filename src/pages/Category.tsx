import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ChevronRight, PanelLeftClose, PanelLeftOpen, SlidersHorizontal, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CategoryFilterSidebar from "@/components/CategoryFilterSidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  categoryHref,
  findCategory,
  getCategoryPath,
} from "@/config/categories";
import {
  applyFilters,
  collectAvailableTags,
  computePriceBounds,
  countActiveFilters,
  emptyFilters,
  filtersFromParams,
  filtersToParams,
  getProductsForCategory,
  SORT_OPTIONS,
  sortProducts,
  type FilterState,
  type SortKey,
} from "@/lib/mockProducts";
import { recordTagSelection } from "@/lib/userTagPreferences";

/** Brands available for the current product set. */
const collectBrands = (products: ReturnType<typeof getProductsForCategory>) => {
  const set = new Set<string>();
  products.forEach((p) => set.add(p.brand));
  return [...set].sort();
};

/** Active filter chips (rendered above the grid). */
const activeChips = (f: FilterState): { key: string; label: string; clear: (next: FilterState) => void }[] => {
  const chips: { key: string; label: string; clear: (n: FilterState) => void }[] = [];
  const tagGroups: Array<["gender" | "size" | "season" | "brand", string]> = [
    ["gender", "Gender"], ["size", "Size"], ["season", "Season"], ["brand", "Brand"],
  ];
  for (const [g, label] of tagGroups) {
    f[g].forEach((v) => chips.push({
      key: `${g}:${v}`,
      label: `${label}: ${v}`,
      clear: (n) => n[g].delete(v),
    }));
  }
  if (f.rating > 0) chips.push({ key: "rating", label: `${f.rating}★ & up`, clear: (n) => { n.rating = 0; } });
  if (f.priceMin != null || f.priceMax != null) {
    chips.push({
      key: "price",
      label: `$${f.priceMin ?? 0} – $${f.priceMax ?? "∞"}`,
      clear: (n) => { n.priceMin = null; n.priceMax = null; },
    });
  }
  if (f.onSale) chips.push({ key: "sale", label: "On sale", clear: (n) => { n.onSale = false; } });
  if (f.bestseller) chips.push({ key: "best", label: "Bestsellers", clear: (n) => { n.bestseller = false; } });
  if (f.newOnly) chips.push({ key: "new", label: "New arrivals", clear: (n) => { n.newOnly = false; } });
  return chips;
};

const CategoryPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const node = findCategory(slug);
  const [searchParams, setSearchParams] = useSearchParams();

  // Hydrate state from URL on mount AND whenever the slug changes.
  const initial = useMemo(() => filtersFromParams(searchParams), [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const [filters, setFilters] = useState<FilterState>(initial.filters);
  const [sort, setSort] = useState<SortKey>(initial.sort);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Reset when route changes.
  useEffect(() => {
    const seeded = filtersFromParams(new URLSearchParams(window.location.search));
    setFilters(seeded.filters);
    setSort(seeded.sort);
  }, [slug]);

  const allProducts = useMemo(() => getProductsForCategory(slug), [slug]);
  const available = useMemo(() => {
    const tags = collectAvailableTags(allProducts);
    return { ...tags, brand: collectBrands(allProducts) };
  }, [allProducts]);
  const priceBounds = useMemo(() => computePriceBounds(allProducts), [allProducts]);

  const visibleProducts = useMemo(() => {
    const filtered = applyFilters(allProducts, filters);
    return sortProducts(filtered, sort);
  }, [allProducts, filters, sort]);

  // Push state back into URL whenever filters or sort change (replace, not push).
  useEffect(() => {
    const next = filtersToParams(filters, sort);
    setSearchParams(next, { replace: true });
  }, [filters, sort, setSearchParams]);

  const cloneFilters = (prev: FilterState): FilterState => ({
    gender: new Set(prev.gender),
    size: new Set(prev.size),
    season: new Set(prev.season),
    brand: new Set(prev.brand),
    rating: prev.rating,
    priceMin: prev.priceMin,
    priceMax: prev.priceMax,
    onSale: prev.onSale,
    bestseller: prev.bestseller,
    newOnly: prev.newOnly,
  });

  const toggleTag = useCallback((group: "gender" | "size" | "season" | "brand", value: string) => {
    setFilters((prev) => {
      const next = cloneFilters(prev);
      if (next[group].has(value)) {
        next[group].delete(value);
      } else {
        next[group].add(value);
        if (group === "gender" || group === "size" || group === "season") {
          recordTagSelection(group, value);
        }
      }
      return next;
    });
  }, []);

  const setRating = useCallback((rating: number) => {
    setFilters((prev) => ({ ...cloneFilters(prev), rating }));
  }, []);

  const setPrice = useCallback((priceMin: number | null, priceMax: number | null) => {
    setFilters((prev) => ({ ...cloneFilters(prev), priceMin, priceMax }));
  }, []);

  const toggleFlag = useCallback((flag: "onSale" | "bestseller" | "newOnly") => {
    setFilters((prev) => ({ ...cloneFilters(prev), [flag]: !prev[flag] }));
  }, []);

  const clearFilters = useCallback(() => setFilters(emptyFilters()), []);

  // SEO meta.
  if (typeof document !== "undefined" && node) {
    document.title = `${node.name} | Party Planet`;
    const desc = node.description ?? `Shop ${node.name} at Party Planet.`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", desc.slice(0, 160));
  }

  if (!node) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-background">
        <Header />
        <main className="mx-auto max-w-[1200px] px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Category not found</h1>
          <p className="mt-2 text-header-muted">We couldn't find a category for "{slug}".</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-sage-foreground">
            Back to home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const trail = getCategoryPath(node.slug);
  const subs = node.children ?? [];
  const siblings =
    trail.length > 1
      ? (trail[trail.length - 2].children ?? []).filter((s) => s.slug !== node.slug)
      : CATEGORIES.filter((c) => c.slug !== node.slug).slice(0, 6);

  const hasFilters =
    available.gender.length + available.size.length + available.season.length + available.brand.length > 0
    || priceBounds[1] > priceBounds[0];
  const activeCount = countActiveFilters(filters);
  const chips = activeChips(filters);

  const filterPanel = (
    <CategoryFilterSidebar
      filters={filters}
      available={available}
      priceBounds={priceBounds}
      onToggleTag={toggleTag}
      onSetRating={setRating}
      onSetPrice={setPrice}
      onToggleFlag={toggleFlag}
      onClear={clearFilters}
      totalCount={allProducts.length}
      visibleCount={visibleProducts.length}
    />
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-header-muted">
          <Link to="/" className="hover:text-sage">Home</Link>
          {trail.map((n, i) => (
            <span key={n.slug} className="flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5" />
              {i === trail.length - 1 ? (
                <span className="font-medium text-foreground">{n.name}</span>
              ) : (
                <Link to={categoryHref(n.slug)} className="hover:text-sage">{n.name}</Link>
              )}
            </span>
          ))}
        </nav>

        {/* Header */}
        <header className="mt-4 md:mt-6">
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">{node.name}</h1>
          {node.description && (
            <p className="mt-2 max-w-2xl text-base text-header-muted">{node.description}</p>
          )}
        </header>

        {/* Sub-category tiles */}
        {subs.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-foreground mb-4">Browse {node.name}</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
              {subs.map((sub) => (
                <li key={sub.slug}>
                  <Link
                    to={categoryHref(sub.slug)}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-header-border bg-card p-4 hover:border-sage hover:shadow-md transition-all"
                  >
                    <span className="text-sm font-semibold text-foreground group-hover:text-sage">{sub.name}</span>
                    {sub.children && sub.children.length > 0 && (
                      <span className="mt-2 text-xs text-header-muted">{sub.children.length} sub-categories</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Filter sidebar + product grid */}
        <section className="mt-10">
          {/* Toolbar: mobile filter trigger + sort */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            {hasFilters && (
              <div className="md:hidden">
                <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                  <SheetTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-full border border-header-border bg-card px-4 py-2 text-sm font-medium text-foreground"
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      Filters
                      {activeCount > 0 && (
                        <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sage px-1.5 text-[11px] font-bold text-sage-foreground">
                          {activeCount}
                        </span>
                      )}
                    </button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto bg-background p-4">
                    <div className="mt-2">{filterPanel}</div>
                  </SheetContent>
                </Sheet>
              </div>
            )}

            <div className="ml-auto flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-header-muted">
                {visibleProducts.length} {visibleProducts.length === 1 ? "result" : "results"}
              </span>
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-medium text-header-muted">Sort by</label>
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger id="sort-select" className="h-9 w-[180px] rounded-full border-header-border bg-card text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {chips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setFilters((prev) => {
                    const next = cloneFilters(prev);
                    chip.clear(next);
                    return next;
                  })}
                  className="inline-flex items-center gap-1 rounded-full border border-header-border bg-sage-soft/40 px-3 py-1 text-xs font-medium text-foreground hover:bg-sage-soft"
                >
                  {chip.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-sage hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          <div
            className={[
              "grid gap-6 items-start",
              hasFilters && sidebarOpen ? "md:grid-cols-[260px_1fr]" : "md:grid-cols-[auto_1fr]",
            ].join(" ")}
          >
            {/* Desktop sidebar */}
            {hasFilters && (
              <div className="hidden md:block">
                {sidebarOpen ? (
                  <div className="sticky top-4">
                    <div className="mb-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Collapse filters"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-header-muted hover:text-foreground hover:bg-sage-soft/50"
                      >
                        <PanelLeftClose className="h-4 w-4" />
                        Hide
                      </button>
                    </div>
                    {filterPanel}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Show filters"
                    className="sticky top-4 inline-flex flex-col items-center gap-2 rounded-2xl border border-header-border bg-card px-2 py-3 text-xs font-medium text-foreground hover:border-sage hover:text-sage"
                  >
                    <PanelLeftOpen className="h-4 w-4" />
                    <span className="[writing-mode:vertical-rl] rotate-180">
                      Filters{activeCount > 0 ? ` (${activeCount})` : ""}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Product grid */}
            <div>
              {visibleProducts.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-header-border bg-card/40 p-10 text-center">
                  {allProducts.length === 0 ? (
                    <>
                      <p className="text-header-muted">
                        Products in <span className="font-semibold text-foreground">{node.name}</span> will appear here.
                      </p>
                      <p className="mt-1 text-xs text-header-muted">
                        Slug: <code className="rounded bg-muted px-1.5 py-0.5">{node.slug}</code>
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-foreground font-medium">No products match your filters.</p>
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-3 inline-flex items-center rounded-full bg-sage px-4 py-2 text-sm font-medium text-sage-foreground hover:opacity-90"
                      >
                        Clear filters
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                  {visibleProducts.map((p) => {
                    const onSale = p.compareAtPrice && p.compareAtPrice > p.price;
                    const href = p.slug ? `/product/${p.slug}` : "#";
                    return (
                      <li key={p.id}>
                        <Link
                          to={href}
                          className="group block rounded-2xl border border-header-border bg-card overflow-hidden hover:border-sage hover:shadow-md transition-all"
                        >
                          <div className="relative aspect-square bg-sage-soft/30 flex items-center justify-center overflow-hidden">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-3/4 w-3/4 object-contain group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                            <div className="absolute left-2 top-2 flex flex-col gap-1">
                              {onSale && (
                                <span className="rounded-full bg-badge-red px-2 py-0.5 text-[10px] font-bold text-white">SALE</span>
                              )}
                              {p.flags?.bestseller && (
                                <span className="rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold text-background">BESTSELLER</span>
                              )}
                              {p.flags?.new && (
                                <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-sage-foreground">NEW</span>
                              )}
                            </div>
                          </div>
                          <div className="p-3">
                            <p className="text-[11px] uppercase tracking-wide text-header-muted">{p.brand}</p>
                            <h3 className="mt-0.5 text-sm font-semibold text-foreground line-clamp-2 group-hover:text-sage">
                              {p.name}
                            </h3>
                            <div className="mt-1 flex items-center gap-1 text-[11px] text-header-muted">
                              <span className="text-amber-500">★</span>
                              <span className="font-medium text-foreground">{p.rating.toFixed(1)}</span>
                              <span>({p.reviewCount})</span>
                            </div>
                            <p className="mt-1 text-sm text-header-muted">{p.priceRange}</p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Related categories */}
        {siblings.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-foreground mb-4">You might also like</h2>
            <ul className="flex flex-wrap gap-2">
              {siblings.slice(0, 8).map((s) => (
                <li key={s.slug}>
                  <Link
                    to={categoryHref(s.slug)}
                    className="inline-flex items-center rounded-full border border-header-border bg-card px-4 py-2 text-sm text-foreground hover:border-sage hover:text-sage transition-colors"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;
