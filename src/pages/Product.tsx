import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ShoppingBag, Zap, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import Stars from "@/components/shop/Stars";
import Gallery from "@/components/shop/pdp/Gallery";
import VariantSelector, { type SelectedVariants } from "@/components/shop/pdp/VariantSelector";
import QuantityStepper from "@/components/shop/pdp/QuantityStepper";
import MetaRow from "@/components/shop/pdp/MetaRow";
import Highlights from "@/components/shop/pdp/Highlights";
import UrgencyStrip from "@/components/shop/pdp/UrgencyStrip";
import PaymentBadges from "@/components/shop/pdp/PaymentBadges";
import SidebarTrustList from "@/components/shop/pdp/SidebarTrustList";
import SidebarPromoCard from "@/components/shop/pdp/SidebarPromoCard";
import RecentProductsWidget from "@/components/shop/pdp/RecentProductsWidget";
import ProductTabs from "@/components/shop/pdp/ProductTabs";
import RecentlyViewedCard from "@/components/shop/pdp/RecentlyViewedCard";
import { getHighlights } from "@/components/shop/pdp/derived";
import {
  useProduct,
  useRelatedProducts,
  useProducts,
  useCart,
  buildWooCheckoutUrl,
} from "@/lib/woo";
import NotFound from "./NotFound";

const Product = () => {
  const { slug } = useParams();
  const product = useProduct(slug);
  const related = useRelatedProducts(product, 5);
  const { products: allProducts } = useProducts({ perPage: 24 });
  const { addItem } = useCart();

  const [variants, setVariants] = useState<SelectedVariants>({});
  const [qty, setQty] = useState(1);

  const variantSummary = useMemo(() => {
    if (!product?.variants) return undefined;
    const parts = product.variants
      .map((g) => {
        const id = variants[g.name];
        const opt = g.options.find((o) => o.id === id);
        return opt ? `${g.name}: ${opt.label}` : null;
      })
      .filter(Boolean);
    return parts.length > 0 ? parts.join(" / ") : undefined;
  }, [product, variants]);

  if (!product) return <NotFound />;

  const effectivePrice = product.salePrice ?? product.price;
  const sidebarRecent = allProducts.filter((p) => p.id !== product.id).slice(0, 3);
  const recentlyViewed =
    related.length >= 5
      ? related
      : [...related, ...allProducts.filter((p) => p.id !== product.id && !related.find((r) => r.id === p.id))].slice(0, 5);
  const highlights = getHighlights(product);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: effectivePrice,
      variantSummary,
      quantity: qty,
    });
  };

  const handleBuyNow = () => {
    handleAdd();
    const url = buildWooCheckoutUrl([
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0],
        price: effectivePrice,
        quantity: qty,
        variantSummary,
      },
    ]);
    window.location.href = url;
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main className="pb-28 md:pb-16">
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-8">
          <div className="text-[12.5px]">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: product.categoryLabel, href: `/shop?category=${product.category}` },
              { label: product.name },
            ]}
          />
          </div>

          {/* Main 3-column product area */}
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-8">
            {/* LEFT: Gallery */}
            <div className="lg:col-span-5">
              <Gallery images={product.images} alt={product.name} />
            </div>

            {/* CENTER: Info */}
            <div className="flex flex-col gap-3.5 lg:col-span-4">
              <h1 className="text-[22px] sm:text-[24px] md:text-[26px] font-bold leading-[1.18] tracking-[-0.01em] text-foreground">
                {product.name}
              </h1>
              <div className="flex items-center gap-2 text-[12.5px]">
                <Stars rating={product.rating} size={13} />
                <a
                  href="#reviews"
                  className="text-foreground/65 underline-offset-2 hover:underline"
                >
                  ({product.reviewCount} customer review{product.reviewCount === 1 ? "" : "s"})
                </a>
              </div>

              <MetaRow product={product} />

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {product.salePrice ? (
                  <>
                    <span className="font-display text-[28px] font-semibold leading-none text-badge-red">
                      ${product.salePrice.toFixed(2)}
                    </span>
                    <span className="text-[15px] text-foreground/45 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-sage">
                      Save{" "}
                      {Math.round(((product.price - product.salePrice) / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="font-display text-[28px] font-semibold leading-none text-foreground">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>

              <Highlights items={highlights} />

              <UrgencyStrip product={product} />

              <PaymentBadges />

              {product.variants && product.variants.length > 0 && (
                <VariantSelector groups={product.variants} value={variants} onChange={setVariants} />
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <QuantityStepper value={qty} onChange={setQty} />
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-sage text-[13.5px] font-semibold uppercase tracking-[0.04em] text-sage-foreground shadow-[0_4px_14px_-6px_hsl(var(--sage)/0.55)] transition-all hover:bg-sage/90 hover:shadow-[0_8px_18px_-6px_hsl(var(--sage)/0.55)]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to cart
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-[13.5px] font-semibold uppercase tracking-[0.04em] text-background transition-colors hover:bg-foreground/90"
              >
                <Zap className="h-4 w-4" />
                Buy it now
              </button>
            </div>

            {/* RIGHT: Sidebar */}
            <aside className="space-y-7 lg:col-span-3 lg:pl-2">
              <SidebarTrustList />
              <SidebarPromoCard />
              <div className="border-t border-header-border pt-6">
                <RecentProductsWidget products={sidebarRecent} />
              </div>
            </aside>
          </div>

          {/* Tabs: Description / Reviews */}
          <section
            id="reviews"
            className="mt-14 md:mt-16 rounded-[12px] border border-header-border bg-white p-6 sm:p-8"
          >
            <ProductTabs product={product} />
          </section>

          {/* Recently viewed / Related */}
          {recentlyViewed.length > 0 && (
            <section
              aria-labelledby="recently-viewed"
              className="mt-14 md:mt-16"
            >
              <div className="mb-6 flex items-end justify-between gap-4">
                <h2
                  id="recently-viewed"
                  className="font-display text-[22px] sm:text-[26px] md:text-[28px] font-semibold tracking-[-0.01em] text-foreground"
                >
                  Recently viewed items
                </h2>
                <a
                  href="/shop"
                  className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-sage hover:underline"
                >
                  See All Products <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
                {recentlyViewed.map((p) => (
                  <RecentlyViewedCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Mobile sticky add-to-cart */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-header-border bg-background/95 px-3 py-3 backdrop-blur md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wide text-foreground/55">Total</span>
            <span className="text-[16px] font-bold text-foreground">
              ${(effectivePrice * qty).toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="ml-auto flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-sage text-[14px] font-semibold text-sage-foreground hover:bg-sage/90"
          >
            <ShoppingBag className="h-4 w-4" />
            Add to cart
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Product;