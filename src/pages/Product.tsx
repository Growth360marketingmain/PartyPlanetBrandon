import { useEffect, useMemo, useRef, useState } from "react";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { HalloweenProductAddToCartArtwork } from "@/components/halloween/PumpkinIcon";
import { useParams, useSearchParams } from "react-router-dom";
import { ShoppingBag, Sparkles, PartyPopper, Truck, Wrench, Palette, Package, Phone, Store, ShieldOff, ShoppingBasket, Wand2, Check, RotateCcw, MapPin, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import Stars from "@/components/shop/Stars";
import Gallery from "@/components/shop/pdp/Gallery";
import BouquetPreview from "@/components/shop/pdp/BouquetPreview";
import { useBouquetTemplate } from "@/lib/bouquet-template";
import VariantSelector, { type SelectedVariants } from "@/components/shop/pdp/VariantSelector";
import VariationPicker, { type SelectedAttrs } from "@/components/shop/pdp/VariationPicker";
import QuantityStepper from "@/components/shop/pdp/QuantityStepper";
import Highlights from "@/components/shop/pdp/Highlights";
import PaymentBadges from "@/components/shop/pdp/PaymentBadges";
import ProductTabs from "@/components/shop/pdp/ProductTabs";
import CostumeSizeGuide from "@/components/shop/pdp/CostumeSizeGuide";
import { guessSizeGroup, isCostumeSized } from "@/lib/costume-sizing";

import SimilarProducts from "@/components/shop/pdp/SimilarProducts";
import SnapshotRow from "@/components/shop/SnapshotRow";
import { recordProductView, useRecentlyViewed } from "@/lib/product-memory";
import PdpSkeleton from "@/components/shop/pdp/PdpSkeleton";
import { getProductProfile } from "@/components/shop/pdp/derived";
import {
  useProduct,
  useRelatedProducts,
  useProducts,
  useCart,
  useProductVariations,
  findMatchingVariation,
  useDbProductBySlug,
} from "@/lib/woo";
import { useLiveStock, isMylarBalloon, inflationTierForSize, inflationFeeForSize, INFLATION_TIER_LABEL } from "@/lib/woo";
import { isLatexBagProduct } from "@/lib/woo";
import HeliumNotIncludedBanner from "@/components/shop/HeliumNotIncludedBanner";
import { useFulfillment } from "@/lib/woo";
import InflationSelector, { type InflationChoice } from "@/components/shop/pdp/InflationSelector";
import InflationAccessoryUpsell from "@/components/shop/pdp/InflationAccessoryUpsell";

import StockBadge from "@/components/shop/StockBadge";
import { useWooProductBySlug } from "@/lib/woo/useWooProducts";
import { wooToProduct } from "@/lib/woo/adapters";
import { supabase } from "@/integrations/supabase/client";
import NotFound from "./NotFound";
import VisualBouquetBuilder from "@/components/shop/pdp/VisualBouquetBuilder";
import SteppedBouquetBuilder, {
  emptySteppedSelection,
  isSteppedSelectionComplete,
  steppedSelectionToCartMeta,
  steppedExtras,
  steppedProgress,
  type SteppedSelection,
} from "@/components/shop/pdp/SteppedBouquetBuilder";
import { useBouquetRule } from "@/lib/bouquet-rules";
import {
  isCallToOrder,
  CALL_TO_ORDER_PHONE_TEL,
  CALL_TO_ORDER_PHONE_DISPLAY,
} from "@/config/callToOrderProducts";
import {
  isCustomizableBouquet,
} from "@/lib/bouquet-customizer";
import {
  useBouquetSlots,
  validateSlotSelection,
  selectionToCartMeta,
  type SlotSelection,
} from "@/lib/bouquet-slots";

const Product = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectSize = searchParams.get("size");
  const placeholderProduct = useProduct(slug);
  // 1) DB-backed lookup first — resolves both real products and approved
  //    virtual groups (no Woo round-trip needed).
  const { product: dbProduct, loading: dbLoading } = useDbProductBySlug(
    placeholderProduct ? undefined : slug,
  );
  // 2) Fallback to live Woo if not found in DB (legacy / not-yet-synced).
  const { product: wooRaw, loading: wooLoading } = useWooProductBySlug(
    placeholderProduct || dbProduct ? undefined : slug,
  );
  const product =
    placeholderProduct ?? dbProduct ?? (wooRaw ? wooToProduct(wooRaw) : undefined);
  // Realtime updates on `public.products` (see App.tsx StorefrontRealtime)
  // plus Woo webhooks keep the client cache fresh — no on-mount refresh
  // needed. Woo is the strict source of truth.
  // Warm up the Checkout chunk while the user is on a PDP so tapping
  // "Buy it now" or "Checkout" navigates instantly instead of waiting on
  // a network round-trip for the lazy chunk.
  useEffect(() => {
    const t = window.setTimeout(() => {
      import("./Checkout.tsx").catch(() => {/* best-effort */});
      import("./Cart.tsx").catch(() => {/* best-effort */});
    }, 800);
    return () => window.clearTimeout(t);
  }, []);

  // Remember this product locally so shoppers can pick up where they left off.
  useEffect(() => {
    if (!product?.slug) return;
    recordProductView({
      slug: product.slug,
      name: product.name,
      image: product.images?.[0] ?? "",
      price: product.salePrice ?? product.price,
      compareAtPrice: product.salePrice ? product.price : null,
    });
  }, [product?.slug, product?.name, product?.price, product?.salePrice]);

  const recentlyViewed = useRecentlyViewed(product?.slug);
  const related = useRelatedProducts(product, 5);
  const { products: allProducts } = useProducts({ perPage: 24 });
  const { addItem, close: closeCart } = useCart();
  const { setMethod: setFulfillmentMethod } = useFulfillment();
  const { active: halloweenOn } = useHalloweenSeason();

  const [variants, setVariants] = useState<SelectedVariants>({});
  const [variantAttrs, setVariantAttrs] = useState<SelectedAttrs>({});
  const [qty, setQty] = useState(1);
  // Mylar/foil inflation choice — every mylar PDP shows this. No default;
  // shopper MUST pick before add-to-cart unlocks.
  const [inflation, setInflation] = useState<InflationChoice | null>(null);
  // Selected option for virtual-group products
  const [vgOptionId, setVgOptionId] = useState<string | null>(null);
  // Visual bouquet builder state (only used when product is a customizable bouquet)
  const [slotSelection, setSlotSelection] = useState<SlotSelection>({});
  const [steppedSelection, setSteppedSelection] = useState<SteppedSelection>(emptySteppedSelection);
  const [customError, setCustomError] = useState<string | null>(null);
  const [cartActionState, setCartActionState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [cartActionError, setCartActionError] = useState<string | null>(null);
  const cartActionPendingRef = useRef(false);
  const cartActionResetRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (cartActionResetRef.current !== null) window.clearTimeout(cartActionResetRef.current);
  }, []);
  const isCustomBouquet = !!product && isCustomizableBouquet(product as any);
  const callToOrder = !!product && isCallToOrder(product.slug);
  const { slots: bouquetSlots } = useBouquetSlots();
  const wooIdNum = product ? Number((product as any).id) : undefined;
  const { rule: bouquetRule } = useBouquetRule(isCustomBouquet ? wooIdNum : undefined);
  const { template: bouquetTemplate } = useBouquetTemplate(
    isCustomBouquet && bouquetRule?.template_slug ? bouquetRule.template_slug : null,
  );
  const useStepped = isCustomBouquet && !!bouquetRule;
  const bouquetMissingSlots = useMemo(
    () => (isCustomBouquet ? validateSlotSelection(bouquetSlots, slotSelection) : []),
    [isCustomBouquet, bouquetSlots, slotSelection],
  );
  const bouquetReady = !isCustomBouquet
    ? true
    : useStepped
      ? isSteppedSelectionComplete(bouquetRule!, steppedSelection)
      : bouquetMissingSlots.length === 0;

  const isVirtualGroup = !!product?.isVirtualGroup;
  const productNumericId = isVirtualGroup ? undefined : product?.id;
  const { attributes: realAttributes, variations: realVariations, loading: variationsLoading } =
    useProductVariations(productNumericId);
  const matchedVariation = useMemo(
    () => findMatchingVariation(realVariations, variantAttrs),
    [realVariations, variantAttrs],
  );
  const hasRealVariations = realAttributes.length > 0 && realVariations.length > 0;

  // Some Woo products expose an inflation attribute on their variations
  // (attribute name like "Inflation" / "Balloon Treatment" with options
  // "Inflated" / "Uninflated"). Detect it by either the attribute name OR
  // the option values so we can hide it from the generic VariationPicker on
  // mylar PDPs (our custom InflationSelector drives it instead).
  const wooInflationAttr = useMemo(
    () =>
      realAttributes.find(
        (a) =>
          /inflat|treatment/i.test(a.name) ||
          a.options.some((o) => /inflat/i.test(o)),
      ) ?? null,
    [realAttributes],
  );
  const hasWooInflationAttr = !!wooInflationAttr;

  // When Woo already carries an Inflation attribute, mirror the shopper's
  // selection into our `inflation` state so downstream logic (CTA gating,
  // pickup-only fulfillment, fees) works without rendering a duplicate
  // selector.
  useEffect(() => {
    if (!wooInflationAttr) return;
    const val = (variantAttrs[wooInflationAttr.name] ?? "").toLowerCase();
    if (!val) {
      setInflation((prev) => (prev === null ? prev : null));
      return;
    }
    // "inflated" contains the substring "flat", so we must check for the
    // negated forms explicitly rather than relying on loose substring hits.
    const isNonInflated =
      val.includes("non-inflated") ||
      val.includes("non inflated") ||
      val.includes("noninflated") ||
      val.includes("uninflated") ||
      val.includes("un-inflated") ||
      val.includes("un inflated") ||
      val.includes("deflated") ||
      val.includes("flat pack") ||
      val.includes("flat-pack") ||
      val === "flat";
    const next: InflationChoice = isNonInflated ? "non_inflated" : "inflated";
    setInflation((prev) => (prev === next ? prev : next));
  }, [wooInflationAttr, variantAttrs]);

  // Reverse-sync: when the shopper picks an option in our InflationSelector,
  // write the matching Woo option into variantAttrs so variant matching
  // (price/stock/SKU) still resolves without the duplicate Balloon Treatment
  // picker being visible.
  useEffect(() => {
    if (!wooInflationAttr || inflation === null) return;
    const target = inflation === "inflated" ? "inflated" : "non";
    const match = wooInflationAttr.options.find((o) => {
      const lo = o.toLowerCase();
      if (target === "inflated") {
        // exclude "non-inflated" / "uninflated" — must be plain "inflated"
        return lo.includes("inflat") && !(lo.includes("non") || lo.includes("un"));
      }
      // Non-inflated: match explicit negated forms only. "inflated" itself
      // contains "flat", so a bare `.includes("flat")` would wrongly match it.
      return (
        lo.includes("non-inflated") ||
        lo.includes("non inflated") ||
        lo.includes("noninflated") ||
        lo.includes("uninflated") ||
        lo.includes("un-inflated") ||
        lo.includes("un inflated") ||
        lo.includes("deflated") ||
        lo.includes("flat pack") ||
        lo.includes("flat-pack") ||
        lo === "flat"
      );
    });
    if (!match) return;
    setVariantAttrs((prev) =>
      prev[wooInflationAttr.name] === match
        ? prev
        : { ...prev, [wooInflationAttr.name]: match },
    );
  }, [wooInflationAttr, inflation]);

  // Auto-select the first in-stock virtual option
  useEffect(() => {
    if (!isVirtualGroup || vgOptionId) return;
    const first = (product?.virtualOptions ?? []).find(
      (o) => o.stockStatus !== "outofstock",
    ) ?? product?.virtualOptions?.[0];
    if (first) setVgOptionId(first.id);
  }, [isVirtualGroup, vgOptionId, product]);

  const selectedVgOption = useMemo(
    () => (product?.virtualOptions ?? []).find((o) => o.id === vgOptionId) ?? null,
    [product, vgOptionId],
  );

  // Live (realtime) stock for the parent product. Must run unconditionally on
  // every render — placed before any early-return below so hook order stays
  // stable across loading/loaded states.
  const parentWooId = Number(product?.id);
  const liveStock = useLiveStock(
    Number.isFinite(parentWooId) && parentWooId > 0 && !product?.isVirtualGroup
      ? [parentWooId]
      : [],
  );

  // Auto-select the first available value for any single-option attribute so
  // the user only has to choose between actual decisions.
  useEffect(() => {
    if (!hasRealVariations) return;
    setVariantAttrs((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const attr of realAttributes) {
        if (!next[attr.name] && attr.options.length === 1) {
          next[attr.name] = attr.options[0];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [hasRealVariations, realAttributes]);

  // If the user arrived from a size-filtered listing (e.g. /shop/.../5-inch),
  // preselect that size on whichever attribute holds it (Size / pa_size / etc.)
  // so the matched SKU, price and stock surface immediately.
  useEffect(() => {
    if (!hasRealVariations || !preselectSize) return;
    const target = preselectSize.trim().toLowerCase();
    setVariantAttrs((prev) => {
      for (const attr of realAttributes) {
        const isSizeAttr = /size/i.test(attr.name);
        if (!isSizeAttr) continue;
        const match = attr.options.find(
          (o) => o.trim().toLowerCase() === target,
        );
        if (match && prev[attr.name] !== match) {
          return { ...prev, [attr.name]: match };
        }
      }
      return prev;
    });
  }, [hasRealVariations, realAttributes, preselectSize]);

  const variantSummary = useMemo(() => {
    if (hasRealVariations) {
      const parts = Object.entries(variantAttrs)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`);
      return parts.length ? parts.join(" / ") : undefined;
    }
    if (!product?.variants) return undefined;
    const parts = product.variants
      .map((g) => {
        const id = variants[g.name];
        const opt = g.options.find((o) => o.id === id);
        return opt ? `${g.name}: ${opt.label}` : null;
      })
      .filter(Boolean);
    return parts.length > 0 ? parts.join(" / ") : undefined;
  }, [product, variants, hasRealVariations, variantAttrs]);

  // Force pickup whenever Inflated is selected on a mylar PDP. Defined here
  // BEFORE any conditional/early return so hook order stays stable across
  // loading/not-found renders.
  const _isMylarForFulfillment = product ? isMylarBalloon(product) : false;
  useEffect(() => {
    if (_isMylarForFulfillment && inflation === "inflated") {
      setFulfillmentMethod("pickup");
    }
  }, [_isMylarForFulfillment, inflation, setFulfillmentMethod]);

  if (!product) {
    if (wooLoading || dbLoading) {
      return (
        <div className="min-h-dvh w-full bg-background">
          <Header />
          <PdpSkeleton />
          <Footer />
        </div>
      );
    }
    return <NotFound />;
  }

  const baseEffectivePrice = isVirtualGroup
    ? Number(selectedVgOption?.salePrice ?? selectedVgOption?.price ?? product.price)
    : matchedVariation
      ? matchedVariation.salePrice ?? matchedVariation.price
      : product.salePrice ?? product.price;
  const bouquetExtras = useStepped && bouquetRule ? steppedExtras(bouquetRule, steppedSelection) : null;
  // Mylar inflation handling — surfaces selector on every mylar PDP and adds
  // a size-tier fee when the user picks "Inflated".
  const isMylar = isMylarBalloon(product);
  // Local delivery is restricted to balloon-bouquet products only.
  const isBouquetCategory = (product.categorySlugs ?? [])
    .concat(product.categoryNames ?? [])
    .some((c) => /bouquet/i.test(c ?? ""));
  const activeSizeForInflation = (() => {
    if (isVirtualGroup) return selectedVgOption?.optionLabel ?? null;
    if (matchedVariation) {
      const sizeAttr = Object.entries(variantAttrs).find(([k]) => /size/i.test(k));
      if (sizeAttr?.[1]) return sizeAttr[1];
    }
    return product.sizes?.[0] ?? null;
  })();
  const inflationHints = {
    name: product.name,
    categoryNames: product.categoryNames ?? [],
  };
  const inflationTier = inflationTierForSize(activeSizeForInflation, inflationHints);
  const inflationFee = inflationFeeForSize(activeSizeForInflation, inflationHints);
  const inflationExtra = isMylar && inflation === "inflated" ? inflationFee : 0;
  const effectivePrice =
    (bouquetExtras ? baseEffectivePrice + bouquetExtras.total : baseEffectivePrice) +
    inflationExtra;
  const variationId = isVirtualGroup
    ? selectedVgOption?.wooVariationId
      ? String(selectedVgOption.wooVariationId)
      : undefined
    : matchedVariation
      ? String(matchedVariation.id)
      : undefined;
  // For virtual groups, addToCart targets the option's real Woo product id,
  // not the synthetic group id.
  const cartProductId = isVirtualGroup
    ? selectedVgOption
      ? String(selectedVgOption.wooProductId)
      : product.id
    : product.id;
  const allRequiredSelected = isVirtualGroup
    ? !!selectedVgOption
    : hasRealVariations
      ? realAttributes.every((a) => !!variantAttrs[a.name])
      : true;
  const inflationChoiceMissing = isMylar && inflation === null;
  const baseCtaDisabled = isVirtualGroup
    ? !selectedVgOption || selectedVgOption.stockStatus === "outofstock"
    : isCustomBouquet
      ? !bouquetReady
      : hasRealVariations && (!allRequiredSelected || !matchedVariation || !matchedVariation.inStock);
  const ctaDisabled = baseCtaDisabled || inflationChoiceMissing;
  const ctaLabel =
    (isVirtualGroup && !selectedVgOption) || (hasRealVariations && !allRequiredSelected)
      ? "Select options"
      : isCustomBouquet && !bouquetReady
        ? "Customize to continue"
        : inflationChoiceMissing
          ? "Choose inflation option"
          : `${isCustomBouquet ? "Add bouquet to cart" : "Add to cart"} — $${(effectivePrice * qty).toFixed(2)}`;
  const mobileCtaLabel =
    (isVirtualGroup && !selectedVgOption) || (hasRealVariations && !allRequiredSelected)
      ? "Select options"
      : isCustomBouquet && !bouquetReady
        ? "Keep customizing"
        : inflationChoiceMissing
          ? "Choose inflation"
          : "Add to cart";
  const profile = getProductProfile(product);
  const costumeSizeInput = {
    name: product.name,
    categoryNames: product.categoryNames,
    categorySlugs: product.categorySlugs,
  };
  const showCostumeSizeGuide = profile.kind === "costume" || isCostumeSized(costumeSizeInput);
  const costumeSizeGroup = guessSizeGroup(costumeSizeInput);
  const FulfillIcon =
    profile.fulfillment.tone === "rental"
      ? Wrench
      : profile.fulfillment.tone === "custom"
        ? Palette
        : profile.fulfillment.tone === "delivery"
          ? Truck
          : profile.fulfillment.tone === "pickup"
            ? Store
            : Package;
  // Premium per-tone treatment: soft gradient surface, tinted ring, matching
  // icon chip. Uses semantic logo tokens so light/dark stay in sync.
  const fulfillTone = {
    stock: {
      surface:
        "bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.55),hsl(var(--sage-soft)/0.15))] ring-sage/25",
      heading: "text-foreground",
      sub: "text-foreground/60",
      chip: "bg-sage text-sage-foreground shadow-[0_4px_12px_-4px_hsl(var(--sage)/0.55)]",
    },
    rental: {
      surface:
        "bg-[linear-gradient(135deg,hsl(var(--logo-purple)/0.14),hsl(var(--logo-purple)/0.04))] ring-[hsl(var(--logo-purple)/0.3)]",
      heading: "text-[hsl(var(--logo-purple))]",
      sub: "text-[hsl(var(--logo-purple)/0.75)]",
      chip: "bg-[hsl(var(--logo-purple))] text-white shadow-[0_4px_12px_-4px_hsl(var(--logo-purple)/0.55)]",
    },
    custom: {
      surface:
        "bg-[linear-gradient(135deg,hsl(var(--logo-pink)/0.14),hsl(var(--logo-pink)/0.04))] ring-[hsl(var(--logo-pink)/0.3)]",
      heading: "text-[hsl(var(--logo-pink))]",
      sub: "text-[hsl(var(--logo-pink)/0.75)]",
      chip: "bg-[hsl(var(--logo-pink))] text-white shadow-[0_4px_12px_-4px_hsl(var(--logo-pink)/0.55)]",
    },
    delivery: {
      surface:
        "bg-[linear-gradient(135deg,hsl(var(--logo-blue)/0.14),hsl(var(--logo-blue)/0.04))] ring-[hsl(var(--logo-blue)/0.3)]",
      heading: "text-[hsl(var(--logo-blue))]",
      sub: "text-[hsl(var(--logo-blue)/0.75)]",
      chip: "bg-[hsl(var(--logo-blue))] text-white shadow-[0_4px_12px_-4px_hsl(var(--logo-blue)/0.55)]",
    },
    pickup: {
      surface:
        "bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.55),hsl(var(--sage-soft)/0.10))] ring-sage/25",
      heading: "text-foreground",
      sub: "text-foreground/60",
      chip: "bg-sage text-sage-foreground shadow-[0_4px_12px_-4px_hsl(var(--sage)/0.55)]",
    },
  }[profile.fulfillment.tone];
  const highlights = profile.highlights;

  const cartImage = isVirtualGroup
    ? selectedVgOption?.imageUrl ?? product.images[0]
    : matchedVariation?.image ?? product.images[0];
  // Gallery: when a variation has its own image, show it first.
  const galleryImages = (() => {
    const variantImg = isVirtualGroup
      ? selectedVgOption?.imageUrl
      : matchedVariation?.image;
    if (!variantImg) return product.images;
    const rest = product.images.filter((src) => src !== variantImg);
    return [variantImg, ...rest];
  })();
  // SKU / stock badge under price
  const activeSku = isVirtualGroup
    ? selectedVgOption?.sku ?? null
    : matchedVariation?.sku ?? (product as { sku?: string | null }).sku ?? null;
  const activeStockQty = isVirtualGroup
    ? selectedVgOption?.stockQuantity ?? null
    : matchedVariation?.stockQuantity ?? product.stockQuantity ?? null;
  const liveParent = liveStock[parentWooId];
  const displayedStockQty =
    isVirtualGroup || matchedVariation
      ? activeStockQty
      : liveParent?.stockQuantity ?? activeStockQty;
  const activeInStock = isVirtualGroup
    ? selectedVgOption?.stockStatus !== "outofstock"
    : matchedVariation
      ? matchedVariation.inStock
      : product.inStock;
  const cartName = isVirtualGroup && selectedVgOption
    ? selectedVgOption.sourceTitle || `${product.name} — ${selectedVgOption.optionLabel}`
    : product.name;
  const cartVariantSummary = (() => {
    const base = isVirtualGroup
      ? selectedVgOption
        ? `${selectedVgOption.optionType}: ${selectedVgOption.optionLabel}`
        : undefined
      : variantSummary;
    if (!isMylar) return base;
    const tag =
      inflation === "inflated"
        ? `Inflated (${INFLATION_TIER_LABEL[inflationTier]})`
        : "Non-inflated";
    return base ? `${base} / ${tag}` : tag;
  })();

  const handleAdd = (): boolean => {
    if (inflationChoiceMissing) return false;
    if (isCustomBouquet) {
      if (useStepped && bouquetRule) {
        if (!isSteppedSelectionComplete(bouquetRule, steppedSelection)) {
          setCustomError("Please complete each step before adding to cart.");
          return false;
        }
        setCustomError(null);
        const meta = steppedSelectionToCartMeta(bouquetRule, steppedSelection);
        addItem({
          productId: cartProductId,
          variationId,
          slug: product.slug,
          name: cartName,
          image: cartImage,
          price: effectivePrice,
          variantSummary: cartVariantSummary,
          customizations: meta,
          quantity: qty,
          eligibleForLocalDelivery: true,
          category: product.category,
          categorySlugs: product.categorySlugs,
        });
        return true;
      }
      const missing = validateSlotSelection(bouquetSlots, slotSelection);
      if (missing.length) {
        setCustomError(`Please choose: ${missing.join(", ")}`);
        return false;
      }
      setCustomError(null);
      const meta = selectionToCartMeta(bouquetSlots, slotSelection);
      addItem({
        productId: cartProductId,
        variationId,
        slug: product.slug,
        name: cartName,
        image: cartImage,
        price: effectivePrice,
        variantSummary: cartVariantSummary,
        customizations: meta,
        quantity: qty,
        eligibleForLocalDelivery: true,
        category: product.category,
        categorySlugs: product.categorySlugs,
      });
      return true;
    }
    const safeQty =
      activeStockQty != null && activeStockQty > 0
        ? Math.min(qty, activeStockQty)
        : qty;
    if (safeQty <= 0) return false;
    addItem({
      productId: cartProductId,
      variationId,
      slug: product.slug,
      name: cartName,
      image: cartImage,
      price: effectivePrice,
      variantSummary: cartVariantSummary,
      maxStock: activeStockQty ?? undefined,
      quantity: safeQty,
      eligibleForLocalDelivery:
        isBouquetCategory && !(isMylar && inflation === "inflated"),
      category: product.category,
      categorySlugs: product.categorySlugs,
      ...(isMylar
        ? {
            customizations: [
              {
                key: "inflation",
                label: "Inflation",
                value:
                  inflation === "inflated"
                    ? `Inflated (${INFLATION_TIER_LABEL[inflationTier]}) — local pickup only`
                    : "Non-inflated",
                priceDelta: inflationExtra > 0 ? inflationExtra : undefined,
              },
            ],
          }
        : {}),
    });
    return true;
  };

  const handleHalloweenAdd = async () => {
    if (ctaDisabled || cartActionPendingRef.current) return;
    cartActionPendingRef.current = true;
    if (cartActionResetRef.current !== null) window.clearTimeout(cartActionResetRef.current);
    setCartActionError(null);
    setCartActionState("loading");
    try {
      const added = handleAdd();
      if (!added) {
        setCartActionState("error");
        setCartActionError("Please complete the required choices above.");
        return;
      }
      setCartActionState("success");
      cartActionResetRef.current = window.setTimeout(() => setCartActionState("idle"), 2600);
    } catch {
      setCartActionState("error");
      setCartActionError("We couldn't add this item. Please try again.");
    } finally {
      cartActionPendingRef.current = false;
    }
  };

  const halloweenCartMessage = ctaDisabled
    ? ctaLabel
    : cartActionState === "loading"
      ? "Adding your item…"
      : cartActionState === "success"
        ? "Added to cart."
        : cartActionState === "error"
          ? (cartActionError ?? "We couldn't add this item. Please try again.")
          : "";


  // --- SEO: build title / description / product schema from the real Woo data ---
  const seoRawDescription = String(
    (product as any).shortDescription || (product as any).description || "",
  )
    .replace(/\s+/g, " ")
    .trim();
  const seoMeta = String((product as any).metaDescription || "").replace(/\s+/g, " ").trim();
  const seoDescription = seoMeta
    ? seoMeta.slice(0, 160).trim()
    : seoRawDescription
      ? `${seoRawDescription.slice(0, 155).trim()}${seoRawDescription.length > 155 ? "…" : ""}`
      : `Shop ${product.name} at Party Planet Brandon in Brandon, FL. Party supplies, balloons and decor with in-store pickup, local delivery, and shipping.`;
  const seoTitle = `${product.name} | ${product.categoryLabel} | Party Planet Brandon`;
  const seoImage = (product.images ?? [])[0] ?? null;
  const seoPriceValidUntil = new Date(Date.now() + 1000 * 60 * 60 * 24 * 180)
    .toISOString()
    .slice(0, 10);

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title={seoTitle}
        description={seoDescription}
        path={`/product/${product.slug}`}
        image={seoImage}
        type="product"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            image: product.images ?? [],
            description: seoRawDescription || `${product.name} at Party Planet Brandon.`,
            sku: (product as any).sku || product.slug,
            category: product.categoryLabel,
            brand: { "@type": "Brand", name: "Party Planet Brandon" },
            offers: {
              "@type": "Offer",
              url: `https://partyplanetbrandon.com/product/${product.slug}`,
              priceCurrency: "USD",
              price: Number(effectivePrice ?? product.price ?? 0).toFixed(2),
              priceValidUntil: seoPriceValidUntil,
              itemCondition: "https://schema.org/NewCondition",
              availability:
                (product as any).stockStatus === "outofstock"
                  ? "https://schema.org/OutOfStock"
                  : "https://schema.org/InStock",
              seller: { "@type": "Organization", name: "Party Planet Brandon" },
            },
          },

          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://partyplanetbrandon.com/" },
              { "@type": "ListItem", position: 2, name: "Shop", item: "https://partyplanetbrandon.com/shop" },
              {
                "@type": "ListItem",
                position: 3,
                name: product.categoryLabel,
                item: `https://partyplanetbrandon.com/shop/${product.category}`,
              },
              {
                "@type": "ListItem",
                position: 4,
                name: product.name,
                item: `https://partyplanetbrandon.com/product/${product.slug}`,
              },
            ],
          },
        ]}
      />
      <Header />
      {isLatexBagProduct(product) && <HeliumNotIncludedBanner />}
      <main className="pb-[calc(9rem+env(safe-area-inset-bottom))] md:pb-16">
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-8">
          <div className="text-[12.5px]">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: product.categoryLabel, href: `/shop/${product.category}` },
              { label: product.name },
            ]}
          />
          </div>

          {/* Main 3-column product area */}
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
            {/* LEFT: Gallery — dominant, sticks while customizing */}
            <div
              className={
                "lg:col-span-7 lg:self-start " +
                (isCustomBouquet
                  ? "lg:sticky lg:top-24"
                  : "lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:[transform:translateZ(0)] lg:will-change-transform")
              }
            >
              <div className={isCustomBouquet ? "" : "lg:max-h-[calc(100vh-7rem)] lg:overflow-hidden"}>
                {isCustomBouquet ? (
                  <BouquetPreview
                    selection={steppedSelection}
                    fallbackImage={galleryImages[0] ?? null}
                    productName={product.name}
                    template={bouquetTemplate}
                  />
                ) : (
                  <Gallery images={galleryImages} alt={product.name} />
                )}
              </div>
            </div>

            {/* CENTER: Info */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {/* Header: badge row → title → rating · sku */}
              <header className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-sage ring-1 ring-sage/20">
                    <PartyPopper className="h-3 w-3" strokeWidth={2.25} />
                    {profile.badge}
                  </span>
                  {displayedStockQty != null && (
                    <StockBadge
                      quantity={displayedStockQty}
                      manageStock={true}
                      size="md"
                      inStock={activeInStock}
                    />
                  )}
                  {displayedStockQty == null && !activeInStock && (
                    <span className="inline-flex items-center rounded-full bg-destructive/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-destructive ring-1 ring-destructive/20">
                      Out of stock
                    </span>
                  )}
                </div>
                <h1 className="font-product-title text-[28px] sm:text-[32px] md:text-[36px] font-semibold leading-[1.08] tracking-[-0.015em] text-foreground">
                  {product.name}
                </h1>
                {!isCustomBouquet && (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-foreground/60">
                    <Stars rating={product.rating} size={13} />
                    <a href="#reviews" className="underline-offset-2 hover:underline">
                      {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
                    </a>
                    {activeSku && (
                      <>
                        <span aria-hidden className="text-foreground/25">•</span>
                        <span>SKU {activeSku}</span>
                      </>
                    )}
                  </div>
                )}
              </header>

              {/* Price row */}
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-[40px] sm:text-[44px] font-medium leading-none tracking-[-0.02em] text-foreground">
                  ${effectivePrice.toFixed(2)}
                </span>
                {product.salePrice && (
                  <>
                    <span className="text-[16px] text-foreground/40 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-sage px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-sage-foreground">
                      Save {Math.round(((product.price - product.salePrice) / product.price) * 100)}%
                    </span>
                  </>
                )}
                {isMylar && inflation === "inflated" && inflationExtra > 0 && (
                  <span className="text-[11.5px] text-foreground/70">
                    incl. ${inflationExtra.toFixed(2)} inflation
                  </span>
                )}
              </div>

              {!isCustomBouquet && (
                <div className="flex flex-col gap-5">
                  {product.shortDescription && (
                    <p className="text-[13.5px] leading-relaxed text-foreground/70">
                      {product.shortDescription}
                    </p>
                  )}
                  {highlights.length > 0 && (
                    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-foreground/80">
                      {highlights.slice(0, 4).map((h) => (
                        <li key={h} className="inline-flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5 text-sage" strokeWidth={2.75} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {displayedStockQty != null && displayedStockQty > 0 && displayedStockQty <= 10 && (
                    <div className="flex flex-col gap-2">
                      <p className="text-[13px] font-semibold text-sage">
                        Hurry up, only {displayedStockQty} {displayedStockQty === 1 ? "item" : "items"} left in stock.
                      </p>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sage/10">
                        <div
                          className="h-full rounded-full bg-sage transition-all"
                          style={{ width: `${Math.max(8, Math.min(100, (displayedStockQty / 10) * 100))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isVirtualGroup && product.virtualOptions && product.virtualOptions.length > 0 ? (
                <section className="flex flex-col gap-3 border-t border-border-subtle pt-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
                      {product.virtualOptions[0].optionType === "size" ? "Size" : "Option"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.virtualOptions.map((o) => {
                        const out = o.stockStatus === "outofstock";
                        const selected = vgOptionId === o.id;
                        return (
                          <button
                            key={o.id}
                            type="button"
                            disabled={out}
                            onClick={() => setVgOptionId(o.id)}
                            className={
                              "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors " +
                              (selected
                                ? "border-foreground bg-foreground text-background"
                                : out
                                  ? "cursor-not-allowed border-border-subtle text-foreground/35 line-through"
                                  : "border-border-subtle text-foreground/80 hover:border-foreground/50")
                            }
                            title={o.sku ? `SKU ${o.sku}` : undefined}
                          >
                            {o.optionLabel}
                          </button>
                        );
                      })}
                    </div>
                    {selectedVgOption && (
                      <p className="mt-2 text-[11.5px] text-foreground/70">
                        {selectedVgOption.sku ? `SKU ${selectedVgOption.sku}` : ""}
                        {selectedVgOption.sku && selectedVgOption.stockStatus ? " · " : ""}
                        {selectedVgOption.stockStatus === "outofstock" ? "Out of stock" : "In stock"}
                      </p>
                    )}
                  </div>
                </section>
              ) : isCustomBouquet ? (
                <section className="contents lg:block lg:self-start lg:border-t lg:border-border-subtle lg:pt-5">
                  <div>
                    {/* Bouquet fulfillment + rules strip */}
                    <div className="grid gap-2 rounded-2xl bg-[linear-gradient(135deg,hsl(var(--logo-blue)/0.10),hsl(var(--logo-pink)/0.06))] p-3.5 ring-1 ring-[hsl(var(--logo-blue)/0.22)]">
                      <div className="flex items-start gap-2.5">
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--logo-blue))]" strokeWidth={2.25} />
                        <p className="text-[12.5px] leading-snug text-foreground/80">
                          <span className="font-semibold text-foreground">Always fully inflated</span> — local delivery from our shop or free in-store pickup. Bouquets are the only items we deliver.
                        </p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <ShoppingBasket className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--logo-pink))]" strokeWidth={2.25} />
                        <p className="text-[12.5px] leading-snug text-foreground/80">
                          <span className="font-semibold text-foreground">Transport bag included</span> — required to keep balloons photo-ready.
                        </p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70" strokeWidth={2.25} />
                        <p className="text-[12.5px] leading-snug text-foreground/80">
                          <span className="font-semibold text-foreground">Final sale</span> — custom bouquets are non-returnable.
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-3 pb-1">
                      {useStepped && bouquetRule ? (
                        <SteppedBouquetBuilder
                          rule={bouquetRule}
                          selection={steppedSelection}
                          onChange={setSteppedSelection}
                        />
                      ) : (
                        <VisualBouquetBuilder
                          baseImageUrl={product.images[0]}
                          baseName={product.name}
                          selection={slotSelection}
                          onChange={setSlotSelection}
                        />
                      )}
                      {customError && (
                        <p className="text-[12.5px] font-medium text-destructive">{customError}</p>
                      )}
                      {!bouquetReady && (
                        <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-foreground/60">
                          <Wand2 className="h-3.5 w-3.5" strokeWidth={2.25} />
                          Customize your bouquet above to add it to cart.
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              ) : hasRealVariations ? (() => {
                // On mylar PDPs, hide the inflation attribute from the generic
                // picker — InflationSelector below drives it instead.
                const pickerAttrs =
                  isMylar && wooInflationAttr
                    ? realAttributes.filter((a) => a.name !== wooInflationAttr.name)
                    : realAttributes;
                if (pickerAttrs.length === 0) return null;
                return (
                <section className="flex flex-col gap-3 border-t border-border-subtle pt-5">
                  <VariationPicker
                    attributes={pickerAttrs}
                    variations={realVariations}
                    value={variantAttrs}
                    onChange={setVariantAttrs}
                  />
                  {!allRequiredSelected && (
                    <p className="text-[12px] text-foreground/60">Select an option to continue.</p>
                  )}
                  {allRequiredSelected && matchedVariation && !matchedVariation.inStock && (
                    <p className="text-[12px] font-medium text-destructive">This combination is out of stock.</p>
                  )}
                  {allRequiredSelected && matchedVariation && matchedVariation.inStock && (() => {
                    if (isMylar && inflation === null) return null;
                    const inflated = isMylar && inflation === "inflated";
                    if (inflated) {
                      return (
                        <p className="text-[11.5px] leading-snug text-foreground/65">
                          Inflated balloons are <span className="font-semibold text-foreground">local pickup only</span> — shipping isn't available for this option.
                        </p>
                      );
                    }
                    if (isMylar) {
                      return (
                        <p className="text-[11.5px] leading-snug text-foreground/65">
                          In stock — flat/uninflated ships nationwide or pick up in store. Switch to Inflated for in-store helium fill (<span className="font-semibold text-foreground">pickup only</span>).
                        </p>
                      );
                    }
                    return (
                      <p className="text-[11.5px] leading-snug text-foreground/65">
                        In stock — eligible for <span className="font-semibold text-foreground">shipping or local pickup</span>.
                      </p>
                    );
                  })()}
                </section>
                );
              })() : variationsLoading ? (
                <section className="border-t border-border-subtle pt-5">
                  <div className="h-10 w-48 animate-pulse rounded bg-foreground/5" />
                </section>
              ) : profile.showVariants && product.variants && product.variants.length > 0 && (
                <section className="border-t border-border-subtle pt-5">
                  <VariantSelector
                    groups={product.variants}
                    value={variants}
                    onChange={setVariants}
                  />
                </section>
              )}

              {showCostumeSizeGuide && (
                <div className="pt-1">
                  <CostumeSizeGuide defaultGroup={costumeSizeGroup} />
                </div>
              )}


              {isMylar && !isCustomBouquet && (
                <section className="flex flex-col gap-3 border-t border-border-subtle pt-5">
                  <InflationSelector
                    value={inflation}
                    onChange={setInflation}
                    tier={inflationTier}
                    fee={inflationFee}
                  />
                  <ul className="divide-y divide-border-subtle overflow-hidden rounded-xl bg-muted/30 ring-1 ring-border-subtle">
                    <li className="flex items-start gap-2.5 px-3 py-2.5">
                      <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" strokeWidth={2.25} />
                       <p className="text-[11.5px] leading-snug text-foreground/70">
                         <span className="font-semibold text-foreground">Non-inflated (flat)</span> — ships nationwide or free in-store pickup.
                       </p>
                    </li>
                    <li className="flex items-start gap-2.5 px-3 py-2.5">
                      <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(var(--logo-pink))]" strokeWidth={2.25} />
                      <p className="text-[11.5px] leading-snug text-foreground/70">
                        <span className="font-semibold text-foreground">Inflated</span> — local pickup only. Local delivery is bouquets only.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5 px-3 py-2.5">
                      <ShieldOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground/70" strokeWidth={2.25} />
                      <p className="text-[11.5px] leading-snug text-foreground/70">
                        <span className="font-semibold text-foreground">Final sale</span> — no returns, refunds, or exchanges.
                      </p>
                    </li>
                  </ul>
                  {inflation === "inflated" && (
                    <InflationAccessoryUpsell excludeProductId={product.id} />
                  )}
                </section>
              )}


              {callToOrder ? (
                <div className="border-t border-border-subtle pt-5 flex flex-col gap-2">
                  <a
                    href={CALL_TO_ORDER_PHONE_TEL}
                    className="group/call flex h-13 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-background shadow-[0_4px_14px_-6px_hsl(220_15%_20%/0.45)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_hsl(220_15%_20%/0.55)]"
                  >
                    <Phone className="h-[15px] w-[15px] transition-transform group-hover/call:scale-110" strokeWidth={2} />
                    Call to order — {CALL_TO_ORDER_PHONE_DISPLAY}
                  </a>
                  <p className="text-center text-[12px] text-foreground/60">
                    This bouquet is built to order. Give us a call and we'll set it up for you.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4 border-t border-border-subtle pt-5">
                  <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-card p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/60">Quantity</span>
                      <span className="text-[13px] font-semibold tabular-nums text-foreground">
                        Total ${(effectivePrice * qty).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-stretch gap-3">
                      <QuantityStepper
                        value={qty}
                        onChange={setQty}
                        max={
                          activeStockQty != null && activeStockQty > 0
                            ? activeStockQty
                            : 99
                        }
                      />
                      {!halloweenOn && (
                        <button
                          type="button"
                          onClick={handleAdd}
                          disabled={ctaDisabled}
                          className="group/cta relative flex h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-muted px-6 text-[13px] font-semibold tracking-[0.02em] text-foreground ring-1 ring-border-subtle transition-all hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ShoppingBag className="h-[15px] w-[15px] transition-transform group-hover/cta:scale-110" strokeWidth={2} />
                          {ctaLabel}
                        </button>
                      )}
                      {halloweenOn && (
                        <button
                          type="button"
                          onClick={() => {
                            if (ctaDisabled) return;
                            const ok = handleAdd();
                            if (!ok) return;
                            closeCart();
                            navigate("/checkout");
                          }}
                          disabled={ctaDisabled}
                          className="flex h-12 flex-1 items-center justify-center rounded-full bg-foreground px-6 text-[13px] font-semibold tracking-[0.02em] text-background transition-all hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Buy it now
                        </button>
                      )}
                    </div>
                    {halloweenOn && (
                      <>
                        <div className="flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-foreground/40">
                          <span className="h-px flex-1 bg-border-subtle" />
                          or add to cart
                          <span className="h-px flex-1 bg-border-subtle" />
                        </div>
                        <button
                          type="button"
                          onClick={handleHalloweenAdd}
                          disabled={ctaDisabled || cartActionState === "loading"}
                          className="hw-atc-image-button"
                          aria-label="Add to cart"
                          aria-describedby="halloween-cart-message"
                        >
                          <HalloweenProductAddToCartArtwork />
                        </button>
                        {halloweenCartMessage ? (
                          <p
                            id="halloween-cart-message"
                            aria-live="polite"
                            className={`text-center text-[12px] ${cartActionState === "error" ? "text-destructive" : "text-foreground/70"}`}
                          >
                            {halloweenCartMessage}
                          </p>
                        ) : null}
                      </>
                    )}
                    {!halloweenOn && (
                      <button
                        type="button"
                        onClick={() => {
                          if (ctaDisabled) return;
                          const ok = handleAdd();
                          if (!ok) return;
                          // Close the drawer and jump straight to checkout.
                          closeCart();
                          navigate("/checkout");
                        }}
                        disabled={ctaDisabled}
                        className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-6 text-[13px] font-semibold tracking-[0.02em] text-background transition-all hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Buy it now
                      </button>
                    )}
                  </div>
                  <ul className="mt-1 flex flex-col gap-2 text-[12.5px] text-foreground/70">
                    <li className="inline-flex items-center gap-2">
                      <Truck className="h-4 w-4 text-foreground/60" strokeWidth={1.75} />
                       {profile.fulfillment.tone === "pickup"
                         ? "Local pickup only for this item"
                         : "Ships nationwide"}
                    </li>
                    <li className="inline-flex items-center gap-2">
                      <ShieldOff className="h-4 w-4 text-foreground/60" strokeWidth={1.75} />
                      All sales final — no returns, refunds, or exchanges
                    </li>
                  </ul>
                  <a
                    href="/contact"
                    className="mt-1 flex items-center justify-between rounded-2xl border border-border-subtle bg-card px-4 py-3 transition-colors hover:border-foreground/30"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted">
                        <MapPin className="h-4 w-4 text-foreground/70" strokeWidth={1.75} />
                      </span>
                      <span className="flex flex-col leading-tight">
                        <span className="text-[13px] font-semibold text-foreground">
                          Pickup available at Party Planet
                        </span>
                        <span className="text-[11.5px] text-foreground/60">
                          Usually ready in 24 hours
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-foreground/40" />
                  </a>
                </div>
              )}

              <div className="border-t border-border-subtle pt-5">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/70">
                  Payment & security
                </p>
                <PaymentBadges />
                <p className="mt-2 text-[11.5px] leading-snug text-foreground/70">
                  Your payment information is processed securely.
                </p>
              </div>
            </div>
          </div>

          {/* Tabs: Description / Reviews */}
          {!isCustomBouquet && (
            <section id="reviews" className="mt-20 md:mt-24">
              <ProductTabs product={product} />
            </section>
          )}

          {/* Related */}
          <SimilarProducts product={product} />

          {/* Recently viewed on this device */}
          <SnapshotRow items={recentlyViewed} title="Recently viewed" />

        </div>
      </main>

      {/* Mobile sticky add-to-cart
          Sits directly above the mobile tab bar (which is h-16 + safe-area).
          Using calc(...) instead of `bottom-16` prevents the bar from overlapping
          the iOS home-indicator safe-area portion of the tab bar (which caused
          the appearance of the button "flickering up and down" as iOS Safari's
          URL bar toggled during scroll). translateZ + will-change promote it to
          its own compositor layer so scroll repaints don't jitter the button. */}
      <div
        className="fixed inset-x-0 z-40 border-t border-border-subtle bg-background/95 px-3 py-3 shadow-[0_-8px_24px_-16px_hsl(var(--foreground)/0.28)] backdrop-blur md:hidden lg:hidden [transform:translateZ(0)] [will-change:transform] [contain:layout_paint]"
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
              {isCustomBouquet && !bouquetReady ? "Building…" : "Total"}
            </span>
            <span className="font-display text-[18px] font-medium text-foreground">
              ${(effectivePrice * qty).toFixed(2)}
            </span>
            {isCustomBouquet && useStepped && bouquetRule && (() => {
              const { done, total } = steppedProgress(bouquetRule, steppedSelection);
              return (
                <span className="mt-0.5 text-[10px] font-medium tabular-nums text-foreground/70">
                  Step {Math.min(done + 1, total)} of {total}
                </span>
              );
            })()}
          </div>
          {halloweenOn ? (
            <div className="ml-auto flex flex-col items-center">
              <button
                type="button"
                onClick={handleHalloweenAdd}
                disabled={ctaDisabled || cartActionState === "loading"}
                className="hw-atc-image-button hw-atc-image-button-sticky"
                aria-label="Add to cart"
                aria-describedby="halloween-cart-message-mobile"
              >
                <HalloweenProductAddToCartArtwork />
              </button>
              {halloweenCartMessage ? (
                <p
                  id="halloween-cart-message-mobile"
                  aria-live="polite"
                  className={`mt-1 text-center text-[10.5px] ${cartActionState === "error" ? "text-destructive" : "text-foreground/70"}`}
                >
                  {halloweenCartMessage}
                </p>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={ctaDisabled ? undefined : handleAdd}
              disabled={ctaDisabled}
              className="ml-auto flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-sage text-[13px] font-semibold uppercase tracking-[0.12em] text-sage-foreground shadow-[0_4px_14px_-6px_hsl(var(--sage)/0.55)] hover:bg-sage/95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {mobileCtaLabel}
            </button>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Product;