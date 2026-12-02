import { useEffect, useMemo, useRef, useState } from "react";
import { hasDeliveryException } from "@/lib/delivery-exceptions";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";
import { useParams, useSearchParams } from "react-router-dom";
import { ShoppingBag, Sparkles, PartyPopper, Truck, Wrench, Palette, Package, Phone, Store, ShieldOff, ShoppingBasket, Wand2, Check, RotateCcw, MapPin, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { detectBrand, STORE_ID, STORE_SCHEMA } from "@/lib/seo/brand";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import Stars from "@/components/shop/Stars";
import Gallery from "@/components/shop/pdp/Gallery";
import BouquetPreview from "@/components/shop/pdp/BouquetPreview";
import { useBouquetTemplate } from "@/lib/bouquet-template";
import VariantSelector, { type SelectedVariants } from "@/components/shop/pdp/VariantSelector";
import VariationPicker, { type SelectedAttrs } from "@/components/shop/pdp/VariationPicker";
import QuantityStepper from "@/components/shop/pdp/QuantityStepper";
import ProductInfoAccordion from "@/components/shop/pdp/ProductInfoAccordion";
import PdpAddToCartButton from "@/components/shop/pdp/PdpAddToCartButton";
import PdpStickyBar from "@/components/shop/pdp/PdpStickyBar";
import { getKeyFacts } from "@/components/shop/pdp/key-facts";
import { isFinalSaleProduct } from "@/lib/checkout/policy-consent";
import CostumeSizeGuide from "@/components/shop/pdp/CostumeSizeGuide";
import { guessSizeGroup, isCostumeSized } from "@/lib/costume-sizing";

import { Link } from "react-router-dom";
import SimilarProducts from "@/components/shop/pdp/SimilarProducts";
import PaymentBadges from "@/components/shop/pdp/PaymentBadges";
import SnapshotRow from "@/components/shop/SnapshotRow";
import { recordProductView, useRecentlyViewed } from "@/lib/product-memory";
import PdpSkeleton from "@/components/shop/pdp/PdpSkeleton";
import { getProductProfile } from "@/components/shop/pdp/derived";
import { toAirFillText } from "@/lib/woo/mylar";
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
  const { active: xmasOn } = useChristmasSeason();
  const { active: halloweenOnRaw } = useHalloweenSeason();
  // Seasonal (Christmas or Halloween) CTA layout flag.
  const halloweenOn = halloweenOnRaw || xmasOn;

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
  const purchaseRef = useRef<HTMLDivElement>(null);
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
  const isAir16 = inflationTier === "air_16_letter_number";
  const highlights = isAir16
    ? profile.highlights.map((h) => (/helium/i.test(h) ? "Air-filled only — 16\" letters & numbers don't float" : h))
    : profile.highlights;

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
        hasDeliveryException(product.slug) ||
        (isBouquetCategory && !(isMylar && inflation === "inflated")),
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


  // --- Purchase panel helpers (real data only) ---
  const isBalloonKind = profile.kind === "balloon" || profile.kind === "bouquet";
  const isFinalSale = isBalloonKind || profile.kind === "custom" || isFinalSaleProduct(product);
  const isLatexBag = isLatexBagProduct(product);
  const accordionProduct = isAir16
    ? {
        ...product,
        description: toAirFillText(product.description ?? ""),
        shortDescription: product.shortDescription ? toAirFillText(product.shortDescription) : product.shortDescription,
      }
    : product;
  const summaryText = (() => {
    const raw = (product.shortDescription ?? "").trim();
    if (!raw) return "";
    const text = isAir16 ? toAirFillText(raw) : raw;
    return text.length > 280 ? `${text.slice(0, 277).replace(/\s+\S*$/, "")}…` : text;
  })();
  const keyFacts = getKeyFacts(product, { hasOptions: hasRealVariations || isVirtualGroup });
  const fulfillmentLine = isCustomBouquet || isBouquetCategory
    ? "Scheduled local delivery or free in-store pickup"
    : isMylar
      ? inflation === "inflated"
        ? "Inflated balloons are local pickup only — shipping is not available."
        : inflation === "non_inflated"
          ? "Ships flat nationwide or free in-store pickup"
          : "Shipping is only available for non-inflated mylar balloons."
      : isLatexBag
        ? "Sold by the bag · ships flat (helium not included) or local pickup. No local delivery."
        : profile.fulfillment.tone === "pickup"
          ? "Local pickup only for this item"
          : "Ships nationwide or free in-store pickup";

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
            brand: { "@type": "Brand", name: detectBrand(product.name, (product as any).brand) },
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
              seller: { "@id": STORE_ID },
            },
          },
          STORE_SCHEMA,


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
      <main className="pb-[calc(9rem+env(safe-area-inset-bottom))] md:pb-24">
        <div className="mx-auto w-full max-w-[1400px] px-4 pt-3 sm:pt-4 md:px-6">
          <div className="text-[12.5px]">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Shop", href: "/shop" },
                ...(product.categoryLabel ? [{ label: product.categoryLabel, href: `/shop/${product.category}` }] : []),
                { label: product.name },
              ]}
            />
          </div>

          {/* Main product area: 48% photos / 52% purchase panel */}
          <div className="mt-5 grid gap-10 lg:mt-6 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:gap-14">
            {/* LEFT: contained gallery, stays in view while shopping */}
            <div className={`pdp-enter min-w-0 ${isCustomBouquet ? "lg:sticky lg:top-[calc(var(--header-height,180px)+20px)] lg:self-start" : ""}`}>
              {isCustomBouquet ? (
                <BouquetPreview
                  selection={steppedSelection}
                  fallbackImage={galleryImages[0] ?? null}
                  productName={product.name}
                  template={bouquetTemplate}
                  rule={useStepped ? bouquetRule : null}
                />
              ) : (
                <Gallery images={galleryImages} alt={product.name} />
              )}
              {!isCustomBouquet && (
                <section className="pdp-accordion mt-12 hidden lg:block">
                  <ProductInfoAccordion product={accordionProduct} summaryShown={!!summaryText} />
                  <div className="mt-8 rounded-2xl bg-secondary/60 px-6 py-6">
                    <h3 className="text-[18px] font-bold tracking-[-0.015em] text-foreground">Payment &amp; security</h3>
                    <div className="mt-4"><PaymentBadges /></div>
                    <p className="mt-4 text-[14px] leading-[1.7] text-muted-foreground">
                      Your payment is processed securely. We never store your card details.
                    </p>
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT: one clean purchase panel */}
            <div className="pdp-enter pdp-enter-delay flex min-w-0 flex-col lg:sticky lg:top-[calc(var(--header-height,180px)+20px)] lg:self-start">
              <header>
                {isCustomBouquet && (
                  <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Balloon bouquet</p>
                )}
                <h1 className="mt-2 text-[28px] font-bold leading-[1.1] tracking-[-0.025em] text-foreground sm:text-[34px] lg:text-[40px]">
                  {product.name}
                </h1>
                {!isCustomBouquet && (product.categoryLabel || activeSku) && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted-foreground">
                    {product.categoryLabel && (
                      <span>
                        Category:{" "}
                        <Link to={`/shop/${product.category}`} className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-foreground">
                          {product.categoryLabel}
                        </Link>
                      </span>
                    )}
                    {product.categoryLabel && activeSku && <span aria-hidden="true" className="h-3.5 w-px bg-border" />}
                    {activeSku && <span>SKU: <span className="text-foreground">{activeSku}</span></span>}
                  </p>
                )}
                {product.reviewCount > 0 && (
                  <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground">
                    <Stars rating={product.rating} size={13} />
                    {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
                  </a>
                )}
              </header>

              {/* Price + availability */}
              <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[28px] font-bold tabular-nums tracking-[-0.02em] text-foreground sm:text-[30px]">
                  ${effectivePrice.toFixed(2)}
                </span>
                {product.salePrice && (
                  <>
                    <span className="text-[16px] tabular-nums text-muted-foreground line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-sage">
                      Save {Math.round(((product.price - product.salePrice) / product.price) * 100)}%
                    </span>
                  </>
                )}
                {isMylar && inflation === "inflated" && inflationExtra > 0 && (
                  <span className="text-[13px] text-muted-foreground">
                    incl. ${inflationExtra.toFixed(2)} {isAir16 ? "air fill" : "inflation"}
                  </span>
                )}
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ring-4 ${activeInStock ? "bg-sage ring-sage/20" : "bg-destructive ring-destructive/15"}`}
                  />
                  <span className={`font-medium ${activeInStock ? "text-sage" : "text-destructive"}`}>
                    {!activeInStock
                      ? "Out of stock"
                      : displayedStockQty != null && displayedStockQty > 0 && displayedStockQty <= 5
                        ? `In stock · ${displayedStockQty} left`
                        : "In stock"}
                  </span>
                </span>
              </p>

              {/* Short summary + real product facts */}
              {!isCustomBouquet && summaryText && (
                <p className="mt-6 text-[15px] leading-[1.7] text-muted-foreground">{summaryText}</p>
              )}
              {!isCustomBouquet && keyFacts.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-medium text-foreground">
                  {keyFacts.slice(0, 4).map(([label, value]) => (
                    <li key={label} className="inline-flex items-center gap-2" title={label}>
                      <Check className="h-4 w-4 shrink-0" strokeWidth={2.25} />
                      {value}
                    </li>
                  ))}
                </ul>
              )}

              {/* Options */}
              {isVirtualGroup && product.virtualOptions && product.virtualOptions.length > 0 ? (
                <section className="mt-7">
                  <p className="text-[15px] font-semibold text-foreground">
                    {product.virtualOptions[0].optionType === "size" ? "Size" : "Option"}
                    {selectedVgOption && (
                      <span className="font-normal text-muted-foreground">: {selectedVgOption.optionLabel}</span>
                    )}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.virtualOptions.map((o) => {
                      const out = o.stockStatus === "outofstock";
                      const selected = vgOptionId === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          disabled={out}
                          aria-pressed={selected}
                          onClick={() => setVgOptionId(o.id)}
                          className={
                            "min-w-[56px] rounded-full border px-5 py-2.5 text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
                            (selected
                              ? "border-foreground bg-foreground text-background"
                              : out
                                ? "cursor-not-allowed border-border-subtle text-muted-foreground line-through"
                                : "border-border-subtle text-foreground hover:border-foreground")
                          }
                          title={o.sku ? `SKU ${o.sku}` : undefined}
                        >
                          {o.optionLabel}
                        </button>
                      );
                    })}
                  </div>
                </section>
              ) : isCustomBouquet ? (
                <section className="mt-7">
                  <ul className="space-y-2 text-[14px] text-foreground/80">
                    <li className="flex items-start gap-2.5">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                      <span>
                        <span className="font-medium text-foreground">Delivered fully inflated</span> on the date you
                        choose at checkout, or free in-store pickup.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ShoppingBasket className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                      <span>Transport bag included to keep your balloons photo-ready.</span>
                    </li>
                  </ul>
                  <div className="mt-6 space-y-3">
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
                      <p className="text-[13px] font-medium text-destructive">{customError}</p>
                    )}
                  </div>
                </section>
              ) : hasRealVariations ? (() => {
                // On mylar pages the inflation attribute is driven by the
                // InflationSelector below, so hide it from the generic picker.
                const pickerAttrs =
                  isMylar && wooInflationAttr
                    ? realAttributes.filter((a) => a.name !== wooInflationAttr.name)
                    : realAttributes;
                if (pickerAttrs.length === 0) return null;
                return (
                  <section className="mt-7 flex flex-col gap-3">
                    <VariationPicker
                      attributes={pickerAttrs}
                      variations={realVariations}
                      value={variantAttrs}
                      onChange={setVariantAttrs}
                    />
                    {allRequiredSelected && matchedVariation && !matchedVariation.inStock && (
                      <p className="text-[13px] font-medium text-destructive">This combination is out of stock.</p>
                    )}
                  </section>
                );
              })() : variationsLoading ? (
                <section className="mt-7">
                  <div className="h-10 w-48 animate-pulse rounded bg-muted" />
                </section>
              ) : profile.showVariants && product.variants && product.variants.length > 0 ? (
                <section className="mt-7">
                  <VariantSelector groups={product.variants} value={variants} onChange={setVariants} />
                </section>
              ) : null}

              {showCostumeSizeGuide && (
                <div className="mt-4">
                  <CostumeSizeGuide defaultGroup={costumeSizeGroup} />
                </div>
              )}

              {isMylar && !isCustomBouquet && (
                <section className="mt-7 flex flex-col gap-3">
                  <InflationSelector
                    value={inflation}
                    onChange={setInflation}
                    tier={inflationTier}
                    fee={inflationFee}
                  />
                  {inflation === "inflated" && <InflationAccessoryUpsell excludeProductId={product.id} />}
                </section>
              )}

              {/* Purchase */}
              {callToOrder ? (
                <div ref={purchaseRef} className="mt-6 flex flex-col gap-2 border-t border-border-subtle pt-6">
                  <a
                    href={CALL_TO_ORDER_PHONE_TEL}
                    className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-md bg-foreground px-6 text-[15px] font-medium text-background transition-colors hover:bg-foreground/90"
                  >
                    <Phone className="h-4 w-4" strokeWidth={2} />
                    Call to order: {CALL_TO_ORDER_PHONE_DISPLAY}
                  </a>
                  <p className="text-center text-[13px] text-muted-foreground">
                    This bouquet is built to order. Give us a call and we'll set it up for you.
                  </p>
                </div>
              ) : (
                <div ref={purchaseRef} className="mt-7">
                  <div className="flex items-stretch gap-3">
                    <QuantityStepper
                      value={qty}
                      onChange={setQty}
                      max={activeStockQty != null && activeStockQty > 0 ? activeStockQty : 99}
                    />
                    <div className="min-w-0 flex-1">
                      <PdpAddToCartButton
                        onAdd={handleAdd}
                        disabled={ctaDisabled || !activeInStock}
                        disabledLabel={!activeInStock && !ctaDisabled ? "Out of stock" : ctaLabel}
                        label={isCustomBouquet ? `Add bouquet to cart · $${(effectivePrice * qty).toFixed(2)}` : "Add to cart"}
                        className={isCustomBouquet ? undefined : "bg-muted font-semibold text-foreground hover:bg-muted/70"}
                        resetKey={`${variationId ?? ""}|${vgOptionId ?? ""}|${qty}|${inflation ?? ""}`}
                      />
                    </div>
                  </div>
                  {!ctaDisabled && activeInStock && (
                    <button
                      type="button"
                      onClick={() => {
                        const ok = handleAdd();
                        if (!ok) return;
                        closeCart();
                        navigate("/checkout");
                      }}
                      className="mt-3 inline-flex h-[52px] w-full items-center justify-center rounded-full bg-foreground text-[15px] font-semibold text-background transition-[transform,background-color] duration-200 hover:bg-foreground/85 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      Buy it now
                    </button>
                  )}
                </div>
              )}

              {/* Understated fulfillment + policy lines */}
              <ul className="mt-7 space-y-4 text-[15px] text-foreground">
                <li className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-5 w-5 shrink-0 text-foreground" strokeWidth={1.75} />
                  <span>{fulfillmentLine}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  {isFinalSale ? (
                    <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  ) : (
                    <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  )}
                  <span>
                    {isFinalSale
                      ? isBalloonKind
                        ? "All balloon sales are final. No returns, refunds, or exchanges."
                        : "Final sale: no returns or exchanges."
                      : "Returnable within 10 days."}
                  </span>
                </li>
              </ul>
              <div className="mt-7 flex items-center gap-4 rounded-2xl border border-border-subtle px-5 py-4">
                <MapPin className="h-5 w-5 shrink-0 text-foreground" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-foreground">Free pickup at 939 Oakfield Dr, Brandon</p>
                  <p className="text-[12.5px] text-muted-foreground">Usually ready in 24 hours</p>
                </div>
                <Link to="/contact" aria-label="Store details" className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle text-foreground transition-colors hover:bg-muted">
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              {!isCustomBouquet && <SimilarProducts product={product} count={3} variant="compact" />}
            </div>
          </div>

          {/* Description / Details / Shipping / Returns */}
          <section className={`pdp-accordion mt-16 md:mt-20 ${isCustomBouquet ? "" : "lg:hidden"}`}>
            <ProductInfoAccordion
              product={accordionProduct}
              summaryShown={!isCustomBouquet && !!summaryText}
            />
          </section>

          {/* Related */}
          <SimilarProducts product={product} count={4} />

          {/* Recently viewed on this device */}
          <SnapshotRow items={recentlyViewed} title="Recently viewed" />
        </div>
      </main>

      {!callToOrder && (
        <PdpStickyBar
          targetRef={purchaseRef}
          image={cartImage}
          name={product.name}
          price={`$${(effectivePrice * qty).toFixed(2)}`}
          showWhileBelow={isCustomBouquet}
          meta={
            isCustomBouquet && useStepped && bouquetRule
              ? (() => {
                  const { done, total } = steppedProgress(bouquetRule, steppedSelection);
                  return (
                    <span className="block text-[11px] tabular-nums text-muted-foreground">
                      {bouquetReady ? "Ready to add" : `Step ${Math.min(done + 1, total)} of ${total}`}
                    </span>
                  );
                })()
              : undefined
          }
        >
          <PdpAddToCartButton
            size="compact"
            onAdd={handleAdd}
            disabled={ctaDisabled || !activeInStock}
            disabledLabel={!activeInStock && !ctaDisabled ? "Out of stock" : mobileCtaLabel}
            resetKey={`${variationId ?? ""}|${vgOptionId ?? ""}|${qty}|${inflation ?? ""}`}
          />
        </PdpStickyBar>
      )}

      <Footer />
    </div>
  );
};

export default Product;