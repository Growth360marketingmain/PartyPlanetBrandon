import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import ProductGrid from "@/components/shop/ProductGrid";
import EmptyState from "@/components/shop/EmptyState";
import CategoryCardsRail from "@/components/shop/CategoryCardsRail";
import FilterSidebar, { type FiltersState } from "@/components/shop/filters/FilterSidebar";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import SortDropdown, { type SortValue } from "@/components/shop/filters/SortDropdown";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import { useCategories, useProducts } from "@/lib/woo";

const Shop = () => {
  const [params, setParams] = useSearchParams();
  const categories = useCategories();

  const [filters, setFilters] = useState<FiltersState>(() => ({
    category: params.get("category") ?? undefined,
    onSaleOnly: params.get("sale") === "1",
    minPrice: params.get("min") ? Number(params.get("min")) : undefined,
    maxPrice: params.get("max") ? Number(params.get("max")) : undefined,
  }));
  const [sort, setSort] = useState<SortValue>((params.get("sort") as SortValue) || "featured");

  // Sync URL <-> state for shareable links.
  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.category) next.set("category", filters.category);
    if (filters.onSaleOnly) next.set("sale", "1");
    if (filters.minPrice != null) next.set("min", String(filters.minPrice));
    if (filters.maxPrice != null) next.set("max", String(filters.maxPrice));
    if (sort !== "featured") next.set("sort", sort);
    setParams(next, { replace: true });
  }, [filters, sort, setParams]);

  const { products, total } = useProducts({ ...filters, sort, perPage: 24 });
  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === filters.category),
    [categories, filters.category],
  );

  const reset = () => {
    setFilters({});
    setSort("featured");
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        {/* Page hero / breadcrumbs */}
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-3 sm:pb-4">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Shop", href: "/shop" },
                ...(activeCategory ? [{ label: activeCategory.label }] : []),
              ]}
            />
            <h1 className="mt-3 text-[26px] sm:text-[30px] md:text-[36px] font-bold tracking-tight text-foreground">
              {activeCategory ? `${activeCategory.emoji} ${activeCategory.label}` : "Shop all products"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-[14px] text-foreground/65">
              Hand-picked party essentials shipped fast. Filter by category, price, and offers to find exactly what you need.
            </p>
            <div className="mt-5">
              <CategoryCardsRail activeSlug={filters.category} />
            </div>
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pb-10 md:pb-14">
            <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-8">
              {/* Desktop sidebar */}
              <aside className="hidden lg:block">
                <div className="sticky top-28">
                  <FilterSidebar value={filters} onChange={setFilters} onReset={reset} />
                </div>
              </aside>

              {/* Main column */}
              <div className="min-w-0">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FilterDrawer
                      value={filters}
                      onChange={setFilters}
                      onReset={reset}
                      resultCount={total}
                    />
                    <p className="text-[13px] text-foreground/65">
                      <strong className="text-foreground">{total}</strong>{" "}
                      {total === 1 ? "product" : "products"}
                    </p>
                  </div>
                  <SortDropdown value={sort} onChange={setSort} />
                </div>

                <div className="mb-4">
                  <ActiveFilterChips value={filters} onChange={setFilters} />
                </div>

                {products.length === 0 ? (
                  <EmptyState
                    title="No products match your filters"
                    description="Try clearing a filter or browse all products."
                    ctaLabel="Reset filters"
                    ctaHref="/shop"
                  />
                ) : (
                  <ProductGrid products={products} />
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