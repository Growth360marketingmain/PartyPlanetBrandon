import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ShoppingBag, ArrowRight, Sparkles, PartyPopper, Truck, Wrench, Palette, Package } from "lucide-react";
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
import ProductTabs from "@/components/shop/pdp/ProductTabs";
import RecentlyViewedCard from "@/components/shop/pdp/RecentlyViewedCard";
import { getStockNumbers, getProductProfile } from "@/components/shop/pdp/derived";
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
  const profile = getProductProfile(product);
  const FulfillIcon =
    profile.fulfillment.tone === "rental"
      ? Wrench
      : profile.fulfillment.tone === "custom"
        ? Palette
        : profile.fulfillment.tone === "delivery"
          ? Truck
          : Package;
  const fulfillTint =
    profile.fulfillment.tone === "rental"
      ? "bg-[hsl(var(--logo-purple)/0.1)] text-[hsl(var(--logo-purple))] ring-[hsl(var(--logo-purple)/0.25)]"
      : profile.fulfillment.tone === "custom"
        ? "bg-[hsl(var(--logo-pink)/0.1)] text-[hsl(var(--logo-pink))] ring-[hsl(var(--logo-pink)/0.25)]"
        : profile.fulfillment.tone === "delivery"
          ? "bg-[hsl(var(--logo-blue)/0.1)] text-[hsl(var(--logo-blue))] ring-[hsl(var(--logo-blue)/0.25)]"
          : "bg-sage-soft/45 text-foreground/80 ring-sage/20";
  const recentlyViewed = (
    related.length >= 4
      ? related
      : [...related, ...allProducts.filter((p) => p.id !== product.id && !related.find((r) => r.id === p.id))]
  ).slice(0, 4);
  const highlights = profile.highlights;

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
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
            {/* LEFT: Gallery — dominant */}
            <div className="lg:col-span-7">
              <Gallery images={product.images} alt={product.name} />
            </div>

            {/* CENTER: Info */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sage">
                  <PartyPopper className="h-3 w-3" strokeWidth={2} />
                  {profile.badge}
                </p>
                <h1 className="mt-2.5 font-display text-[32px] sm:text-[36px] md:text-[40px] font-medium leading-[1.05] tracking-[-0.02em] text-foreground">
                  {product.name}
                </h1>
              </div>

              <div className="flex items-center gap-2.5 text-[12.5px] text-foreground/65">
                <Stars rating={product.rating} size={13} />
                <span aria-hidden className="text-foreground/30">·</span>
                <a href="#reviews" className="underline-offset-2 hover:underline">
                  {product.reviewCount} happy partygoer{product.reviewCount === 1 ? "" : "s"}
                </a>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                <span className="font-display text-[36px] sm:text-[40px] font-medium leading-none tracking-[-0.02em] text-foreground">
                  ${effectivePrice.toFixed(2)}
                </span>
                {product.salePrice && (
                  <>
                    <span className="text-[16px] text-foreground/40 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-sage px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-sage-foreground shadow-[0_2px_6px_-2px_hsl(var(--sage)/0.55)]">
                      Save {Math.round(((product.price - product.salePrice) / product.price) * 100)}%
                    </span>
                  </>
                )}
              </div>

              <p className="text-[13.5px] leading-relaxed text-foreground/70">
                {product.shortDescription}
              </p>

              <div className={`inline-flex w-fit max-w-full flex-col gap-0.5 rounded-2xl px-3.5 py-2 ring-1 ${fulfillTint}`}>
                <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold">
                  <FulfillIcon className="h-3.5 w-3.5" strokeWidth={2.25} />
                  {profile.fulfillment.primary}
                </span>
                {profile.fulfillment.secondary && (
                  <span className="pl-[22px] text-[11.5px] font-medium opacity-75">
                    {profile.fulfillment.secondary}
                  </span>
                )}
                {profile.fulfillment.tone === "stock" && (
                  <span className="pl-[22px] text-[11.5px] font-medium opacity-75">
                    In stock — {available} ready
                  </span>
                )}
              </div>

              <div className="h-px w-full bg-border-subtle" />

              <Highlights items={highlights} />

              {profile.showVariants && product.variants && product.variants.length > 0 && (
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
                  className="group/cta relative flex h-13 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-foreground px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-background shadow-[0_4px_14px_-6px_hsl(220_15%_20%/0.45)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_hsl(220_15%_20%/0.55)]"
                >
                  <ShoppingBag className="h-[15px] w-[15px] transition-transform group-hover/cta:scale-110" strokeWidth={2} />
                  {profile.ctaPrimaryLabel} — ${(effectivePrice * qty).toFixed(2)}
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                className="group/buy flex h-13 w-full items-center justify-center gap-2 rounded-full bg-sage px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-sage-foreground shadow-[0_4px_14px_-6px_hsl(var(--sage)/0.55)] transition-all hover:-translate-y-0.5 hover:bg-sage/95 hover:shadow-[0_10px_28px_-10px_hsl(var(--sage)/0.65)]"
              >
                <Sparkles className="h-[15px] w-[15px] transition-transform group-hover/buy:rotate-12" strokeWidth={2} />
                {profile.ctaSecondaryLabel}
              </button>

              <MetaRow product={product} />

              <PaymentBadges />
            </div>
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
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sage">
                    <Sparkles className="h-3 w-3" strokeWidth={2.25} />
                    Keep the party going
                  </p>
                  <h2
                    id="recently-viewed"
                    className="mt-2 font-display text-[26px] sm:text-[30px] md:text-[34px] font-medium tracking-[-0.02em] text-foreground"
                  >
                    You may also <em className="not-italic font-display italic text-sage">love</em>
                  </h2>
                </div>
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
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-background/95 px-3 py-3 backdrop-blur md:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-foreground/55">
              Total
            </span>
            <span className="font-display text-[18px] font-medium text-foreground">
              ${(effectivePrice * qty).toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="ml-auto flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-sage text-[13px] font-semibold uppercase tracking-[0.12em] text-sage-foreground shadow-[0_4px_14px_-6px_hsl(var(--sage)/0.55)] hover:bg-sage/95"
          >
            <Sparkles className="h-4 w-4" />
            Add to cart
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Product;