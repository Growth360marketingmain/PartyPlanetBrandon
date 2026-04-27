import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { LayoutGrid, PanelLeftClose, PanelLeftOpen, Rows3, SlidersHorizontal, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CategoryFilterSidebar from "@/components/CategoryFilterSidebar";
import CategoryHero from "@/components/category/CategoryHero";
import SubCategoryHero from "@/components/category/SubCategoryHero";
import SubcategoryRail from "@/components/category/SubcategoryRail";
import ProductCardPremium from "@/components/product/ProductCardPremium";
import RecentlyViewed from "@/components/product/RecentlyViewed";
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
import { getCategoryMeta } from "@/config/categoryMeta";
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

const collectBrands = (products: ReturnType<typeof getProductsForCategory>) => {
  const set = new Set<string>();
  products.forEach((p) => set.add(p.brand));
  return [...set].sort();
};

const activeChips = (f: FilterState): { key: string; label: string; clear: (n: FilterState) => void }[] => {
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

const CategoryPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const node = findCategory(slug);
  const [searchParams, setSearchParams] = useSearchParams();

  const initial = useMemo(() => filtersFromParams(searchParams), [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const [filters, setFilters] = useState<FilterState>(initial.filters);
  const [sort, setSort] = useState<SortKey>(initial.sort);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");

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

  useEffect(() => {
    const next = filtersToParams(filters, sort);
    setSearchParams(next, { replace: true });
  }, [filters, sort, setSearchParams]);

  const toggleTag = useCallback((group: "gender" | "size" | "season" | "brand", value: string) => {
    setFilters((prev) => {
      const next = cloneFilters(prev);
      if (next[group].has(value)) next[group].delete(value);
      else {
        next[group].add(value);
        if (group === "gender" || group === "size" || group === "season") {
          recordTagSelection(group, value);
        }
      }
      return next;
    });
  }, []);

  const setRating = useCallback((rating: number) => setFilters((prev) => ({ ...cloneFilters(prev), rating })), []);
  const setPrice = useCallback((priceMin: number | null, priceMax: number | null) =>
    setFilters((prev) => ({ ...cloneFilters(prev), priceMin, priceMax })), []);
  const toggleFlag = useCallback((flag: "onSale" | "bestseller" | "newOnly") =>
    setFilters((prev) => ({ ...cloneFilters(prev), [flag]: !prev[flag] })), []);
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
          <p className="mt-2 text-foreground/60">We couldn't find a category for "{slug}".</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background">
            Back to home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const trail = getCategoryPath(node.slug);
  const isTopLevel = trail.length === 1;
  const subs = node.children ?? [];
  const meta = getCategoryMeta(trail[0].slug);
  const siblings =
    trail.length > 1
      ? (trail[trail.length - 2].children ?? []).filter((s) => s.slug !== node.slug)
      : CATEGORIES.filter((c) => c.slug !== node.slug).slice(0, 6);

  const hasFilters =
    available.gender.length + available.size.length + available.season.length + available.brand.length > 0
    || priceBounds[1] > priceBounds[0];
  const activeCount = countActiveFilters(filters);
  const chips = activeChips(filters);
  const hasActiveFiltering = activeCount > 0;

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

  const gridCols = density === "compact"
    ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
    : "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-8">
        {isTopLevel ? (
          <CategoryHero node={node} trail={trail} productCount={allProducts.length} />
        ) : (
          <SubCategoryHero node={node} trail={trail} productCount={allProducts.length} />
        )}

        {/* Subcategory rail (only when there are children) */}
        {subs.length > 0 && (
          <SubcategoryRail parent={node} items={subs} accentHsl={meta.accent} />
        )}

        {/* PLP shell */}
        <section className="mt-12">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-header-border/60 pb-3">
            <div className="flex items-center gap-3">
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
                          <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 text-[11px] font-bold text-background">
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
              <p className="text-sm text-foreground/60">
                <span className="font-semibold text-foreground">{visibleProducts.length}</span>{" "}
                {visibleProducts.length === 1 ? "result" : "results"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Density toggle (desktop only) */}
              <div className="hidden md:inline-flex h-9 items-center rounded-full border border-header-border bg-card p-1">
                <button
                  type="button"
                  onClick={() => setDensity("comfortable")}
                  aria-label="Comfortable view"
                  aria-pressed={density === "comfortable"}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                    density === "comfortable" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDensity("compact")}
                  aria-label="Compact view"
                  aria-pressed={density === "compact"}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                    density === "compact" ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  <Rows3 className="h-3.5 w-3.5" />
                </button>
              </div>

              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger className="h-9 w-[180px] rounded-full border-header-border bg-card text-sm">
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

          {/* Active filter chips */}
          {chips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2 animate-fade-in">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setFilters((prev) => {
                    const next = cloneFilters(prev);
                    chip.clear(next);
                    return next;
                  })}
                  className="inline-flex items-center gap-1 rounded-full border border-foreground/20 bg-foreground/5 px-3 py-1 text-xs font-medium text-foreground hover:bg-foreground/10 hover:border-foreground/40 transition-all"
                >
                  {chip.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-foreground/60 hover:text-foreground hover:underline"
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
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-foreground/60 hover:text-foreground hover:bg-sage-soft/50"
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
                    className="sticky top-4 inline-flex flex-col items-center gap-2 rounded-2xl border border-header-border bg-card px-2 py-3 text-xs font-medium text-foreground hover:border-foreground/40"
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
                <div className="rounded-3xl border-2 border-dashed border-header-border bg-card/40 p-12 text-center">
                  {allProducts.length === 0 ? (
                    <>
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft/60">
                        <SlidersHorizontal className="h-6 w-6 text-foreground/60" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground">Coming soon</h3>
                      <p className="mt-1 text-sm text-foreground/60">
                        Products in <span className="font-semibold text-foreground">{node.name}</span> will appear here.
                      </p>
                      <div className="mt-5 flex flex-wrap justify-center gap-2">
                        {["costumes", "balloons", "birthdays"].map((s) => {
                          const c = findCategory(s);
                          if (!c) return null;
                          return (
                            <Link
                              key={s}
                              to={categoryHref(s)}
                              className="rounded-full border border-header-border bg-card px-4 py-2 text-sm hover:border-foreground/40"
                            >
                              {c.name}
                            </Link>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg font-semibold text-foreground">No products match your filters</h3>
                      <p className="mt-1 text-sm text-foreground/60">Try removing a filter or two.</p>
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-5 inline-flex items-center rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background hover:opacity-90"
                      >
                        Clear filters
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <ul className={`grid gap-4 md:gap-5 ${gridCols} animate-fade-in`}>
                  {visibleProducts.map((p) => (
                    <li key={p.id}>
                      <ProductCardPremium product={p} density={density} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Recently viewed — only when not actively filtering, so it doesn't compete */}
        {!hasActiveFiltering && <RecentlyViewed />}

        {/* Related categories */}
        {siblings.length > 0 && (
          <section className="mt-16">
            <h2 className="text-lg font-bold text-foreground mb-4">Keep exploring</h2>
            <ul className="flex flex-wrap gap-2">
              {siblings.slice(0, 10).map((s) => (
                <li key={s.slug}>
                  <Link
                    to={categoryHref(s.slug)}
                    className="inline-flex items-center rounded-full border border-header-border bg-card px-4 py-2 text-sm text-foreground hover:border-foreground/40 transition-colors"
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
