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
} from "lucide-react";
import { toast } from "sonner";

import SiteLayout from "@/components/layout/SiteLayout";
import ProductGallery from "@/components/product/ProductGallery";
import VariantPicker from "@/components/product/VariantPicker";
import ReviewsPanel from "@/components/product/ReviewsPanel";
import StarRating from "@/components/product/StarRating";
import RelatedProducts from "@/components/product/RelatedProducts";
import RecentlyViewed from "@/components/product/RecentlyViewed";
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

  const related = useMemo(() => (product ? getRelatedProducts(product.slug, 4) : []), [product]);

  // Track view in localStorage so the rail can render later.
  useEffect(() => {
    if (product) recordRecentlyViewed(product.slug);
  }, [product]);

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

  // Build the deepest category trail we can resolve, for breadcrumbs.
  const deepestCategorySlug = [...product.categories].sort((a, b) => b.length - a.length)[0];
  const trail = deepestCategorySlug ? getCategoryPath(deepestCategorySlug) : [];
  const parentCategory = trail[trail.length - 1] ?? (deepestCategorySlug ? findCategory(deepestCategorySlug) : undefined);

  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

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
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1 text-[12px] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>
        {trail.map((n) => (
          <span key={n.slug} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={categoryHref(n.slug)} className="hover:text-foreground">{n.name}</Link>
          </span>
        ))}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
      </nav>

      {/* Mobile back link */}
      {parentCategory && (
        <Link
          to={categoryHref(parentCategory.slug)}
          className="lg:hidden inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to {parentCategory.name}
        </Link>
      )}

      {/* Top: gallery + buy box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-7 lg:sticky lg:top-4 lg:self-start">
          <ProductGallery images={product.images} />
        </div>

        <div className="lg:col-span-5">
          {product.brand && (
            <p className="text-[12px] uppercase tracking-[0.16em] text-sage font-semibold">{product.brand}</p>
          )}
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-foreground leading-tight">{product.name}</h1>

          <div className="mt-2 flex items-center gap-3">
            <StarRating value={product.rating} reviewCount={product.reviewCount} />
            <span className="text-[12px] text-muted-foreground">SKU: {product.sku}</span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold text-foreground">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-[15px] text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
                <span className="px-2 py-0.5 rounded-full bg-badge-red/10 text-badge-red text-[11px] font-semibold">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">Free shipping on orders over $50</p>

          {/* Short description */}
          <p className="mt-5 text-[14px] text-foreground/80 leading-relaxed">{product.shortDescription}</p>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-7">
              <VariantPicker
                variants={product.variants}
                selected={selected}
                onChange={(g, v) => setSelected((s) => ({ ...s, [g]: v }))}
              />
            </div>
          )}

          {/* Stock */}
          <div className="mt-6 flex items-center gap-2 text-[13px]">
            {product.inStock ? (
              <>
                <span className="h-2 w-2 rounded-full bg-sage" />
                <span className="text-foreground font-medium">In stock</span>
                {product.lowStock && (
                  <span className="text-badge-red">· Selling fast</span>
                )}
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-muted-foreground" />
                <span className="text-muted-foreground">Out of stock</span>
              </>
            )}
          </div>

          {/* Qty + actions */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="inline-flex h-12 items-center rounded-md border border-border overflow-hidden">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="h-full w-11 flex items-center justify-center hover:bg-muted/40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-[14px] font-medium tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="h-full w-11 flex items-center justify-center hover:bg-muted/40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button onClick={handleAddToCart} className="h-12 flex-1 text-[14px] font-semibold">
              Add to cart · {formatPrice(product.price * qty)}
            </Button>

            <button
              onClick={() => {
                setWished((w) => !w);
                toast(wished ? "Removed from wishlist" : "Saved to wishlist");
              }}
              aria-label="Toggle wishlist"
              aria-pressed={wished}
              className={`h-12 w-12 rounded-md border border-border flex items-center justify-center hover:bg-muted/40 transition-colors ${
                wished ? "text-badge-red" : "text-foreground"
              }`}
            >
              <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
            </button>
          </div>

          <button className="mt-3 w-full h-12 rounded-md bg-gradient-sage text-sage-foreground text-[14px] font-semibold shadow-card-hover hover:opacity-95 transition-opacity">
            Buy it now
          </button>

          {/* Trust strip — single pill row */}
          <ul className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-full border border-border/70 bg-card/40 px-4 py-2.5">
            {[
              { icon: Truck, label: "Free $50+" },
              { icon: RotateCcw, label: "30-day returns" },
              { icon: ShieldCheck, label: "Secure checkout" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Icon className="h-3.5 w-3.5 text-sage" />
                <span>{label}</span>
              </li>
            ))}
          </ul>

          {/* Highlights */}
          {product.highlights.length > 0 && (
            <div className="mt-6 rounded-lg border border-border bg-card/40 p-4">
              <p className="text-[12px] uppercase tracking-widest text-muted-foreground font-semibold mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-sage" />
                What's included
              </p>
              <ul className="space-y-1.5">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[13px] text-foreground/80">
                    <Check className="h-3.5 w-3.5 mt-0.5 text-sage shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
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
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground"
          >
            <Share2 className="h-3.5 w-3.5" /> Share
          </button>
        </div>
      </div>

      {/* Detail tabs */}
      <section className="mt-16">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="w-full justify-start gap-2 bg-transparent border-b border-border rounded-none h-auto p-0">
            {[
              { v: "description", l: "Description" },
              { v: "specs", l: "Specifications" },
              { v: "shipping", l: "Shipping & Returns" },
              { v: "reviews", l: `Reviews (${product.reviewCount.toLocaleString()})` },
            ].map((t) => (
              <TabsTrigger
                key={t.v}
                value={t.v}
                className="px-1 pb-3 pt-0 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-foreground text-[13px] font-medium"
              >
                {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="description" className="pt-6 max-w-3xl">
            {product.description.split("\n\n").map((p, i) => (
              <p key={i} className="text-[14px] text-foreground/80 leading-relaxed mb-4 last:mb-0">
                {p}
              </p>
            ))}
          </TabsContent>

          <TabsContent value="specs" className="pt-6">
            <dl className="max-w-2xl divide-y divide-border border border-border rounded-lg overflow-hidden">
              {product.specs.map((s) => (
                <div key={s.label} className="grid grid-cols-3 gap-4 px-4 py-3 text-[13px]">
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="col-span-2 text-foreground">{s.value}</dd>
                </div>
              ))}
            </dl>
          </TabsContent>

          <TabsContent value="shipping" className="pt-6 max-w-3xl space-y-4 text-[14px] text-foreground/80 leading-relaxed">
            <p><strong className="text-foreground">Shipping.</strong> Standard delivery 3–5 business days. Free on orders over $50, otherwise a flat $5.99. Express and next-day options at checkout.</p>
            <p><strong className="text-foreground">Returns.</strong> Unworn items can be returned within 30 days for a full refund. Costumes must include all original packaging and accessories.</p>
            <p><strong className="text-foreground">Same-day local pickup.</strong> Available in select cities — see our store locator.</p>
          </TabsContent>

          <TabsContent value="reviews" className="pt-6">
            <ReviewsPanel rating={product.rating} reviewCount={product.reviewCount} reviews={product.reviews} />
          </TabsContent>
        </Tabs>
      </section>

      {/* Cross-sell */}
      <RelatedProducts products={related} />

      {/* Recently viewed (excludes the current product) */}
      <RecentlyViewed excludeSlug={product.slug} title="You recently viewed" />

      {/* Sticky add-to-cart bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto max-w-[1450px] px-3 py-2.5 flex items-center gap-3">
          <img src={product.images[0]?.src} alt="" className="h-10 w-10 object-contain rounded-md bg-muted/40" />
          <div className="flex-1 min-w-0">
            <p className="text-[12px] truncate text-foreground font-medium">{product.name}</p>
            <p className="text-[12px] text-muted-foreground">{formatPrice(product.price)}</p>
          </div>
          <Button onClick={handleAddToCart} className="h-10 px-5 text-[13px] font-semibold">
            Add
          </Button>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
    </SiteLayout>
  );
};

export default ProductPage;
