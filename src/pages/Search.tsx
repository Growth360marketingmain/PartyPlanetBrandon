import { useEffect, useState, useMemo, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { FileText, TrendingUp, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SuggestedCategories from "@/components/search/SuggestedCategories";
import ProductGrid from "@/components/shop/ProductGrid";
import EmptyState from "@/components/shop/EmptyState";
import NumberedPagination from "@/components/shop/NumberedPagination";
import ShopSidebar from "@/components/shop/ShopSidebar";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import QuickFilterBar from "@/components/shop/filters/QuickFilterBar";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import type { DynamicFiltersState } from "@/components/shop/filters/DynamicFilterSidebar";
import ShopToolbar, { type PerPage, type ViewMode } from "@/components/shop/ShopToolbar";
import { type SortValue } from "@/components/shop/filters/SortDropdown";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { useCategoryFacets } from "@/lib/woo/useCategoryFacets";
import { prepareFacets } from "@/lib/shop/facet-display";
import { collectRawMaps, expandWithMaps } from "@/lib/shop/facet-normalize";
import { useProducts } from "@/lib/woo";
import { suggestCorrection } from "@/lib/search/search-utils";
import { suggestPages } from "@/lib/search/pages";
import { usePopularSearches, logSearch } from "@/lib/search/popular";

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

const Search = () => {
  const [params, setParams] = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQ);

  const [sort, setSort] = useState<SortValue>(() => {
    const s = params.get("sort") as SortValue | null;
    return s && s in sortMap ? s : "featured";
  });
  const [perPage, setPerPage] = useState<PerPage>(() => {
    const n = Number(params.get("per_page"));
    return n === 32 || n === 64 ? n : 16;
  });
  const [view, setView] = useState<ViewMode>("grid");
  const [page, setPage] = useState(() => Math.max(1, parseInt(params.get("page") || "1", 10)));
  const [filters, setFilters] = useState<DynamicFiltersState>(() => {
    const facets: Record<string, string[]> = {};
    for (const [k, v] of params.entries()) {
      if (k.startsWith("f_") && v) facets[k.slice(2)] = v.split(",").filter(Boolean);
    }
    return {
      onSaleOnly: params.get("sale") === "1",
      inStockOnly: params.get("stock") === "1",
      minPrice: params.get("min") ? Number(params.get("min")) : undefined,
      maxPrice: params.get("max") ? Number(params.get("max")) : undefined,
      facets,
    };
  });

  // Follow the URL when the shopper searches again from the header.
  useEffect(() => {
    setQuery((prev) => (prev === urlQ ? prev : urlQ));
  }, [urlQ]);

  const trimmed = query.trim();

  // A brand-new search term clears the old narrowing so results aren't empty
  // for reasons the shopper can't see.
  const lastTerm = useRef(trimmed);
  useEffect(() => {
    if (lastTerm.current === trimmed) return;
    lastTerm.current = trimmed;
    setFilters({ facets: {} });
    setPage(1);
  }, [trimmed]);

  // Any filter/sort change goes back to page one.
  const firstReset = useRef(true);
  useEffect(() => {
    if (firstReset.current) { firstReset.current = false; return; }
    setPage(1);
  }, [filters, sort, perPage]);

  // State -> URL (debounced so typing doesn't spam history).
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams();
      if (trimmed) next.set("q", trimmed);
      if (sort !== "featured") next.set("sort", sort);
      if (perPage !== 16) next.set("per_page", String(perPage));
      if (page > 1) next.set("page", String(page));
      if (filters.onSaleOnly) next.set("sale", "1");
      if (filters.inStockOnly) next.set("stock", "1");
      if (filters.minPrice != null) next.set("min", String(filters.minPrice));
      if (filters.maxPrice != null) next.set("max", String(filters.maxPrice));
      for (const [k, vals] of Object.entries(filters.facets)) {
        if (vals.length) next.set(`f_${k}`, vals.join(","));
      }
      const nextStr = next.toString();
      const currentStr =
        typeof window !== "undefined" ? window.location.search.replace(/^\?/, "") : "";
      if (nextStr === currentStr) return;
      setParams(next, { replace: true });
    }, 200);
    return () => clearTimeout(t);
  }, [trimmed, sort, perPage, page, filters, setParams]);

  // Merged filter options ("Costumes" = Costume + Costumes) expand back to the
  // underlying catalog values before we query.
  const [rawMaps, setRawMaps] = useState<Record<string, Record<string, string[]>>>({});
  const queryFacets = useMemo(
    () => expandWithMaps(rawMaps, filters.facets),
    [rawMaps, filters.facets],
  );

  const { rows, total, loading } = useDbProducts({
    search: trimmed,
    sort: sortMap[sort] ?? "featured",
    page,
    perPage,
    onSale: filters.onSaleOnly,
    inStockOnly: filters.inStockOnly,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    facets: queryFacets,
  });
  const products = useMemo(() => rows.map((r) => dbRowToProduct(r)), [rows]);

  const { facets: facetConfig, loading: facetsLoading } = useCategoryFacets({
    search: trimmed || undefined,
    selected: queryFacets,
    onSale: filters.onSaleOnly,
    inStockOnly: filters.inStockOnly,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    withDepartment: true,
  });
  // Search spans the whole catalog, so there's no curated allowlist — show the
  // filters the matching products actually support.
  const preparedFacets = useMemo(() => prepareFacets(facetConfig), [facetConfig]);

  useEffect(() => {
    const next = collectRawMaps(preparedFacets);
    if (Object.keys(next).length === 0) return;
    setRawMaps((prev) => {
      const merged = { ...prev };
      for (const [k, m] of Object.entries(next)) merged[k] = { ...(prev[k] ?? {}), ...m };
      return merged;
    });
  }, [preparedFacets]);

  const reset = () => {
    setFilters({ facets: {} });
    setSort("featured");
    setPage(1);
  };

  const popular = useProducts({ sort: "rating", perPage: 8 }).products;

  const suggestion = useMemo(
    () => (trimmed ? suggestCorrection(trimmed) : undefined),
    [trimmed],
  );
  const pageHits = useMemo(() => (trimmed ? suggestPages(trimmed, 4) : []), [trimmed]);
  const popularTerms = usePopularSearches();

  useEffect(() => {
    if (!trimmed) return;
    const t = setTimeout(() => logSearch(trimmed, total), 900);
    return () => clearTimeout(t);
  }, [trimmed, total]);

  const hasFilters =
    !!filters.onSaleOnly ||
    !!filters.inStockOnly ||
    filters.minPrice != null ||
    filters.maxPrice != null ||
    Object.values(filters.facets).some((v) => v.length > 0);

  const pagesBlock = pageHits.length > 0 && (
    <div className="rounded-2xl border border-header-border bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
        <FileText className="h-3.5 w-3.5" />
        Help &amp; info
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {pageHits.map((pg) => (
          <Link
            key={pg.href}
            to={pg.href}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-sage-soft/40"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-soft/60">
              <FileText className="h-4 w-4 text-foreground/60" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold text-foreground">{pg.title}</span>
              <span className="block truncate text-[12px] text-foreground/55">{pg.description}</span>
            </span>
            <ArrowRight className="h-4 w-4 flex-none text-foreground/30" />
          </Link>
        ))}
      </div>
    </div>
  );

  const trendingBlock = popularTerms.length > 0 && (
    <div>
      <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
        <TrendingUp className="h-3.5 w-3.5" />
        Trending searches
      </div>
      <div className="flex flex-wrap gap-2">
        {popularTerms.map((term) => (
          <Link
            key={term}
            to={`/search?q=${encodeURIComponent(term)}`}
            className="inline-flex items-center rounded-full border border-header-border bg-card px-4 py-2 text-[13px] font-semibold text-foreground transition-colors hover:bg-sage-soft/60"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );

  const didYouMean = suggestion && suggestion.toLowerCase() !== trimmed.toLowerCase() && (
    <div className="rounded-2xl border border-sage/20 bg-sage-soft/40 px-5 py-4">
      <p className="text-[14px] text-foreground/80">
        Did you mean{" "}
        <Link
          to={`/search?q=${encodeURIComponent(suggestion)}`}
          className="font-bold text-sage underline underline-offset-2 transition-colors hover:text-party-green"
        >
          {suggestion}
        </Link>
        ?
      </p>
    </div>
  );

  return (
    <div className="min-h-dvh w-full bg-background">
      <Header />
      <main>
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 pt-6 sm:px-4 sm:pt-8 md:px-6 md:pt-10">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Product search</p>
            <h1 className="font-display text-[26px] font-semibold leading-tight tracking-normal text-foreground sm:text-[30px] md:text-[36px]">
              {trimmed ? `Results for “${trimmed}”` : "Search the shop"}
            </h1>
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 pb-14 pt-4 sm:px-4 md:px-6 md:pb-20 md:pt-5">
            {!trimmed ? (
              <div className="flex flex-col gap-10">
                {trendingBlock}
                <SuggestedCategories />
                <div>
                  <h2 className="mb-5 text-[20px] font-bold tracking-tight text-foreground sm:text-[22px] md:text-[26px]">
                    Popular right now
                  </h2>
                  <ProductGrid products={popular} />
                </div>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
                <ShopSidebar
                  filters={filters}
                  setFilters={setFilters}
                  reset={reset}
                  facets={preparedFacets}
                  facetsLoading={facetsLoading}
                />

                <div className="min-w-0">
                  <ShopToolbar
                    total={total}
                    page={page}
                    perPage={perPage}
                    setPerPage={setPerPage}
                    view={view}
                    setView={setView}
                    sort={sort}
                    setSort={setSort}
                    loading={loading}
                    filterSlot={
                      <FilterDrawer
                        value={filters}
                        onChange={setFilters}
                        onReset={reset}
                        resultCount={total}
                        activePath={[]}
                        facets={preparedFacets}
                        loading={facetsLoading}
                      />
                    }
                  />

                  <div className="lg:hidden">
                    <QuickFilterBar
                      value={filters}
                      onChange={setFilters}
                      facets={preparedFacets}
                      className="mb-3"
                    />
                    <div className="mb-4">
                      <ActiveFilterChips
                        value={filters}
                        onChange={setFilters}
                        facets={preparedFacets}
                      />
                    </div>
                  </div>

                  {didYouMean && <div className="mb-5">{didYouMean}</div>}
                  {pagesBlock && <div className="mb-5">{pagesBlock}</div>}

                  {loading && products.length === 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                      {Array.from({ length: perPage }).map((_, i) => (
                        <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-foreground/5" />
                      ))}
                    </div>
                  ) : products.length === 0 ? (
                    <div className="flex flex-col gap-8">
                      <EmptyState
                        emoji="🔍"
                        title={hasFilters ? "No results with these filters" : "No results found"}
                        description={
                          hasFilters
                            ? `Nothing matches “${trimmed}” with the filters you picked. Clear a filter to see more.`
                            : `We couldn't find any products matching "${trimmed}". Try a different search or browse a category below.`
                        }
                        ctaLabel={hasFilters ? undefined : "Browse all products"}
                        ctaHref={hasFilters ? undefined : "/shop"}
                      />
                      {hasFilters && (
                        <div>
                          <button
                            type="button"
                            onClick={reset}
                            className="inline-flex h-11 items-center rounded-full bg-sage px-5 text-[14px] font-bold text-sage-foreground transition-colors hover:bg-party-green"
                          >
                            Clear all filters
                          </button>
                        </div>
                      )}
                      {trendingBlock}
                      <SuggestedCategories heading="Try one of these" />
                      <div>
                        <h2 className="mb-5 text-[20px] font-bold tracking-tight text-foreground sm:text-[22px] md:text-[26px]">
                          You might like
                        </h2>
                        <ProductGrid products={popular} />
                      </div>
                    </div>
                  ) : (
                    <>
                      <ProductGrid products={products} />
                      <NumberedPagination
                        page={page}
                        pageSize={perPage}
                        total={total}
                        onChange={setPage}
                      />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Search;
