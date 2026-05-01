import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ShoppingBag, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import Stars from "@/components/shop/Stars";
import Gallery from "@/components/shop/pdp/Gallery";
import VariantSelector, { type SelectedVariants } from "@/components/shop/pdp/VariantSelector";
import QuantityStepper from "@/components/shop/pdp/QuantityStepper";
import MetaRow from "@/components/shop/pdp/MetaRow";
import Highlights from "@/components/shop/pdp/Highlights";
import PaymentBadges from "@/components/shop/pdp/PaymentBadges";
import SidebarTrustList from "@/components/shop/pdp/SidebarTrustList";
import SidebarPromoCard from "@/components/shop/pdp/SidebarPromoCard";
import RecentProductsWidget from "@/components/shop/pdp/RecentProductsWidget";
import ProductTabs from "@/components/shop/pdp/ProductTabs";
import RecentlyViewedCard from "@/components/shop/pdp/RecentlyViewedCard";
import { getHighlights, getStockNumbers } from "@/components/shop/pdp/derived";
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
  const { available } = getStockNumbers(product);
  const sidebarRecent = allProducts.filter((p) => p.id !== product.id).slice(0, 3);
  const recentlyViewed = (
    related.length >= 4
      ? related
      : [...related, ...allProducts.filter((p) => p.id !== product.id && !related.find((r) => r.id === p.id))]
  ).slice(0, 4);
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
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* LEFT: Gallery — dominant */}
            <div className="lg:col-span-6">
              <Gallery images={product.images} alt={product.name} />
            </div>

            {/* CENTER: Info */}
            <div className="flex flex-col gap-5 lg:col-span-4">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
                  {product.categoryLabel}
                </p>
                <h1 className="mt-2 font-display text-[28px] sm:text-[32px] md:text-[34px] font-medium leading-[1.15] tracking-[-0.015em] text-foreground">
                  {product.name}
                </h1>
              </div>

              <div className="flex items-center gap-2.5 text-[12.5px] text-foreground/65">
                <Stars rating={product.rating} size={13} />
                <span aria-hidden className="text-foreground/30">·</span>
                <a href="#reviews" className="underline-offset-2 hover:underline">
                  {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
                </a>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-display text-[26px] font-medium leading-none tracking-[-0.005em] text-foreground">
                  ${effectivePrice.toFixed(2)}
                </span>
                {product.salePrice && (
                  <span className="text-[15px] text-foreground/40 line-through">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="text-[13px] leading-relaxed text-foreground/65">
                {product.shortDescription}
              </p>

              <div className="h-px w-full bg-border-subtle" />

              <Highlights items={highlights} />

              {product.variants && product.variants.length > 0 && (
                <>
                  <div className="h-px w-full bg-border-subtle" />
                  <VariantSelector
                    groups={product.variants}
                    value={variants}
                    onChange={setVariants}
                  />
                </>
              )}

              <div className="h-px w-full bg-border-subtle" />

              <div className="flex items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[4px] bg-foreground text-[13px] font-medium uppercase tracking-[0.12em] text-background transition-colors hover:bg-foreground/90"
                >
                  <ShoppingBag className="h-[15px] w-[15px]" strokeWidth={1.75} />
                  Add to cart — ${(effectivePrice * qty).toFixed(2)}
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                className="h-12 w-full rounded-[4px] border border-foreground/85 text-[13px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                Buy it now
              </button>

              <p className="text-[12.5px] text-foreground/65">
                <span className="inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-sage" />
                <span className="ml-2">In stock — {available} available · Ships within 24 hours</span>
              </p>

              <MetaRow product={product} />

              <PaymentBadges />
            </div>

            {/* RIGHT: Sidebar */}
            <aside className="space-y-10 lg:col-span-2">
              <SidebarTrustList />
              <SidebarPromoCard />
              <RecentProductsWidget products={sidebarRecent} />
            </aside>
          </div>

          {/* Tabs: Description / Reviews */}
          <section id="reviews" className="mt-20 md:mt-24">
            <ProductTabs product={product} />
          </section>

          {/* Recently viewed / Related */}
          {recentlyViewed.length > 0 && (
            <section
              aria-labelledby="recently-viewed"
              className="mt-20 md:mt-24"
            >
              <div className="mb-8 flex items-end justify-between gap-4 border-b border-border-subtle pb-5">
                <h2
                  id="recently-viewed"
                  className="font-display text-[24px] sm:text-[28px] md:text-[30px] font-medium tracking-[-0.01em] text-foreground"
                >
                  You may also like
                </h2>
                <a
                  href="/shop"
                  className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-foreground/70 transition-colors hover:text-sage"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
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