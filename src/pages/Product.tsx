import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Check,
  Leaf,
} from "lucide-react";
import { toast } from "sonner";

import SiteLayout from "@/components/layout/SiteLayout";
import ProductGallery from "@/components/product/ProductGallery";
import VariantPicker from "@/components/product/VariantPicker";
import ReviewsPanel from "@/components/product/ReviewsPanel";
import StarRating from "@/components/product/StarRating";
import RelatedProducts from "@/components/product/RelatedProducts";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import FrequentlyBoughtTogether from "@/components/product/FrequentlyBoughtTogether";
import ProductFAQ from "@/components/product/ProductFAQ";
import ShippingEstimator from "@/components/product/ShippingEstimator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  formatPrice,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/productCatalog";
import { recordRecentlyViewed } from "@/lib/recentlyViewed";
import { findCategory, getCategoryPath, categoryHref } from "@/config/categories";

const NotFoundBlock = ({ slug }: { slug: string }) => (
  <SiteLayout>
    <div className="text-center py-16">
      <p className="text-[12px] uppercase tracking-widest text-sage font-semibold">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-foreground">Product not found</h1>
      <p className="mt-2 text-muted-foreground">
        We couldn't find a product at <code className="px-1 py-0.5 bg-muted rounded">{slug}</code>.
      </p>
      <Link
        to="/"
        className="inline-flex mt-6 h-10 items-center px-5 rounded-md bg-foreground text-background text-[13px] font-medium hover:opacity-90"
      >
        Back to home
      </Link>
    </div>
  </SiteLayout>
);

const ProductPage = () => {
  const { slug = "" } = useParams();
  const product = getProductBySlug(slug);

  // Hook order matters — call hooks before any conditional return.
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    product?.variants?.forEach((v) => {
      init[v.group] = v.values[0];
    });
    return init;
  });
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(false);
  const [stuck, setStuck] = useState(false); // desktop sticky bar visibility

  const related = useMemo(() => (product ? getRelatedProducts(product.slug, 4) : []), [product]);

  // Track view in localStorage so the rail can render later.
  useEffect(() => {
    if (product) recordRecentlyViewed(product.slug);
  }, [product]);

  // Show sticky desktop bar after the user scrolls past the buy box.
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jsonLd = useMemo(() => {
    if (!product) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      sku: product.sku,
      brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
      description: product.shortDescription,
      image: product.images.map((i) => i.src),
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating,
        reviewCount: product.reviewCount,
      },
      offers: {
        "@type": "Offer",
        price: product.price.toFixed(2),
        priceCurrency: product.currency,
        availability: product.inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
    };
  }, [product]);

  useDocumentMeta({
    title: product ? `${product.name} | Party Planet` : "Product not found | Party Planet",
    description: product?.shortDescription,
    image: product?.images[0]?.src,
    jsonLd,
  });

  if (!product) return <NotFoundBlock slug={slug} />;

  const deepestCategorySlug = [...product.categories].sort((a, b) => b.length - a.length)[0];
  const trail = deepestCategorySlug ? getCategoryPath(deepestCategorySlug) : [];
  const parentCategory = trail[trail.length - 1] ?? (deepestCategorySlug ? findCategory(deepestCategorySlug) : undefined);

  const onSale = !!(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPct = onSale && product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const galleryBadges: Array<{ label: string; tone?: "sale" | "best" | "new" | "neutral" }> = [];
  if (onSale) galleryBadges.push({ label: `−${discountPct}%`, tone: "sale" });
  if (product.lowStock) galleryBadges.push({ label: "Selling fast", tone: "neutral" });

  const handleAddToCart = () => {
    toast.success(`Added to cart: ${product.name}`, {
      description: Object.entries(selected)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" · ") || `Qty ${qty}`,
    });
  };

  return (
    <SiteLayout>
      {/* Full breadcrumb trail */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-[12px] text-foreground/55">
        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
        {trail.map((n) => (
          <span key={n.slug} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={categoryHref(n.slug)} className="hover:text-foreground transition-colors">{n.name}</Link>
          </span>
        ))}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
      </nav>

      {/* Mobile back link */}
      {parentCategory && (
        <Link
          to={categoryHref(parentCategory.slug)}
          className="lg:hidden inline-flex items-center gap-1 text-xs text-foreground/55 hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to {parentCategory.name}
        </Link>
      )}

      {/* Top: gallery + buy box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
        <div className="lg:col-span-7 lg:sticky lg:top-4 lg:self-start">
          <ProductGallery images={product.images} badges={galleryBadges} />
        </div>

        <div className="lg:col-span-5">
          {product.brand && (
            <Link
              to="/brands"
              className="text-[11px] uppercase tracking-[0.22em] text-sage font-bold hover:underline"
            >
              {product.brand}
            </Link>
          )}
          <h1 className="mt-2 text-3xl sm:text-[34px] font-bold text-foreground leading-[1.15] tracking-[-0.01em]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <StarRating value={product.rating} reviewCount={product.reviewCount} />
            <span className="text-[12px] text-foreground/55">SKU {product.sku}</span>
          </div>

          {/* Price */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-4xl font-bold text-foreground tabular-nums tracking-tight">
              {formatPrice(product.price)}
            </span>
            {onSale && product.compareAtPrice && (
              <>
                <span className="text-base text-foreground/45 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-badge-red text-white text-[11px] font-bold tracking-wide">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1.5 text-[12px] text-foreground/55">Tax included · Free shipping over $50</p>

          {/* Short description */}
          <p className="mt-5 text-[15px] text-foreground/75 leading-relaxed">{product.shortDescription}</p>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-7 pt-7 border-t border-header-border/60">
              <VariantPicker
                variants={product.variants}
                selected={selected}
                onChange={(g, v) => setSelected((s) => ({ ...s, [g]: v }))}
              />
            </div>
          )}

          {/* Stock + delivery */}
          <div className="mt-6 flex items-center gap-2 text-[13px]">
            {product.inStock ? (
              <>
                <span className="h-2 w-2 rounded-full bg-sage animate-pulse" />
                <span className="text-foreground font-semibold">In stock</span>
                {product.lowStock && (
                  <span className="text-badge-red font-medium">· Only a few left</span>
                )}
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-foreground/30" />
                <span className="text-foreground/55">Out of stock</span>
              </>
            )}
          </div>

          <ShippingEstimator />

          {/* Qty + actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="inline-flex h-12 items-center rounded-full border border-header-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="h-full w-11 flex items-center justify-center text-foreground/70 hover:text-foreground hover:bg-sage-soft/40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-[14px] font-semibold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="h-full w-11 flex items-center justify-center text-foreground/70 hover:text-foreground hover:bg-sage-soft/40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              onClick={handleAddToCart}
              className="h-12 flex-1 rounded-full text-[14px] font-semibold tracking-wide"
            >
              Add to cart · {formatPrice(product.price * qty)}
            </Button>

            <button
              type="button"
              onClick={() => {
                setWished((w) => !w);
                toast(wished ? "Removed from wishlist" : "Saved to wishlist");
              }}
              aria-label="Toggle wishlist"
              aria-pressed={wished}
              className={`h-12 w-12 rounded-full border border-header-border bg-card flex items-center justify-center hover:bg-sage-soft/30 transition-colors ${
                wished ? "text-badge-red" : "text-foreground"
              }`}
            >
              <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
            </button>
          </div>

          <button
            type="button"
            className="mt-3 w-full h-12 rounded-full bg-gradient-sage text-sage-foreground text-[14px] font-bold shadow-card-hover hover:opacity-95 transition-opacity"
          >
            Buy it now
          </button>

          {/* Payment trust row */}
          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-foreground/55">
            <ShieldCheck className="h-3.5 w-3.5 text-sage" />
            Secure checkout · Visa · Mastercard · Amex · PayPal · Apple Pay
          </div>

          {/* Trust strip */}
          <ul className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-header-border/60 bg-card p-4">
            {[
              { icon: Truck, label: "Free $50+", sub: "Standard ship" },
              { icon: RotateCcw, label: "30 days", sub: "Easy returns" },
              { icon: ShieldCheck, label: "Secure", sub: "Encrypted" },
              { icon: Leaf, label: "Eco", sub: "Recyclable" },
            ].map(({ icon: Icon, label, sub }) => (
              <li key={label} className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft/60 text-sage">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-foreground leading-tight">{label}</p>
                  <p className="text-[10px] text-foreground/55 leading-tight">{sub}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* Highlights */}
          {product.highlights.length > 0 && (
            <div className="mt-6 rounded-2xl border border-header-border/60 bg-card p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-foreground/55 font-bold mb-3 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-sage" />
                What's included
              </p>
              <ul className="space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-[13px] text-foreground/80">
                    <Check className="h-4 w-4 mt-0.5 text-sage shrink-0" />
                    <span className="leading-relaxed">{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (typeof navigator !== "undefined" && (navigator as Navigator & { share?: (data: ShareData) => Promise<void> }).share) {
                (navigator as Navigator & { share: (data: ShareData) => Promise<void> })
                  .share({ title: product.name, url: window.location.href })
                  .catch(() => undefined);
              } else {
                navigator.clipboard?.writeText(window.location.href);
                toast("Link copied");
              }
            }}
            className="mt-5 inline-flex items-center gap-1.5 text-[12px] text-foreground/55 hover:text-foreground transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" /> Share this product
          </button>
        </div>
      </div>

      {/* Frequently bought together */}
      <FrequentlyBoughtTogether primary={product} companions={related} />

      {/* Detail tabs */}
      <section className="mt-16">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="w-full justify-start gap-2 bg-transparent border-b border-header-border rounded-none h-auto p-0 overflow-x-auto rail-scroll">
            {[
              { v: "description", l: "Description" },
              { v: "specs", l: "Specifications" },
              { v: "shipping", l: "Shipping & Returns" },
              { v: "reviews", l: `Reviews (${product.reviewCount.toLocaleString()})` },
            ].map((t) => (
              <TabsTrigger
                key={t.v}
                value={t.v}
                className="px-1 pb-3 pt-0 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-foreground text-[14px] font-semibold whitespace-nowrap"
              >
                {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="description" className="pt-8 max-w-3xl">
            {product.description.split("\n\n").map((p, i) => (
              <p key={i} className="text-[15px] text-foreground/80 leading-[1.7] mb-4 last:mb-0">
                {p}
              </p>
            ))}
          </TabsContent>

          <TabsContent value="specs" className="pt-8">
            <dl className="max-w-2xl divide-y divide-header-border border border-header-border rounded-2xl overflow-hidden bg-card">
              {product.specs.map((s) => (
                <div key={s.label} className="grid grid-cols-3 gap-4 px-5 py-3.5 text-[13px]">
                  <dt className="text-foreground/55 font-medium">{s.label}</dt>
                  <dd className="col-span-2 text-foreground">{s.value}</dd>
                </div>
              ))}
            </dl>
          </TabsContent>

          <TabsContent value="shipping" className="pt-8 max-w-3xl space-y-4 text-[14px] text-foreground/80 leading-relaxed">
            <p><strong className="text-foreground">Shipping.</strong> Standard delivery 3–5 business days. Free on orders over $50, otherwise a flat $5.99. Express and next-day options at checkout.</p>
            <p><strong className="text-foreground">Returns.</strong> Unworn items can be returned within 30 days for a full refund. Costumes must include all original packaging and accessories.</p>
            <p><strong className="text-foreground">Same-day local pickup.</strong> Available in select cities — see our store locator.</p>
          </TabsContent>

          <TabsContent value="reviews" className="pt-8">
            <ReviewsPanel rating={product.rating} reviewCount={product.reviewCount} reviews={product.reviews} />
          </TabsContent>
        </Tabs>
      </section>

      <ProductFAQ />

      {/* Cross-sell */}
      <RelatedProducts products={related} />

      {/* Recently viewed (excludes the current product) */}
      <RecentlyViewed excludeSlug={product.slug} title="You recently viewed" />

      {/* Sticky add-to-cart bar — desktop appears after scroll, mobile always at bottom */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-header-border bg-background/95 backdrop-blur-md transition-transform ${
          stuck ? "translate-y-0" : "translate-y-full lg:translate-y-full"
        } lg:translate-y-0 ${stuck ? "lg:translate-y-0" : ""}`}
        style={{ transform: stuck ? "translateY(0)" : undefined }}
      >
        {/* Mobile bar (always visible) */}
        <div className="mx-auto max-w-[1450px] px-3 py-2.5 flex items-center gap-3 lg:hidden">
          <img src={product.images[0]?.src} alt="" className="h-10 w-10 object-contain rounded-md bg-muted/40" />
          <div className="flex-1 min-w-0">
            <p className="text-[12px] truncate text-foreground font-semibold">{product.name}</p>
            <p className="text-[12px] text-foreground/55">{formatPrice(product.price)}</p>
          </div>
          <Button onClick={handleAddToCart} className="h-10 px-5 rounded-full text-[13px] font-semibold">
            Add
          </Button>
        </div>

        {/* Desktop bar (only when stuck) */}
        <div
          className={`hidden lg:block transition-opacity ${stuck ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        >
          <div className="mx-auto max-w-[1450px] px-6 py-3 flex items-center gap-4">
            <img src={product.images[0]?.src} alt="" className="h-12 w-12 object-contain rounded-lg bg-sage-soft/40 border border-header-border" />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] truncate text-foreground font-semibold">{product.name}</p>
              <div className="flex items-center gap-2 text-[12px] text-foreground/55">
                <StarRating value={product.rating} size={12} />
                <span>·</span>
                <span className="font-bold text-foreground">{formatPrice(product.price)}</span>
              </div>
            </div>
            {product.variants?.map((v) => (
              <span
                key={v.group}
                className="hidden xl:inline-flex items-center gap-1 rounded-full border border-header-border bg-card px-3 py-1 text-[11px] font-medium text-foreground/70"
              >
                {v.group}: <strong className="text-foreground">{selected[v.group]}</strong>
              </span>
            ))}
            <Button onClick={handleAddToCart} className="h-11 px-6 rounded-full text-[13px] font-semibold">
              Add to cart · {formatPrice(product.price * qty)}
            </Button>
          </div>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
    </SiteLayout>
  );
};

export default ProductPage;