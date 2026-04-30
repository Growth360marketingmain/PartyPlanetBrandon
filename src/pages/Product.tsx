import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShoppingBag, Zap } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import Stars from "@/components/shop/Stars";
import TrustBadges from "@/components/shop/TrustBadges";
import Gallery from "@/components/shop/pdp/Gallery";
import VariantSelector, { type SelectedVariants } from "@/components/shop/pdp/VariantSelector";
import QuantityStepper from "@/components/shop/pdp/QuantityStepper";
import InfoAccordion from "@/components/shop/pdp/InfoAccordion";
import ReviewsSection from "@/components/shop/pdp/ReviewsSection";
import ProductGrid from "@/components/shop/ProductGrid";
import { useProduct, useRelatedProducts, useCart, buildWooCheckoutUrl } from "@/lib/woo";
import NotFound from "./NotFound";

const Product = () => {
  const { slug } = useParams();
  const product = useProduct(slug);
  const related = useRelatedProducts(product, 4);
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
      <main className="pb-28 md:pb-12">
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: product.categoryLabel, href: `/shop?category=${product.category}` },
              { label: product.name },
            ]}
          />

          <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:gap-10">
            {/* Gallery */}
            <div>
              <Gallery images={product.images} alt={product.name} />
            </div>

            {/* Info column */}
            <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-foreground/55">
                  {product.categoryLabel}
                </p>
                <h1 className="mt-1 text-[24px] sm:text-[28px] md:text-[32px] font-bold tracking-tight text-foreground">
                  {product.name}
                </h1>
                <div className="mt-2">
                  <Stars rating={product.rating} count={product.reviewCount} showNumber />
                </div>
              </div>

              <div className="flex items-baseline gap-3">
                {product.salePrice ? (
                  <>
                    <span className="text-[26px] font-bold text-badge-red">
                      ${product.salePrice.toFixed(2)}
                    </span>
                    <span className="text-[16px] text-foreground/50 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="rounded-full bg-badge-red/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-badge-red">
                      Save ${(product.price - product.salePrice).toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-[26px] font-bold text-sage">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="text-[14px] leading-relaxed text-foreground/75">
                {product.shortDescription}
              </p>

              {product.variants && product.variants.length > 0 && (
                <VariantSelector groups={product.variants} value={variants} onChange={setVariants} />
              )}

              <div className="flex items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to cart
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground text-[14px] font-semibold text-background transition-colors hover:bg-foreground/90"
              >
                <Zap className="h-4 w-4" />
                Buy it now
              </button>

              <TrustBadges />
              <InfoAccordion description={product.description} />
            </div>
          </div>

          {/* Reviews */}
          <div className="mt-12 md:mt-16">
            <ReviewsSection product={product} />
          </div>

          {/* Related */}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="mt-12 md:mt-16">
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2
                  id="related-heading"
                  className="text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground"
                >
                  You may also like
                </h2>
                <Link
                  to={`/shop?category=${product.category}`}
                  className="shrink-0 text-[13px] sm:text-[14px] font-medium text-foreground underline underline-offset-4 decoration-foreground/40 transition-colors hover:decoration-foreground"
                >
                  Shop {product.categoryLabel}
                </Link>
              </div>
              <ProductGrid products={related} />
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