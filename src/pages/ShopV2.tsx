import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileAnnouncementBar from "@/components/mobile/MobileAnnouncementBar";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import NumberedPagination from "@/components/shop/NumberedPagination";
import EmptyState from "@/components/shop/EmptyState";
import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import { type SortValue } from "@/components/shop/filters/SortDropdown";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { useCategoryFacets } from "@/lib/woo/useCategoryFacets";
import TopCategoryGrid from "@/components/shop/v2/TopCategoryGrid";
import ProductToolbarV2, {
  type PerPage,
  type ViewMode,
  PER_PAGE_OPTIONS,
} from "@/components/shop/v2/ProductToolbarV2";
import ProductCardV2 from "@/components/shop/v2/ProductCardV2";
import TrustStrip from "@/components/shop/v2/TrustStrip";

const VIEW_STORAGE_KEY = "pp-shop-v2-view";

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

const ShopV2 = () => {
  const [params, setParams] = useSearchParams();

  const [sort, setSort] = useState<SortValue>(
    (params.get("sort") as SortValue) || "featured",
  );
  const [perPage, setPerPage] = useState<PerPage>(() => {
    const n = Number(params.get("per_page") || 16);
    return (PER_PAGE_OPTIONS as readonly number[]).includes(n) ? (n as PerPage) : 16;
  });
  const [page, setPage] = useState(() =>
    Math.max(1, parseInt(params.get("page") || "1", 10)),
  );
  const [view, setView] = useState<ViewMode>(() => {
    const fromUrl = params.get("view");
    if (fromUrl === "list" || fromUrl === "grid") return fromUrl;
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
      if (stored === "list" || stored === "grid") return stored;
    }
    return "grid";
  });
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

  // Reset to page 1 when filters/sort/perPage change.
  useEffect(() => {
    setPage(1);
  }, [filters, sort, perPage]);

  // Persist view choice.
  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, view);
    } catch {}
  }, [view]);

  // Sync state -> URL.
  useEffect(() => {
    const next = new URLSearchParams();
    if (sort !== "featured") next.set("sort", sort);
    if (perPage !== 16) next.set("per_page", String(perPage));
    if (view !== "grid") next.set("view", view);
    if (page > 1) next.set("page", String(page));
    if (filters.onSaleOnly) next.set("sale", "1");
    if (filters.minPrice != null) next.set("min", String(filters.minPrice));
    if (filters.maxPrice != null) next.set("max", String(filters.maxPrice));
    for (const [k, vals] of Object.entries(filters.facets)) {
      if (vals.length) next.set(`f_${k}`, vals.join(","));
    }
    setParams(next, { replace: true });
  }, [sort, perPage, view, page, filters, setParams]);

  const { rows, total, loading } = useDbProducts({
    sort: sortMap[sort] ?? "featured",
    page,
    perPage,
    onSale: filters.onSaleOnly,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    facets: filters.facets,
  });

  const products = useMemo(() => rows.map((r) => dbRowToProduct(r)), [rows]);

  const { facets: facetConfig, loading: facetsLoading } = useCategoryFacets({
    selected: filters.facets,
    onSale: filters.onSaleOnly,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });

  const reset = () => {
    setFilters({ facets: {} });
    setSort("featured");
    setPage(1);
  };

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Shop" },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <MobileAnnouncementBar />
      <Header />
      <main>
        {/* Header: title + breadcrumb + top category grid */}
        <section className="w-full border-b border-foreground/10 bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-4 pt-4 pb-6 md:px-6 md:pt-8 md:pb-8">
            <Breadcrumbs items={breadcrumbs} />
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-[28px] font-semibold leading-[1.05] tracking-tight text-foreground sm:text-[36px] md:text-[44px]">
                  Shop
                </h1>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-snug text-foreground/55 sm:text-[14px]">
                  Every party essential — balloons, costumes, decor, and more. Browse the full catalog or filter by what you're planning.
                </p>
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/50 tabular-nums">
                {loading ? (
                  <span className="inline-block h-2.5 w-20 animate-pulse rounded bg-foreground/10 align-middle" />
                ) : (
                  <>{total.toLocaleString()} products</>
                )}
              </p>
            </div>
            <div className="mt-6 md:mt-8">
              <TopCategoryGrid />
            </div>
          </div>
        </section>

        {/* Body: filters + product list */}
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 pb-14 pt-6 sm:px-4 md:px-6 md:pb-20 md:pt-8">
            <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-header-border/70 bg-card p-4 shadow-soft">
                  <DynamicFilterSidebar
                    value={filters}
                    onChange={setFilters}
                    onReset={reset}
                    facets={facetConfig}
                    loading={facetsLoading}
                  />
                </div>
              </aside>

              <div className="min-w-0">
                <ProductToolbarV2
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
                      facets={facetConfig}
                      loading={facetsLoading}
                    />
                  }
                />

                {loading && products.length === 0 ? (
                  <div
                    className={
                      view === "grid"
                        ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4"
                        : "flex flex-col gap-4"
                    }
                  >
                    {Array.from({ length: perPage }).map((_, i) => (
                      <div
                        key={i}
                        className={
                          view === "grid"
                            ? "aspect-[3/4] animate-pulse rounded-2xl bg-foreground/5"
                            : "h-40 animate-pulse rounded-2xl bg-foreground/5"
                        }
                      />
                    ))}
                  </div>
                ) : products.length === 0 ? (
                  <EmptyState
                    title="No products match your filters"
                    description="Try clearing a filter or two to see more results."
                    ctaLabel="Clear filters"
                    ctaHref="/shop-v2"
                  />
                ) : view === "grid" ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                    {products.map((p, i) => (
                      <ProductCardV2 key={p.id} product={p} priority={i < 4} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {products.map((p, i) => (
                      <ProductCardV2
                        key={p.id}
                        product={p}
                        variant="list"
                        priority={i < 2}
                      />
                    ))}
                  </div>
                )}

                <NumberedPagination
                  page={page}
                  pageSize={perPage}
                  total={total}
                  onChange={setPage}
                />
              </div>
            </div>
          </div>
        </section>

        <TrustStrip />
      </main>
      <Footer />
    </div>
  );
};

export default ShopV2;