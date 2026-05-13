import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import ProductGrid from "@/components/shop/ProductGrid";
import NumberedPagination from "@/components/shop/NumberedPagination";
import EmptyState from "@/components/shop/EmptyState";
import CategoryCardsRail from "@/components/shop/CategoryCardsRail";
import CategorySidebar from "@/components/shop/CategorySidebar";
import DynamicFilterSidebar, { type DynamicFiltersState } from "@/components/shop/filters/DynamicFilterSidebar";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import SortDropdown, { type SortValue } from "@/components/shop/filters/SortDropdown";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, LayoutGrid, SlidersHorizontal } from "lucide-react";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { useCategoryFacets } from "@/lib/woo/useCategoryFacets";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import { allowedFacetKeys, allowedFacetValues } from "@/config/categoryFilterRules";
import { rewriteCategoryPath } from "@/config/categoryRedirects";
import {
  categoryHref,
  findCategoryBySlugPath,
  type Category,
} from "@/config/catalog";

const Shop = () => {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();

  // Parse /shop/:a/:b/:c -> ["a","b","c"]
  const activePath = useMemo(() => {
    const segs = pathname.replace(/^\/shop\/?/, "").split("/").filter(Boolean);
    return segs;
  }, [pathname]);

  // Legacy slug redirects — rewrite any old slug segments and bounce.
  const rewritten = useMemo(() => rewriteCategoryPath(activePath), [activePath]);
  if (rewritten) {
    const search = window.location.search || "";
    return <Navigate to={`/shop/${rewritten.join("/")}${search}`} replace />;
  }

  const chain = useMemo(() => findCategoryBySlugPath(activePath), [activePath]);
  const activeLeaf: Category | undefined = chain[chain.length - 1];

  const [filters, setFilters] = useState<DynamicFiltersState>(() => {
    const facets: Record<string, string[]> = {};
    for (const [k, v] of params.entries()) {
      if (k.startsWith("f_") && v) facets[k.slice(2)] = v.split(",").filter(Boolean);
    }
    return {
      onSaleOnly: params.get("sale") === "1",
      minPrice: params.get("min") ? Number(params.get("min")) : undefined,
      maxPrice: params.get("max") ? Number(params.get("max")) : undefined,
      facets,
    };
  });
  const [sort, setSort] = useState<SortValue>((params.get("sort") as SortValue) || "featured");

  // Pagination — numbered pages, fixed 18 per page (3×6 desktop grid).
  // Bouquets is a small, hand-curated collection that needs a custom display
  // order (Table → Floor → #1, #2, …). Fetch them all in one page so the
  // client-side reorder isn't fighting Postgres pagination.
  const isBouquetsLeaf = activePath[activePath.length - 1] === "bouquets";
  const PER_PAGE = isBouquetsLeaf ? 60 : 18;
  const [page, setPage] = useState(() => Math.max(1, parseInt(params.get("page") || "1", 10)));

  // In-page search box (debounced) — scoped to the current category.
  const [searchInput, setSearchInput] = useState<string>(params.get("q") ?? "");
  const [searchQuery, setSearchQuery] = useState<string>(params.get("q") ?? "");
  useEffect(() => {
    const t = setTimeout(() => setSearchQuery(searchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  // When the category path changes (e.g. the user clicks a tile in the rail),
  // reset transient filters so stale chips like "audience=kids" don't leak
  // across categories. Skip the very first render so initial URL params load.
  const isFirstPathRender = useRef(true);
  useEffect(() => {
    if (isFirstPathRender.current) {
      isFirstPathRender.current = false;
      return;
    }
    setFilters({ facets: {} });
    setSort("featured");
    setSearchInput("");
    setSearchQuery("");
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Reset to page 1 whenever filters/sort/search change
  const isFirstResetRender = useRef(true);
  useEffect(() => {
    if (isFirstResetRender.current) { isFirstResetRender.current = false; return; }
    setPage(1);
  }, [filters, sort, searchQuery]);

  // Debounced filter state — fed to data fetches AND to the URL so back/forward works.
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedFilters(filters), 200);
    return () => clearTimeout(t);
  }, [filters]);

  // Sync URL <-> debounced state. Use `push` so the back button restores prior filter
  // sets; only collapse the very first hydration into a replace.
  const isFirstUrlSync = useRef(true);
  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedFilters.onSaleOnly) next.set("sale", "1");
    if (debouncedFilters.minPrice != null) next.set("min", String(debouncedFilters.minPrice));
    if (debouncedFilters.maxPrice != null) next.set("max", String(debouncedFilters.maxPrice));
    for (const [k, vals] of Object.entries(debouncedFilters.facets)) {
      if (vals.length) next.set(`f_${k}`, vals.join(","));
    }
    if (sort !== "featured") next.set("sort", sort);
    if (searchQuery) next.set("q", searchQuery);
    if (page > 1) next.set("page", String(page));
    const replace = isFirstUrlSync.current;
    isFirstUrlSync.current = false;
    setParams(next, { replace });
  }, [debouncedFilters, sort, searchQuery, page, setParams]);

  // Routing strategy:
  //  - /shop                       -> latest products
  //  - /shop/:top                  -> editorial fan-out (rolls up many Woo cats)
  //  - /shop/:top/:sub[/...]       -> filter by deepest slug, include children
  const topSlug = activePath[0];
  const leafSlug = activePath[activePath.length - 1];
  const isLeafQuery = activePath.length >= 2;
  const editorialSlug: EditorialSlug | undefined =
    !isLeafQuery && topSlug && topSlug in EDITORIAL_TO_WOO
      ? (topSlug as EditorialSlug)
      : undefined;

  const sortMap: Record<SortValue, NonNullable<Parameters<typeof useDbProducts>[0]["sort"]>> = {
    featured: "featured",
    "best-sellers": "best_sellers",
    newest: "newest",
    "price-asc": "price_asc",
    "price-desc": "price_desc",
    "name-asc": "name_asc",
    "name-desc": "name_desc",
    "in-stock": "in_stock",
    "on-sale": "on_sale",
    updated: "updated",
    rating: "popular",
  };

  // Editorial top-level (e.g. /shop/balloons) → multi-slug roll-up.
  // Deep paths (e.g. /shop/balloons/latex) → single slug + descendants.
  const queryCategory = isLeafQuery ? leafSlug : undefined;
  const queryCategories = editorialSlug ? EDITORIAL_TO_WOO[editorialSlug] : undefined;
  const { rows, total, loading } = useDbProducts({
    category: queryCategory,
    categories: queryCategories,
    includeChildren: isLeafQuery || !!editorialSlug,
    onSale: debouncedFilters.onSaleOnly,
    search: searchQuery || undefined,
    sort: sortMap[sort] ?? "featured",
    page,
    perPage: PER_PAGE,
    minPrice: debouncedFilters.minPrice,
    maxPrice: debouncedFilters.maxPrice,
    facets: debouncedFilters.facets,
  });
  // Size emphasis can come from either an explicit facet filter OR from the
  // current category slug being a size leaf (e.g. /shop/balloons/latex/5-inch).
  const slugToSize = (slug?: string): string | undefined => {
    if (!slug) return undefined;
    const m = slug.match(/^(\d+)-inch$/i);
    return m ? `${m[1]} inch` : undefined;
  };
  const facetSize = debouncedFilters.facets?.size_norm?.[0];
  const routeSize = slugToSize(leafSlug);
  const activeSizeFilter = facetSize ?? routeSize;
  const products = useMemo(
    () =>
      rows.map((r) => {
        const matched =
          activeSizeFilter && Array.isArray(r.size_norm) && r.size_norm.includes(activeSizeFilter)
            ? activeSizeFilter
            : undefined;
        return dbRowToProduct(r, { matchedSize: matched });
      }),
    [rows, activeSizeFilter],
  );

  // Custom display order for the Bouquets collection:
  // Table Bouquets → Floor Bouquets → #1, #2, #3 … (numeric, ascending).
  // Applies whenever the active path ends at "bouquets" and the user hasn't
  // overridden sort beyond the default.
  const orderedProducts = useMemo(() => {
    if (!isBouquetsLeaf || sort !== "featured") return products;
    const rank = (name: string): number => {
      const n = name.trim().toLowerCase();
      if (n.startsWith("table ")) return -2_000_000;
      if (n.startsWith("floor ")) return -1_000_000;
      const m = n.match(/^#\s*(\d+)/);
      if (m) return parseInt(m[1], 10);
      return Number.MAX_SAFE_INTEGER; // anything else, alpha last
    };
    return [...products].sort((a, b) => {
      const ra = rank(a.name);
      const rb = rank(b.name);
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name);
    });
  }, [products, isBouquetsLeaf, sort]);

  const { facets: facetConfig, loading: facetsLoading } = useCategoryFacets({
    category: queryCategory,
    editorial: editorialSlug,
    includeChildren: isLeafQuery,
    selected: debouncedFilters.facets,
    onSale: debouncedFilters.onSaleOnly,
    minPrice: debouncedFilters.minPrice,
    maxPrice: debouncedFilters.maxPrice,
    search: searchQuery || undefined,
  });

  // Strict per-category allowlist — hides any facets that drift in from the DB
  // config (e.g. theme/character on /shop/balloons/latex). Price/on_sale always
  // pass through if allowed.
  const allowed = useMemo(() => allowedFacetKeys(activePath), [activePath]);
  const filteredFacetConfig = useMemo(
    () =>
      facetConfig
        .filter((f) => allowed.has(f.facet_key))
        .map((f) => {
          const valueAllow = allowedFacetValues(activePath, f.facet_key);
          if (!valueAllow || !("values" in f) || !Array.isArray(f.values)) return f;
          return { ...f, values: f.values.filter((v) => valueAllow.has(v.value)) };
        }),
    [facetConfig, allowed, activePath],
  );

  const reset = () => {
    setFilters({ facets: {} });
    setSort("featured");
    setSearchInput("");
    setSearchQuery("");
    setPage(1);
  };

  const isRoot = activePath.length === 0;
  const title = activeLeaf ? activeLeaf.name : "Shop all products";
  const intro = activeLeaf?.hint
    ? activeLeaf.hint
    : "Hand-picked party essentials, shipped fast. Filter by color, price, and offers to find exactly what you need for the moment.";

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...chain.map((node, i) => {
      const isLast = i === chain.length - 1;
      const href = categoryHref(...activePath.slice(0, i + 1));
      return isLast ? { label: node.name } : { label: node.name, href };
    }),
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        {/* Page hero / breadcrumbs */}
        <section className="premium-grain w-full border-b border-header-border/60 bg-gradient-to-b from-[hsl(45,42%,98%)] to-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-6 sm:pt-9 md:pt-12 pb-5 sm:pb-7">
            <Breadcrumbs items={breadcrumbItems} />
            <div className="mt-4 flex flex-col gap-2">
              <span className="eyebrow text-sage">
                {activeLeaf ? "Collection" : "The Shop"}
              </span>
              <h1 className="font-display text-[34px] sm:text-[42px] md:text-[52px] font-medium leading-[1.05] tracking-tight text-foreground">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-foreground/65">
                {intro}
              </p>
            </div>
            {isRoot && (
              <div className="mt-7">
                <CategoryCardsRail activeSlug={activePath[0]} />
              </div>
            )}
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-8 md:pt-10 pb-14 md:pb-20">
            <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
              {/* Desktop sidebar */}
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(20,20,30,0.04),0_12px_32px_-16px_rgba(20,20,30,0.10)]">
                  <div
                    className="flex h-full flex-col overflow-y-auto
                               [scrollbar-width:thin] [scrollbar-color:hsl(var(--sage)/0.3)_transparent]"
                  >
                    {/* Categories block */}
                    <div className="bg-gradient-to-b from-[hsl(45,42%,98%)] to-card px-5 pt-5 pb-4">
                      <CategorySidebar activePath={activePath} />
                    </div>

                    {/* Section divider */}
                    <div className="relative px-5">
                      <div className="h-px bg-gradient-to-r from-transparent via-header-border to-transparent" />
                    </div>

                    {/* Filters block */}
                    <div className="px-5 pt-5 pb-6">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">
                          Refine
                        </span>
                        <span className="h-px flex-1 bg-header-border/60" />
                      </div>
                      <DynamicFilterSidebar
                        facets={filteredFacetConfig}
                        value={filters}
                        onChange={setFilters}
                        onReset={reset}
                        loading={facetsLoading}
                      />
                    </div>
                  </div>
                </div>
              </aside>

              {/* Main column */}
              <div className="min-w-0">
                {/* Premium listing header */}
                <div className="mb-5 overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(20,20,30,0.04),0_8px_24px_-12px_rgba(20,20,30,0.08)]">
                  {/* Top row: breadcrumbs + title/intro */}
                  <div className="border-b border-header-border/60 bg-gradient-to-b from-[hsl(45,42%,98%)] to-card px-5 py-4 sm:px-6 sm:py-5">
                    <Breadcrumbs items={breadcrumbItems} />
                    <div className="mt-2 flex flex-col gap-1">
                      <h2 className="font-display text-[22px] font-medium leading-tight tracking-tight text-foreground sm:text-[26px]">
                        {title}
                      </h2>
                      <p className="line-clamp-2 max-w-2xl text-[13.5px] leading-relaxed text-foreground/60">
                        {intro}
                      </p>
                    </div>
                  </div>

                  {/* Toolbar: count · search · sort · mobile filter */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                      <FilterDrawer
                        value={filters}
                        onChange={setFilters}
                        onReset={reset}
                        resultCount={total}
                        activePath={activePath}
                        facets={filteredFacetConfig}
                        loading={facetsLoading}
                      />
                      <p className="text-[13px] text-foreground/65">
                        {loading ? (
                          <span className="inline-block h-4 w-40 animate-pulse rounded bg-sage-soft/60 align-middle" />
                        ) : total === 0 ? (
                          <>No products</>
                        ) : (
                          <>
                            Showing{" "}
                            <strong className="font-semibold text-foreground tabular-nums">
                              {((page - 1) * PER_PAGE + 1).toLocaleString()}–
                              {Math.min(page * PER_PAGE, total).toLocaleString()}
                            </strong>{" "}
                            of{" "}
                            <strong className="font-semibold text-foreground tabular-nums">
                              {total.toLocaleString()}
                            </strong>{" "}
                            {activeLeaf ? activeLeaf.name : total === 1 ? "product" : "products"}
                          </>
                        )}
                        {searchQuery && (
                          <> for &ldquo;<span className="font-medium text-foreground">{searchQuery}</span>&rdquo;</>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
                      <div className="relative hidden sm:block">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/45" />
                        <Input
                          type="search"
                          value={searchInput}
                          onChange={(e) => setSearchInput(e.target.value)}
                          placeholder={
                            activeLeaf
                              ? `Search in ${activeLeaf.name}…`
                              : "Search products or SKU…"
                          }
                          className="h-10 w-[220px] rounded-full border-header-border/80 pl-8 pr-8 text-[13px]"
                          aria-label="Search products in this category"
                        />
                        {searchInput && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setSearchInput("")}
                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-foreground/55 hover:text-foreground"
                            aria-label="Clear search"
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                      <SortDropdown value={sort} onChange={setSort} />
                    </div>
                  </div>

                  {/* Active filter chips row (only when present) */}
                  <div className="empty:hidden border-t border-header-border/60 bg-sage-soft/20 px-5 py-3 sm:px-6">
                    <ActiveFilterChips value={filters} onChange={setFilters} facets={filteredFacetConfig} />
                  </div>
                </div>

                {loading ? (
                  <ProductGrid products={[]} isLoading />
                ) : products.length === 0 ? (
                  <EmptyState
                    title="No products match your filters"
                    description="Try clearing a filter or browse all products."
                    ctaLabel="Reset filters"
                    ctaHref="/shop"
                  />
                ) : (
                  <>
                    <ProductGrid products={orderedProducts} columns={3} />
                    <NumberedPagination
                      page={page}
                      pageSize={PER_PAGE}
                      total={total}
                      onChange={(p) => {
                        setPage(p);
                        if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Shop;
