import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileAnnouncementBar from "@/components/mobile/MobileAnnouncementBar";
import MobileDepartmentChips from "@/components/mobile/MobileDepartmentChips";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import ProductGrid from "@/components/shop/ProductGrid";
import NumberedPagination from "@/components/shop/NumberedPagination";
import EmptyState from "@/components/shop/EmptyState";
import CategoryCardsRail from "@/components/shop/CategoryCardsRail";
import CategorySidebar from "@/components/shop/CategorySidebar";
import DynamicFilterSidebar, { type DynamicFiltersState } from "@/components/shop/filters/DynamicFilterSidebar";
import ShopSidebar from "@/components/shop/ShopSidebar";
import QuickLinksRail from "@/components/shop/QuickLinksRail";
import { shopPageMetaFor } from "@/lib/shop/category-config";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import SortDropdown, { type SortValue } from "@/components/shop/filters/SortDropdown";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { useCategoryFacets } from "@/lib/woo/useCategoryFacets";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import { allowedFacetKeys, allowedFacetValues } from "@/config/categoryFilterRules";
import { rewriteCategoryPath } from "@/config/categoryRedirects";
import {
  categoryHref,
  type Category,
} from "@/config/catalog";
import { useHydratedCatalog, findChainIn } from "@/lib/woo/useWooCategories";

const Shop = () => {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();

  // Parse /shop/:a/:b/:c -> ["a","b","c"]
  const activePath = useMemo(() => {
    const segs = pathname.replace(/^\/shop\/?/, "").split("/").filter(Boolean);
    return segs;
  }, [pathname]);

  // Legacy slug redirects — rewrite any old slug segments and bounce.
  // Compute first; render the redirect at the bottom so hook order stays stable.
  const rewritten = useMemo(() => rewriteCategoryPath(activePath), [activePath]);

  // Live Woo taxonomy → breadcrumbs + page title. Falls back to the static
  // CATALOG while the live tree is loading so the initial paint isn't blank.
  const { catalog: liveCatalog } = useHydratedCatalog();
  const chain = useMemo(
    () => findChainIn(liveCatalog, activePath),
    [liveCatalog, activePath],
  );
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

  // Pagination — numbered pages, fixed 16 per page (4×4 desktop grid).
  // Bouquets is a small, hand-curated collection that needs a custom display
  // order (Table → Floor → #1, #2, …). Fetch them all in one page so the
  // client-side reorder isn't fighting Postgres pagination.
  const isBouquetsLeaf = activePath[activePath.length - 1] === "bouquets";
  const PER_PAGE = isBouquetsLeaf ? 60 : 16;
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

  // Sale hub: no Woo category aliases, just all discounted products.
  const isSaleHub = topSlug === "sale";

  // Single-segment hub whose slug isn't in the editorial map (e.g. live Woo
  // hubs like `seasonal`, `birthdays`, `shop-by-color`). Treat it as a real
  // Woo category and include all descendants so /shop/<hub> is scoped to
  // that hub instead of falling through to the unfiltered global catalog.
  const isLiveTopHub =
    !isLeafQuery && !!topSlug && !isSaleHub && !editorialSlug;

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
  const queryCategory = isSaleHub
    ? undefined
    : isLeafQuery
      ? leafSlug
      : isLiveTopHub
        ? topSlug
        : undefined;
  const queryCategories =
    isSaleHub
      ? undefined
      : editorialSlug
        ? EDITORIAL_TO_WOO[editorialSlug]
        : undefined;
  const { rows, total, loading } = useDbProducts({
    category: queryCategory,
    categories: queryCategories,
    includeChildren: isLeafQuery || !!editorialSlug || isLiveTopHub,
    onSale: isSaleHub ? true : debouncedFilters.onSaleOnly,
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
    includeChildren: isLeafQuery || isLiveTopHub,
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
  const pageMeta = useMemo(() => shopPageMetaFor(activePath), [activePath]);
  const title = pageMeta.title ?? (activeLeaf ? activeLeaf.name : "Shop all products");
  const intro =
    activeLeaf?.hint ??
    pageMeta.description ??
    "Hand-picked party essentials, shipped fast. Filter by color, price, and offers to find exactly what you need for the moment.";
  const searchPlaceholder =
    pageMeta.searchPlaceholder ??
    (activeLeaf ? `Search in ${activeLeaf.name}…` : "Search products or SKU…");

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...chain.map((node, i) => {
      const isLast = i === chain.length - 1;
      const href = categoryHref(...activePath.slice(0, i + 1));
      return isLast ? { label: node.name } : { label: node.name, href };
    }),
  ];

  if (rewritten) {
    const search = window.location.search || "";
    return <Navigate to={`/shop/${rewritten.join("/")}${search}`} replace />;
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <MobileAnnouncementBar />
      <Header />
      <main>
        {/* Compact category header — universal across every /shop/* page */}
        <section className="w-full border-b border-header-border/60 bg-card">
          <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-4 md:px-6 pt-4 md:pt-7 pb-4 md:pb-5">
            {/* Mobile dept chips — fast department switching at the top */}
            <MobileDepartmentChips />
            <Breadcrumbs items={breadcrumbItems} />
            <div className="mt-3 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <h1 className="font-display text-[22px] sm:text-[30px] md:text-[34px] font-semibold leading-[1.1] tracking-tight text-foreground">
                  {title}
                </h1>
                {intro && (
                  <p className="mt-1.5 line-clamp-2 max-w-2xl text-[13px] sm:text-[14px] leading-relaxed text-foreground/60">
                    {intro}
                  </p>
                )}
              </div>
              <p className="shrink-0 text-[12.5px] sm:text-[13px] text-foreground/55 tabular-nums">
                {loading ? (
                  <span className="inline-block h-4 w-24 animate-pulse rounded bg-sage-soft/60 align-middle" />
                ) : (
                  <>{total.toLocaleString()} {total === 1 ? "product" : "products"}</>
                )}
              </p>
            </div>
            {isRoot && (
              <div className="mt-6">
                <CategoryCardsRail activeSlug={activePath[0]} />
              </div>
            )}
            {!isRoot && (
              <div className="mt-5">
                <QuickLinksRail activePath={activePath} />
              </div>
            )}
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-6 md:pt-8 pb-14 md:pb-20">
            <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
              {/* Desktop sidebar */}
              <aside className="hidden lg:block">
                <ShopSidebar
                  activePath={activePath}
                  filters={filters}
                  setFilters={setFilters}
                  reset={reset}
                  facets={filteredFacetConfig}
                  facetsLoading={facetsLoading}
                />
              </aside>

              {/* Main column */}
              <div className="min-w-0">
                {/* Toolbar: filter · count · search · sort */}
                <div className="sticky top-14 md:top-16 z-20 mb-4 md:mb-5 overflow-hidden rounded-xl border border-header-border/70 bg-card/95 backdrop-blur-md shadow-[0_1px_2px_rgba(20,20,30,0.04),0_10px_30px_-20px_rgba(20,20,30,0.18)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <FilterDrawer
                        value={filters}
                        onChange={setFilters}
                        onReset={reset}
                        resultCount={total}
                        activePath={activePath}
                        facets={filteredFacetConfig}
                        loading={facetsLoading}
                      />
                      <p className="hidden sm:block text-[13px] text-foreground/65">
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
                      {/* Mobile: condensed count */}
                      <p className="sm:hidden text-[12.5px] font-semibold text-foreground/75 tabular-nums">
                        {loading ? (
                          <span className="inline-block h-3.5 w-16 animate-pulse rounded bg-sage-soft/60 align-middle" />
                        ) : (
                          <>{total.toLocaleString()} {total === 1 ? "item" : "items"}</>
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
                          placeholder={searchPlaceholder}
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
                  <div className="empty:hidden border-t border-header-border/60 bg-sage-soft/20 px-4 py-3 sm:px-5">
                    <ActiveFilterChips value={filters} onChange={setFilters} facets={filteredFacetConfig} />
                  </div>
                </div>

                {loading ? (
                  <ProductGrid products={[]} isLoading columns={4} />
                ) : products.length === 0 ? (
                  <EmptyState
                    title="No products match your filters"
                    description="Try clearing a filter or browse all products."
                    ctaLabel="Reset filters"
                    ctaHref="/shop"
                  />
                ) : (
                  <>
                    <ProductGrid products={orderedProducts} columns={4} />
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
