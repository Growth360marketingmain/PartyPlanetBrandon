import { deliveryWindowsFor } from "@/lib/delivery-windows";
import { isStoreClosed, nextOpenDate, HOLIDAY_CLOSURE_NOTICE } from "../../supabase/functions/_shared/storeClosures";
import { cartLineKey } from "@/lib/woo/cart-store";
import { imageFallbackUrl } from "@/lib/image-proxy";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as React from "react";
import { quotedDeliveryFee } from "../../supabase/functions/_shared/deliveryRules";
import { Link } from "react-router-dom";
import { z } from "zod";
import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Lock,
  CreditCard,
  Store,
  Truck,
  CalendarDays,
  Tag,
  Loader2,
  X,
  CheckCircle2,
  Package,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import {
  useCart,
  useFulfillment,
  useUpsellProducts,
  bouquetNeedsCustomization,
  mylarNeedsInflationChoice,
} from "@/lib/woo";
import CartUpsell from "@/components/cart/CartUpsell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { saveLastOrder } from "@/lib/woo/order-confirmation";
import ShippingRatesPicker, { type ShippoRate } from "@/components/checkout/ShippingRatesPicker";
import StripePaymentForm from "@/components/checkout/StripePaymentForm";
import PaymentTestModeBanner from "@/components/PaymentTestModeBanner";
import PolicyAgreement from "@/components/checkout/PolicyAgreement";
import { buildPolicyConsent, finalSaleItems } from "@/lib/checkout/policy-consent";
import { getStripeEnvironment, isPaymentsConfigured, type StripeEnv } from "@/lib/stripe";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";

const FORM_STORAGE_KEY = "pp-checkout-form-v1";
const CHECKOUT_SETUP_TIMEOUT_MS = 10_000;

class CheckoutSetupTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CheckoutSetupTimeoutError";
  }
}

function withCheckoutTimeout<T>(promise: Promise<T>, ms = CHECKOUT_SETUP_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new CheckoutSetupTimeoutError("Checkout setup timed out")),
      ms,
    );
    promise.then(
      (value) => { window.clearTimeout(timer); resolve(value); },
      (error) => { window.clearTimeout(timer); reject(error); },
    );
  });
}

const PICKUP_TIMES = [
  "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM",
  "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];

// Store hours by weekday (0 = Sunday). Pickup slots must start at or after
// `open` and at least one hour before `close` so staff can hand off the order.
// Sunday the shop opens at 11a and closes at 4p.
const STORE_HOURS: Record<number, { open: number; close: number }> = {
  0: { open: 11, close: 16 }, // Sunday 11a–4p
  1: { open: 10, close: 19 },
  2: { open: 10, close: 19 },
  3: { open: 10, close: 19 },
  4: { open: 10, close: 19 },
  5: { open: 10, close: 19 },
  6: { open: 10, close: 19 }, // Saturday 10a–7p
};

// Weekday for a plain "YYYY-MM-DD" string, free of timezone drift.
function weekdayForISO(dateISO: string): number {
  const [y, m, d] = dateISO.split("-").map(Number);
  if (!y || !m || !d) return new Date().getDay();
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function isPickupHourOpen(dateISO: string, hour: number): boolean {
  if (isStoreClosed(dateISO)) return false;
  const hours = STORE_HOURS[weekdayForISO(dateISO)] ?? { open: 10, close: 19 };
  return hour >= hours.open && hour <= hours.close - 1;
}

// Minimum hours between "now" and the earliest same-day pickup slot the
// shopper can pick — gives the store time to prep the order.
const PICKUP_LEAD_HOURS = 1;


// Returns { todayISO, currentHour } evaluated in the store's timezone
// (America/New_York — Brandon, FL). Using the browser's local time would
// let a shopper in another timezone book a slot that has already passed
// in Tampa.
function storeNow(): { todayISO: string; currentHour: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    todayISO: `${get("year")}-${get("month")}-${get("day")}`,
    // "24" can appear at midnight in some ICU builds — normalize to 0.
    currentHour: Number(get("hour")) % 24,
  };
}

// Parses a slot like "10:00 AM" / "1:00 PM" into a 24-hour number.
function parsePickupHour(label: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim());
  if (!m) return NaN;
  let h = Number(m[1]);
  const isPM = m[3].toUpperCase() === "PM";
  if (h === 12) h = 0;
  if (isPM) h += 12;
  return h;
}

// 2-hour delivery windows — values are 24h "HH:MM" start times sent to the backend.
const DELIVERY_WINDOWS: { value: string; label: string }[] = [
  { value: "09:00", label: "9:00 AM - 11:00 AM" },
  { value: "11:00", label: "11:00 AM - 1:00 PM" },
  { value: "13:00", label: "1:00 PM - 3:00 PM" },
  { value: "15:00", label: "3:00 PM - 5:00 PM" },
  { value: "17:00", label: "5:00 PM - 7:00 PM" },
];

// Today in the store's timezone (Brandon, FL), as "YYYY-MM-DD".
const todayISO = () => storeNow().todayISO;

// US phone — strip non-digits and require 10–15 digits.
const phoneSchema = z
  .string()
  .trim()
  .min(1, "Phone required")
  .refine((v) => {
    const digits = v.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }, "Enter a valid phone (10+ digits)");

const US_STATES = new Set([
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC",
]);

const baseContact = z.object({
  firstName: z.string().trim().min(1, "First name required").max(60),
  lastName: z.string().trim().min(1, "Last name required").max(60),
  email: z
    .string()
    .trim()
    .max(255, "Email too long")
    .email("Enter a valid email")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email"),
  phone: phoneSchema,
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

const shippingSchema = baseContact.extend({
  address1: z.string().trim().min(1, "Address required").max(120),
  address2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City required").max(60),
  state: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => US_STATES.has(v), "Use 2-letter state (e.g. FL)"),
  postcode: z.string().trim().regex(/^\d{5}$/, "5-digit ZIP"),
  deliveryDate: z.string().min(1, "Pick a delivery date"),
  deliveryTime: z.string().min(1, "Pick a delivery window"),
});

const pickupSchema = baseContact.extend({
  pickupDate: z.string().min(1, "Pick a date"),
  pickupTime: z.string().min(1, "Pick a time"),
});

// Ship-to-home: address required, but no delivery date/window.
const shipSchema = baseContact.extend({
  address1: z.string().trim().min(1, "Address required").max(120),
  address2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City required").max(60),
  state: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => US_STATES.has(v), "Use 2-letter state (e.g. FL)"),
  postcode: z.string().trim().regex(/^\d{5}$/, "5-digit ZIP"),
});

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postcode: string;
  pickupDate: string;
  pickupTime: string;
  deliveryDate: string;
  deliveryTime: string;
};

const initialForm = (zip: string): FormState => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  notes: "",
  address1: "",
  address2: "",
  city: "",
  state: "FL",
  postcode: zip || "",
  pickupDate: nextOpenDate(todayISO()),
  pickupTime: "",
  deliveryDate: nextOpenDate(todayISO()),
  deliveryTime: "",
});

const loadStoredForm = (zip: string): FormState => {
  if (typeof window === "undefined") return initialForm(zip);
  try {
    const raw = window.localStorage.getItem(FORM_STORAGE_KEY);
    if (!raw) return initialForm(zip);
    const parsed = JSON.parse(raw) as Partial<FormState>;
    const base = initialForm(zip);
    const restored = Object.fromEntries(
      Object.keys(base).map((key) => {
        const value = parsed[key as keyof FormState];
        return [key, typeof value === "string" ? value : base[key as keyof FormState]];
      }),
    ) as FormState;
    // A date saved on an earlier visit may now be in the past — move it to
    // today and clear its time so shoppers never see yesterday preselected.
    const today = todayISO();
    if (!restored.pickupDate || restored.pickupDate < today || isStoreClosed(restored.pickupDate)) {
      restored.pickupDate = nextOpenDate(restored.pickupDate && restored.pickupDate >= today ? restored.pickupDate : today);
      restored.pickupTime = "";
    }
    if (!restored.deliveryDate || restored.deliveryDate < today || isStoreClosed(restored.deliveryDate)) {
      restored.deliveryDate = nextOpenDate(restored.deliveryDate && restored.deliveryDate >= today ? restored.deliveryDate : today);
      restored.deliveryTime = "";
    }
    return restored;
  } catch {
    return initialForm(zip);
  }
};

type AppliedCoupon = {
  code: string;
  discount: number;
  discountType: "percent" | "fixed_cart" | "fixed_product";
  amount: number;
};

type DeliveryQuote = {
  miles: number;
  priceCents: number;
  quoteToken?: string;
  addressKey: string;
};

type DeliverySlot = { value: string; label: string; available: boolean };

type Reservation = {
  id: string;
  /** Server-issued proof that this browser created the hold. */
  token: string;
  windowLabel: string;
  deliveryDate: string;
  windowStart: string;
  addressKey: string;
  priceCents: number;
  miles: number;
};

const Checkout = () => {
  const { items, subtotal, count, updateQuantity, removeItem } = useCart();
  const { method, setMethod, zip } = useFulfillment();
  const upsells = useUpsellProducts(items, 6);
  const isPickup = method === "pickup";
  const isShip = method === "shipping";
  const isDelivery = method === "delivery";

  // Items that cannot ship: balloon bouquets (local only) and any inflated balloons.
  const hasNonShippable = items.some((i) => {
    if (i.eligibleForLocalDelivery === true) return true;
    return (i.customizations ?? []).some(
      (c) => c.key === "inflation" && /inflated/i.test(c.value) && !/non-?inflated/i.test(c.value),
    );
  });
  const shippingAllowed = items.length > 0 && !hasNonShippable;

  // Delivery is only available when the cart contains a bouquet.
  const hasBouquet = items.some((i) => i.eligibleForLocalDelivery === true);

  // Items that block checkout until the customer finishes configuring them.
  const unconfiguredBouquets = items.filter(bouquetNeedsCustomization);
  const unsetMylars = items.filter(mylarNeedsInflationChoice);
  const hasBlockingItems = unconfiguredBouquets.length > 0 || unsetMylars.length > 0;

  // If cart becomes non-shippable while "Ship to me" is selected, fall back to pickup.
  useEffect(() => {
    if (!shippingAllowed && method === "shipping") setMethod("pickup");
  }, [shippingAllowed, method, setMethod]);

  // If the last bouquet is removed while "delivery" is selected, fall back to pickup.
  useEffect(() => {
    if (!hasBouquet && method === "delivery") setMethod("pickup");
  }, [hasBouquet, method, setMethod]);

  const [form, setForm] = useState<FormState>(() => loadStoredForm(zip));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Return/final-sale policy consent — required before payment can start.
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [policyTouched, setPolicyTouched] = useState(false);
  const finalSaleLines = useMemo(() => finalSaleItems(items), [items]);

  // On-site Stripe payment state. Populated after `create-pending-order`
  // returns a Woo order id + Stripe Embedded Checkout client secret; when set,
  // the payment form takes over the summary column.
  const [paymentState, setPaymentState] = useState<{
    orderId: number;
    clientSecret: string;
    returnUrl: string;
    amountDisplay: string;
    environment: StripeEnv;
  } | null>(null);

  // Promo state
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);

  // Delivery quote + slot availability
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const quoteRequestId = useRef(0);
  // One id per checkout visit so retries/double-clicks reuse the same order.
  const lastReservationIdRef = useRef<string>("");
  const lastReservationTokenRef = useRef<string>("");
  const checkoutAttemptId = useRef(`ca_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`);
  const [slots, setSlots] = useState<DeliverySlot[]>(
    DELIVERY_WINDOWS.map((w) => ({ ...w, available: true })),
  );
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);

  // Live shipping rates (Shippo)
  const [shippingRates, setShippingRates] = useState<ShippoRate[]>([]);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [selectedRate, setSelectedRate] = useState<ShippoRate | null>(null);
  const [shippingAddressKey, setShippingAddressKey] = useState<string>("");

  // Woo tax preview (estimate before order is created)
  const [taxEstimate, setTaxEstimate] = useState(0);

  const addressKey = `${form.address1}|${form.address2}|${form.city}|${form.state}|${form.postcode}`;
  const quoteValid = !!quote && quote.addressKey === addressKey;
  // Invalidate selected shipping rate if address changes
  useEffect(() => {
    if (isShip && shippingAddressKey && shippingAddressKey !== addressKey) {
      setSelectedRate(null);
      setShippingRates([]);
    }
  }, [addressKey, isShip, shippingAddressKey]);

  // Invalidate the delivery reservation if any of its inputs changed.
  useEffect(() => {
    if (!reservation) return;
    if (
      reservation.addressKey !== addressKey ||
      reservation.deliveryDate !== form.deliveryDate ||
      reservation.windowStart !== form.deliveryTime ||
      !isDelivery
    ) {
      setReservation(null);
    }
  }, [reservation, addressKey, form.deliveryDate, form.deliveryTime, isDelivery]);

  // Persist form to localStorage on change
  useEffect(() => {
    try {
      window.localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(form));
    } catch {
      /* ignore */
    }
  }, [form]);

  // Recompute discount if subtotal changes after applying a percent coupon.
  // Functional update keeps us safe from stale-closure races.
  useEffect(() => {
    setCoupon((prev) => {
      if (!prev) return prev;
      if (prev.discountType === "percent") {
        const next = Math.min(Math.round(subtotal * prev.amount) / 100, subtotal);
        if (Math.abs(next - prev.discount) <= 0.005) return prev;
        return { ...prev, discount: next };
      }
      if (prev.discount > subtotal) return { ...prev, discount: subtotal };
      return prev;
    });
  }, [subtotal]);

  const fee =
    isDelivery
      ? quotedDeliveryFee(quote, addressKey)
      : isShip && selectedRate
        ? selectedRate.amount
        : 0;
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(0, subtotal - discount + fee + taxEstimate);

  // Debounced Woo tax preview based on current destination/subtotal/fee/discount.
  useEffect(() => {
    if (items.length === 0) { setTaxEstimate(0); return; }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        // Always show a tax estimate for every fulfillment method:
        //   - Pickup: tax is based on the store's Brandon, FL location.
        //   - Delivery / Shipping: tax follows the customer's address as
        //     soon as they enter it; before that, fall back to the store
        //     location so an estimate is always visible.
        const useStoreAddress =
          isPickup ||
          !/^\d{5}$/.test(form.postcode) ||
          !form.city.trim();
        const destPostcode = useStoreAddress ? "33511" : form.postcode;
        const destCity = useStoreAddress ? "Brandon" : form.city.trim();
        const destState = useStoreAddress
          ? "FL"
          : ((form.state || "FL").toUpperCase() || "FL");
        const { data } = await supabase.functions.invoke("woo-tax-preview", {
          body: {
            subtotal,
            discount,
            shipping: fee,
            destination: {
              country: "US",
              state: destState,
              postcode: destPostcode,
              city: destCity,
            },
          },
        });
        if (!cancelled) setTaxEstimate(Number((data as any)?.taxAmount) || 0);
      } catch {
        if (!cancelled) setTaxEstimate(0);
      }
    }, 250);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [
    subtotal,
    discount,
    fee,
    form.state,
    form.postcode,
    form.city,
    form.address1,
    form.address2,
    items.length,
    isPickup,
    method,
  ]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setSubmitError(null);
  };

  const canFetchShipping =
    !!form.address1.trim() &&
    !!form.city.trim() &&
    US_STATES.has(form.state.toUpperCase()) &&
    /^\d{5}$/.test(form.postcode);

  const fetchShippingRates = async () => {
    if (!canFetchShipping) {
      setShippingError("Enter your full address first.");
      return;
    }
    setShippingLoading(true);
    setShippingError(null);
    setShippingRates([]);
    setSelectedRate(null);
    try {
      const { data, error } = await supabase.functions.invoke("shipping-rates", {
        body: {
          items: items.map((i) => ({
            productId: i.productId,
            variationId: i.variationId,
            quantity: i.quantity,
          })),
          to: {
            name: `${form.firstName} ${form.lastName}`.trim() || "Customer",
            street1: form.address1,
            street2: form.address2 || undefined,
            city: form.city,
            state: form.state.toUpperCase(),
            zip: form.postcode,
            country: "US",
            phone: form.phone,
            email: form.email,
          },
        },
      });
      if (error) {
        setShippingError(error.message || "Could not retrieve shipping rates.");
        return;
      }
      const rates: ShippoRate[] = Array.isArray(data?.rates) ? data.rates : [];
      const sorted = rates
        .map((rate) => ({ ...rate, amount: Number(rate.amount) }))
        .filter((rate) => Number.isFinite(rate.amount) && rate.amount > 0)
        .sort((a, b) => a.amount - b.amount);
      setShippingRates(sorted);
      // Always default to the cheapest available rate, whatever the carrier.
      setSelectedRate(sorted[0] ?? null);
      setShippingAddressKey(addressKey);
      if (data?.error && rates.length === 0) setShippingError(data.error);
    } catch (e) {
      setShippingError(e instanceof Error ? e.message : "Could not retrieve shipping rates.");
    } finally {
      setShippingLoading(false);
    }
  };

  // Auto-fetch shipping rates when the address is complete (debounced),
  // so users don't have to click a button.
  useEffect(() => {
    if (!isShip) return;
    if (!canFetchShipping) return;
    if (shippingAddressKey === addressKey && shippingRates.length > 0) return;
    const handle = window.setTimeout(() => {
      fetchShippingRates();
    }, 600);
    return () => window.clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isShip, canFetchShipping, addressKey]);

  // The default-to-cheapest behavior is handled in fetchShippingRates when
  // a fresh set of rates is returned; we intentionally do NOT auto-revert the
  // user's choice here so buyers can pick a faster/upgraded option.

  // Auto-fetch delivery quote when address is complete + delivery method selected.
  const canQuoteDelivery =
    isDelivery &&
    form.address1.trim().length > 0 &&
    form.city.trim().length > 0 &&
    /^[A-Za-z]{2}$/.test(form.state.trim()) &&
    /^\d{5}$/.test(form.postcode);
  useEffect(() => {
    // Address changes invalidate any in-flight response before it can replace a newer quote.
    quoteRequestId.current += 1;
    setQuoteLoading(false);
    setQuoteError(null);
    if (!canQuoteDelivery) return;
    if (quote && quote.addressKey === addressKey) return;
    const handle = window.setTimeout(() => {
      getQuote();
    }, 600);
    return () => window.clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canQuoteDelivery, addressKey]);

  const getQuote = async () => {
    const requestId = ++quoteRequestId.current;
    setQuoteError(null);
    const street = form.address1.trim();
    if (!street || !form.city.trim() || !form.state.trim() || !/^\d{5}$/.test(form.postcode)) {
      setQuoteError("Fill in your address, city, state and ZIP first.");
      return;
    }
    // Apartment/unit details do not affect driving mileage and can confuse routing.
    const fullAddress = `${street}, ${form.city.trim()}, ${form.state.trim().toUpperCase()} ${form.postcode}`;
    setQuoteLoading(true);
    try {
      const { data, error } = await withCheckoutTimeout(supabase.functions.invoke("delivery-quote", {
        body: { address: fullAddress },
      }), 15000);
      if (requestId !== quoteRequestId.current) return;
      if (error || !data) {
        setQuoteError(data?.error ?? "Could not calculate delivery. Check your address and retry below.");
        setQuote(null);
        return;
      }
      if (!data.deliverable) {
        setQuoteError(data.error ?? "Address is outside our delivery area.");
        setQuote(null);
        return;
      }
      if (!Number.isFinite(data.miles) || !Number.isFinite(data.priceCents) || !data.quoteToken) {
        setQuoteError("Could not confirm the delivery price. Please retry below.");
        setQuote(null);
        return;
      }
      setQuote({ miles: data.miles, priceCents: data.priceCents, quoteToken: data.quoteToken, addressKey });
    } catch {
      if (requestId !== quoteRequestId.current) return;
      setQuoteError("Could not calculate delivery. Please try again.");
      setQuote(null);
    } finally {
      if (requestId === quoteRequestId.current) setQuoteLoading(false);
    }
  };

  // Refresh slot availability whenever the delivery date changes (and quote is valid).
  const loadSlots = useCallback(
    async (date: string, signal?: { cancelled: boolean }) => {
      const base = import.meta.env.VITE_SUPABASE_URL as string;
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 12000);
      try {
        // Plain GET (no custom headers) skips the browser's extra preflight call.
        const res = await fetch(`${base}/functions/v1/delivery-slots?date=${date}`, { signal: ctrl.signal });
        const data = await res.json();
        if (signal?.cancelled) return;
        if (Array.isArray(data?.slots)) {
          setSlots(
            data.slots.map((s: any) => ({
              value: s.start,
              label: s.label,
              available: !!s.available,
            })),
          );
          setForm((f) => {
            if (!f.deliveryTime) return f;
            const stillOk = data.slots.find(
              (s: any) => s.start === f.deliveryTime && s.available,
            );
            if (!stillOk) {
              // Slot got booked by someone else — drop selection + reservation.
              setReservation(null);
              toast({
                title: "Delivery window unavailable",
                description:
                  "That window was just booked by another customer. Please pick a different one.",
                variant: "destructive",
              });
              return { ...f, deliveryTime: "" };
            }
            return f;
          });
        }
      } catch {
        /* ignore */
      } finally {
        window.clearTimeout(timer);
      }
    },
    [],
  );

  useEffect(() => {
    if (isPickup || !quoteValid || !form.deliveryDate) return;
    const signal = { cancelled: false };
    setSlotsLoading(true);
    loadSlots(form.deliveryDate, signal).finally(() => {
      // Always clear the spinner — even if this effect run was superseded —
      // otherwise "Checking availability" spins forever and locks the windows.
      setSlotsLoading(false);
    });
    return () => {
      signal.cancelled = true;
      setSlotsLoading(false);
    };
  }, [form.deliveryDate, quoteValid, isPickup, loadSlots]);

  // Poll slot availability every 20s so windows reserved by other shoppers
  // disable without exposing booking rows (which contain PII) to the client.
  useEffect(() => {
    if (isPickup || !quoteValid || !form.deliveryDate) return;
    const interval = window.setInterval(() => {
      loadSlots(form.deliveryDate);
    }, 20000);
    return () => window.clearInterval(interval);
  }, [form.deliveryDate, quoteValid, isPickup, loadSlots]);

  // Same-day pickup: clear a selected pickup time if enough time has
  // passed that it now falls inside the store's prep lead window.
  // Re-check every minute so a shopper who idles past the cutoff sees
  // the selection drop instead of submitting an impossible time.
  useEffect(() => {
    if (!isPickup) return;
    const check = () => {
      if (!form.pickupTime) return;
      const slotHour = parsePickupHour(form.pickupTime);
      if (!Number.isFinite(slotHour)) return;
      // Outside the store's hours for that weekday (e.g. 10 AM on a Sunday).
      if (!isPickupHourOpen(form.pickupDate, slotHour)) {
        setForm((f) => ({ ...f, pickupTime: "" }));
        return;
      }
      const { todayISO: storeToday, currentHour } = storeNow();
      if (form.pickupDate !== storeToday) return;
      if (slotHour < currentHour + PICKUP_LEAD_HOURS) {
        setForm((f) => ({ ...f, pickupTime: "" }));
      }
    };
    check();
    const interval = window.setInterval(check, 60_000);
    return () => window.clearInterval(interval);
  }, [isPickup, form.pickupDate, form.pickupTime]);


  // Coupon handed over from a Facebook/Instagram Shop checkout link.
  const pendingCouponTried = useRef(false);
  useEffect(() => {
    if (pendingCouponTried.current || subtotal <= 0) return;
    let pending: string | null = null;
    try { pending = window.sessionStorage.getItem("pp-pending-coupon"); } catch { /* ignore */ }
    if (!pending) return;
    pendingCouponTried.current = true;
    try { window.sessionStorage.removeItem("pp-pending-coupon"); } catch { /* ignore */ }
    void applyCoupon(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const applyCoupon = async (override?: string) => {
    const code = (typeof override === "string" ? override : promoInput).trim();
    setPromoError(null);
    if (!code) {
      setPromoError("Enter a promo code");
      return;
    }
    setPromoLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("woo-validate-coupon", {
        body: { code, subtotal },
      });
      if (error) {
        setPromoError("Could not validate code");
        return;
      }
      if (!data?.valid) {
        setPromoError(data?.error ?? "Invalid promo code");
        return;
      }
      setCoupon({
        code: data.code,
        discount: data.discount,
        discountType: data.discount_type,
        amount: data.amount,
      });
      setPromoInput("");
    } catch {
      setPromoError("Could not validate code");
    } finally {
      setPromoLoading(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setPromoError(null);
  };

  const onSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    if (items.length === 0) return;
    setSubmitError(null);
    const unconfigured = items.filter(bouquetNeedsCustomization);
    if (unconfigured.length > 0) {
      setSubmitError(
        `Please customize your bouquet${unconfigured.length > 1 ? "s" : ""} before placing the order: ${unconfigured
          .map((i) => `"${i.name}"`)
          .join(", ")}`,
      );
      return;
    }
    const unsetMylar = items.filter(mylarNeedsInflationChoice);
    if (unsetMylar.length > 0) {
      setSubmitError(
        `Please choose Inflated or Non-inflated for: ${unsetMylar
          .map((i) => `"${i.name}"`)
          .join(", ")}. Open the product page to pick an option.`,
      );
      return;
    }
    if (!policyAccepted) {
      setPolicyTouched(true);
      setSubmitError("Please accept the return policy to continue.");
      requestAnimationFrame(() => {
        document
          .querySelector('[data-section="policy-agreement"]')
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }
    const schema = isPickup ? pickupSchema : isShip ? shipSchema : shippingSchema;
    const result = schema.safeParse(form);
    if (!result.success) {
      const next: Partial<Record<keyof FormState, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormState;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      // Scroll to first error
      requestAnimationFrame(() => {
        const firstKey = Object.keys(next)[0];
        if (firstKey) {
          document
            .querySelector(`[data-field="${firstKey}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
      return;
    }
    if (isStoreClosed(isDelivery ? form.deliveryDate : form.pickupDate)) {
      setSubmitError("We are closed on that date. Please choose our next open day. Online ordering is still available.");
      return;
    }
    if (isDelivery && !quoteValid) {
      setSubmitError("Please get a delivery quote for your address first.");
      return;
    }
    if (isShip && !selectedRate) {
      setSubmitError("Pick a shipping method to continue.");
      return;
    }
    if (isShip && shippingAddressKey !== addressKey) {
      setSubmitError("Your address changed — please get new shipping rates.");
      return;
    }
    setSubmitting(true);
    const reference = `PP-${Date.now().toString(36).toUpperCase()}`;
    const contact = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
    };
    const shipping =
      isPickup
        ? undefined
        : {
          address1: form.address1,
          address2: form.address2 || undefined,
          city: form.city,
          state: form.state,
          postcode: form.postcode,
        };
    const pickup = isPickup ? { date: form.pickupDate, time: form.pickupTime } : undefined;
    const windowLabel = deliveryWindowsFor(form.deliveryDate).find((w) => w.start === form.deliveryTime)?.label ?? form.deliveryTime;
    const delivery = isDelivery ? { date: form.deliveryDate, time: windowLabel } : undefined;
    const returnUrl = `${window.location.origin}/order-confirmation?ref=${encodeURIComponent(reference)}`;

    // Reserve the local-delivery slot first so we don't double-book.
    if (isDelivery && !reservation) {
      const { data: reserveData, error: reserveError } = await supabase.functions.invoke(
        "delivery-reserve",
        {
          body: {
            deliveryDate: form.deliveryDate,
            windowStart: form.deliveryTime,
            customerName: `${form.firstName} ${form.lastName}`.trim(),
            customerEmail: form.email,
            customerPhone: form.phone,
            address: `${form.address1}${form.address2 ? ` ${form.address2}` : ""}`,
            city: form.city,
            state: form.state,
            postalCode: form.postcode,
            distanceMiles: quote!.miles,
            priceCents: quote!.priceCents,
            notes: form.notes || undefined,
            replaceReservationId: lastReservationIdRef.current || undefined,
            replaceReservationToken: lastReservationTokenRef.current || undefined,
          },
        },
      );
      if (reserveError || (reserveData as any)?.error) {
        const msg = (reserveData as any)?.error ?? "We couldn't reserve that delivery slot. Please pick another window.";
        setSubmitError(msg);
        // Refresh availability so the taken slot disappears
        setSlots((prev) =>
          prev.map((s) => (s.value === form.deliveryTime ? { ...s, available: false } : s)),
        );
        setForm((f) => ({ ...f, deliveryTime: "" }));
        setSubmitting(false);
        return;
      }
      // Successful reservation — show confirmation step before payment.
      const id = String((reserveData as any)?.id ?? "");
      const holdToken = String((reserveData as any)?.holdToken ?? "");
      lastReservationIdRef.current = id;
      lastReservationTokenRef.current = holdToken;
      const label = String((reserveData as any)?.windowLabel ?? windowLabel);
      setReservation({
        id,
        token: holdToken,
        windowLabel: label,
        deliveryDate: form.deliveryDate,
        windowStart: form.deliveryTime,
        addressKey,
        priceCents: quote!.priceCents,
        miles: quote!.miles,
      });
      setSubmitting(false);
      requestAnimationFrame(() => {
        document
          .querySelector('[data-section="reservation-confirm"]')
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    saveLastOrder({
      reference,
      placedAt: new Date().toISOString(),
      fulfillment: method,
      contact,
      shipping,
      pickup,
      delivery,
      notes: form.notes || undefined,
      items: items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        image: i.image,
        variantSummary: i.variantSummary,
      })),
      subtotal,
      discount,
      couponCode: coupon?.code,
      fee,
      total,
    });

    try {
      if (!isPaymentsConfigured()) {
        setSubmitError("Payments aren't configured on this site yet. Please call the store at (813) 324-7325 to complete your order.");
        setSubmitting(false);
        return;
      }
      const environment = getStripeEnvironment();
      // Create the Woo order (pending) + Stripe PaymentIntent in one call.
      // Returns quickly now that stock validation runs in parallel.
      const { data, error } = await withCheckoutTimeout(
        supabase.functions.invoke("create-pending-order", {
          body: {
            items: items.map((i) => ({
              productId: i.productId,
              variationId: i.variationId,
              quantity: i.quantity,
              customizations: i.customizations,
            })),
            contact,
            shipping,
            fulfillment: method,
            pickup,
            delivery,
            couponCode: coupon?.code,
            deliveryFeeCents: isDelivery && quoteValid ? quote?.priceCents : 0,
            deliveryQuoteToken: isDelivery && quoteValid ? quote?.quoteToken : undefined,
            reservationId: isDelivery ? reservation?.id : undefined,
            reservationToken: isDelivery ? reservation?.token : undefined,
            shippingRate: isShip && selectedRate
              ? {
                  rateId: selectedRate.rateId,
                  carrier: selectedRate.carrier,
                  service: selectedRate.service,
                  amountCents: Math.round(selectedRate.amount * 100),
                  rateToken: selectedRate.rateToken,
                }
              : undefined,
            notes: form.notes || undefined,
            expectedTotalCents: Math.round(total * 100),
            expectedBreakdown: {
              subtotalCents: Math.round(subtotal * 100),
              discountCents: Math.round(discount * 100),
              taxCents: Math.round(taxEstimate * 100),
              feeCents: Math.round(fee * 100),
            },
            policyConsent: buildPolicyConsent(items),
            orderReference: reference,
            attemptId: checkoutAttemptId.current,
            payment: {
              environment,
              returnUrl: `${window.location.origin}/order-confirmation?ref=${encodeURIComponent(reference)}`,
            },
          },
        }),
        20_000,
      );
      if (error) {
        // Woo deleted a product that is still in this cart: drop it and explain.
        let detail: { error?: string; missingId?: number } | null = null;
        try { detail = await (error as { context?: Response }).context?.clone().json(); } catch { detail = null; }
        if (detail?.missingId) {
          items
            .filter((i) => String(i.productId) === String(detail!.missingId) || String(i.variationId ?? "") === String(detail!.missingId))
            .forEach((i) => removeItem(cartLineKey(i)));
          setSubmitError("One item in your cart is no longer sold, so we removed it. Please review your order and try again.");
          setSubmitting(false);
          return;
        }
        if (detail?.error) {
          setSubmitError(detail.error);
          setSubmitting(false);
          return;
        }
        throw error;
      }
      const payload = data as {
        orderId?: number;
        clientSecret?: string;
        returnUrl?: string;
        total?: number;
        environment?: StripeEnv | null;
        error?: string;
      } | null;
      if (!payload || payload.error) {
        setSubmitError(payload?.error ?? "We couldn't start payment. Please try again or call the store at (813) 324-7325.");
        setSubmitting(false);
        return;
      }
      if (!payload.orderId || !payload.clientSecret || !payload.returnUrl) {
        setSubmitError("Payment couldn't be initialized. Please try again or call the store at (813) 324-7325.");
        setSubmitting(false);
        return;
      }
      setPaymentState({
        orderId: Number(payload.orderId),
        clientSecret: payload.clientSecret,
        returnUrl: payload.returnUrl,
        amountDisplay: `$${Number(payload.total ?? total).toFixed(2)}`,
        environment: payload.environment ?? environment,
      });
      setSubmitting(false);
      requestAnimationFrame(() => {
        document
          .querySelector('[data-section="stripe-payment"]')
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    } catch (err) {
      console.error("[checkout] create-pending-order failed", err);
      setSubmitError(
        err instanceof CheckoutSetupTimeoutError
          ? "Setting up payment took too long. Please check your connection and try again — your card has not been charged."
          : err instanceof Error && err.message
            ? `We couldn't start payment: ${err.message}`
            : "We couldn't start payment. Please try again or call the store at (813) 324-7325.",
      );
      setSubmitting(false);
    }
  };

  const minDate = useMemo(() => todayISO(), []);

  return (
    <div className="min-h-dvh w-full bg-background">
      <PaymentTestModeBanner />
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1240px] px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <>
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
          />
          <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-5">
            <div>
              <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-foreground sm:text-[30px]">
                Checkout
              </h1>
              <p className="mt-1 text-[14px] text-muted-foreground">
                {items.length === 0 ? "Your next celebration starts here." : "Choose how to receive your order, then pay securely."}
              </p>
            </div>
            {items.length > 0 && (
              <Link to="/cart" className="inline-flex min-h-10 items-center gap-2 text-[13px] font-medium text-primary underline-offset-4 hover:underline">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to cart
              </Link>
            )}
          </div>

          {items.length === 0 ? (
            <section aria-labelledby="empty-checkout-title" className="mt-6 flex flex-col items-center rounded-xl border border-border-subtle bg-background px-5 py-12 text-center sm:py-16">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/5 text-primary">
                <ShoppingBag className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h2 id="empty-checkout-title" className="mt-5 text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px]">Let’s get your party started</h2>
              <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-muted-foreground">Add something you love to your cart, then come back here to choose pickup, delivery or shipping and complete your order.</p>
              <Button asChild className="mt-6 min-h-11 rounded-full px-7">
                <Link to="/shop">Shop party essentials <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link>
              </Button>
              <p className="mt-6 flex items-center gap-1.5 text-[12px] text-muted-foreground"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Secure payment at checkout</p>
            </section>
          ) : (
            <div
              className="mt-8 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]"
            >
              <div className="min-w-0 space-y-6">
                {paymentState && (
                  <section
                    data-section="stripe-payment"
                    className="rounded-xl border border-border-subtle bg-background p-5 sm:p-6"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">Complete your payment</h2>
                        <p className="mt-1 text-[12px] text-foreground/60">
                          Order #{paymentState.orderId} — paid securely on this page.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPaymentState(null)}
                        className="text-[12px] font-medium text-foreground/60 underline hover:text-foreground"
                      >
                        Edit order
                      </button>
                    </div>
                    <StripePaymentForm
                      clientSecret={paymentState.clientSecret}
                      amountDisplay={paymentState.amountDisplay}
                      returnUrl={paymentState.returnUrl}
                      orderId={paymentState.orderId}
                      environment={paymentState.environment}
                    />
                  </section>
                )}
                {hasBlockingItems && (
                  <section
                    role="alert"
                    aria-labelledby="checkout-blockers-title"
                    className="rounded-[12px] border border-amber-300 bg-amber-50 p-5 ring-1 ring-amber-200"
                  >
                    <h2
                      id="checkout-blockers-title"
                      className="text-[15px] font-bold text-amber-900"
                    >
                      Finish these items before checkout
                    </h2>
                    <p className="mt-1 text-[12.5px] text-amber-900/80">
                      Payment is disabled until every item below is fully configured.
                    </p>
                    {unconfiguredBouquets.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[12.5px] font-semibold text-amber-900">
                          Bouquets that need customization
                        </p>
                        <ul className="mt-2 space-y-2">
                          {unconfiguredBouquets.map((it) => (
                            <li
                              key={`blk-bq-${cartLineKey(it)}`}
                              className="flex items-center justify-between gap-3 rounded-md bg-white/70 px-3 py-2 text-[12.5px] text-amber-950 ring-1 ring-amber-200"
                            >
                              <span className="truncate">{it.name}</span>
                              <Link
                                to={`/product/${it.slug}`}
                                className="shrink-0 rounded-full bg-amber-900 px-3 py-1 text-[11.5px] font-semibold text-white hover:bg-amber-950"
                              >
                                Customize
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {unsetMylars.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[12.5px] font-semibold text-amber-900">
                          Mylar balloons that need an inflation choice
                        </p>
                        <ul className="mt-2 space-y-2">
                          {unsetMylars.map((it) => (
                            <li
                              key={`blk-my-${cartLineKey(it)}`}
                              className="flex items-center justify-between gap-3 rounded-md bg-white/70 px-3 py-2 text-[12.5px] text-amber-950 ring-1 ring-amber-200"
                            >
                              <span className="truncate">
                                {it.name} — pick <em>Inflated</em> or <em>Non-inflated</em>
                              </span>
                              <Link
                                to={`/product/${it.slug}`}
                                className="shrink-0 rounded-full bg-amber-900 px-3 py-1 text-[11.5px] font-semibold text-white hover:bg-amber-950"
                              >
                                Choose option
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </section>
                )}
                {/* Fulfillment method selector */}
                <section className="min-w-0 overflow-hidden rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                  <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">How do you want this?</h2>
                  <p className="mt-1 max-w-full text-[12.5px] leading-snug text-foreground/60">
                    Pickup is fastest. Local delivery is for balloon bouquets. Shipping uses live carrier rates.
                  </p>
                  <div className={cn("mt-4 grid gap-2",
                    shippingAllowed && hasBouquet ? "sm:grid-cols-3" :
                    shippingAllowed || hasBouquet ? "sm:grid-cols-2" : "sm:grid-cols-1"
                  )}>
                    {(([
                      { id: "pickup", label: "In-store pickup", sub: "939 Oakfield Dr, Brandon", Icon: Store },
                      { id: "delivery", label: "Local delivery", sub: "Balloon bouquets", Icon: Truck },
                      { id: "shipping", label: "Ship to me", sub: "Live carrier rates", Icon: Package },
                    ] as const).filter((o) =>
                      (o.id !== "shipping" || shippingAllowed) &&
                      (o.id !== "delivery" || hasBouquet)
                    )).map(({ id, label, sub, Icon }) => {
                      const active = method === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setMethod(id);
                            setSubmitError(null);
                          }}
                          className={cn(
                            "flex items-start gap-2 rounded-md border p-3 text-left transition-colors",
                            active
                              ? "border-foreground bg-secondary ring-1 ring-foreground"
                              : "border-border-subtle bg-card hover:border-foreground/40",
                          )}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <p className="text-[13px] font-semibold text-foreground">{label}</p>
                            <p className="text-[11.5px] text-foreground/60">{sub}</p>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {!shippingAllowed && (
                    <p className="mt-3 text-[12px] leading-snug text-foreground/65">
                      Your cart includes balloon bouquets or inflated balloons — these are <span className="font-semibold text-foreground">local pickup or delivery only</span> and can't be shipped.
                    </p>
                  )}
                </section>

                {/* Contact */}
                <section className="min-w-0 rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                  <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">Contact information</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field label="First name" error={errors.firstName} name="firstName">
                      <Input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" maxLength={60} />
                    </Field>
                    <Field label="Last name" error={errors.lastName} name="lastName">
                      <Input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" maxLength={60} />
                    </Field>
                    <Field label="Email" error={errors.email} name="email">
                      <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" maxLength={255} />
                    </Field>
                    <Field label="Phone" error={errors.phone} name="phone">
                      <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" maxLength={20} />
                    </Field>
                  </div>
                </section>

                {/* Address / Date sections per method */}
                {isPickup ? (
                  <DeliveryScheduleSection
                    title="Schedule your pickup"
                    subtitle="Choose a date and a pickup time at our Brandon store. Pickup times are unlimited up until closing."
                    dateLabel="Pickup date"
                    timeLabel="Pickup time"
                    scheduledLabel="Pickup set"
                    forceEnabled
                    quoteValid
                    slots={(() => {
                      const { todayISO: storeToday, currentHour } = storeNow();
                      const isSameDay = form.pickupDate === storeToday;
                      return PICKUP_TIMES.map((t) => {
                        const slotHour = parsePickupHour(t);
                        const openNow = isPickupHourOpen(form.pickupDate, slotHour);
                        const available =
                          openNow && (!isSameDay || slotHour >= currentHour + PICKUP_LEAD_HOURS);
                        return { value: t, label: t, available };
                      })
                        // Pickup is unlimited: only times already passed today or
                        // outside store hours are left out — nothing is ever "booked".
                        .filter((s) => s.available);

                    })()}
                    date={form.pickupDate}
                    time={form.pickupTime}
                    minDate={minDate}
                    dateError={errors.pickupDate}
                    timeError={errors.pickupTime}
                    onDate={(v) => set("pickupDate", v)}
                    onTime={(v) => set("pickupTime", v)}
                  />
                ) : isShip ? (
                  <>
                    <section className="min-w-0 rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                      <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">Shipping address</h2>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <Field label="Address" error={errors.address1} name="address1" className="sm:col-span-2">
                          <Input value={form.address1} onChange={(e) => set("address1", e.target.value)} autoComplete="address-line1" maxLength={120} />
                        </Field>
                        <Field label="Apt, suite (optional)" error={errors.address2} name="address2" className="sm:col-span-2">
                          <Input value={form.address2} onChange={(e) => set("address2", e.target.value)} autoComplete="address-line2" maxLength={120} />
                        </Field>
                        <Field label="City" error={errors.city} name="city">
                          <Input value={form.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" maxLength={60} />
                        </Field>
                        <Field label="State" error={errors.state} name="state">
                          <Input
                            value={form.state}
                            onChange={(e) => set("state", e.target.value.toUpperCase().slice(0, 2))}
                            autoComplete="address-level1"
                            maxLength={2}
                            placeholder="FL"
                          />
                        </Field>
                        <Field label="ZIP" error={errors.postcode} name="postcode">
                          <Input
                            inputMode="numeric"
                            value={form.postcode}
                            onChange={(e) => set("postcode", e.target.value.replace(/\D/g, "").slice(0, 5))}
                            autoComplete="postal-code"
                            maxLength={5}
                          />
                        </Field>
                      </div>
                    </section>

                    <section className="min-w-0 rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                      <h2 className="flex items-center gap-2 text-[15px] font-bold text-foreground">
                        <Truck className="h-4 w-4 text-foreground/60" /> Shipping method
                      </h2>
                      <p className="mt-1 mb-3 text-[12.5px] text-foreground/60">
                        Inflated balloons and bouquets can't be shipped — only flat mylars and bagged latex.
                      </p>
                      <ShippingRatesPicker
                        rates={shippingRates}
                        loading={shippingLoading}
                        error={shippingError}
                        selectedRateId={selectedRate?.rateId ?? null}
                        onSelect={setSelectedRate}
                        onFetch={fetchShippingRates}
                        canFetch={canFetchShipping}
                      />
                    </section>

                    <DeliveryScheduleSection
                      title="Preferred ship date"
                      subtitle="Optional — pick the date you'd like us to send it out. Transit time depends on the carrier."
                      dateLabel="Ship date"
                      scheduledLabel="Date set"
                      disabledHint=""
                      forceEnabled
                      showTime={false}
                      quoteValid
                      date={form.pickupDate}
                      minDate={minDate}
                      onDate={(v) => set("pickupDate", v)}
                    />
                  </>
                ) : (
                  <>
                    <section className="min-w-0 rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                      <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">Delivery address</h2>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <Field label="Address" error={errors.address1} name="address1" className="sm:col-span-2">
                          <Input value={form.address1} onChange={(e) => set("address1", e.target.value)} autoComplete="address-line1" maxLength={120} />
                        </Field>
                        <Field label="Apt, suite (optional)" error={errors.address2} name="address2" className="sm:col-span-2">
                          <Input value={form.address2} onChange={(e) => set("address2", e.target.value)} autoComplete="address-line2" maxLength={120} />
                        </Field>
                        <Field label="City" error={errors.city} name="city">
                          <Input value={form.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" maxLength={60} />
                        </Field>
                        <Field label="State" error={errors.state} name="state">
                          <Input
                            value={form.state}
                            onChange={(e) => set("state", e.target.value.toUpperCase().slice(0, 2))}
                            autoComplete="address-level1"
                            maxLength={2}
                            placeholder="FL"
                          />
                        </Field>
                        <Field label="ZIP" error={errors.postcode} name="postcode">
                          <Input
                            inputMode="numeric"
                            value={form.postcode}
                            onChange={(e) => set("postcode", e.target.value.replace(/\D/g, "").slice(0, 5))}
                            autoComplete="postal-code"
                            maxLength={5}
                          />
                        </Field>
                      </div>

                      <div className="mt-4 rounded-lg bg-secondary p-3">
                        {quoteValid && quote ? (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-[12.5px] font-semibold text-foreground">Delivery quote</p>
                              <p className="text-[12px] text-foreground/70">
                                {quote.miles.toFixed(1)} driving mi from our Brandon store ·{" "}
                                <span className="font-bold text-foreground">
                                  ${(quote.priceCents / 100).toFixed(2)} delivery fee
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={getQuote}
                              disabled={quoteLoading}
                              className="text-[12px] font-semibold text-foreground/70 underline-offset-2 hover:text-foreground hover:underline"
                            >
                              Recalculate
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[12.5px] text-foreground/70">
                              {quoteLoading
                                ? "Calculating delivery price…"
                                : quoteError
                                  ? "Delivery price not yet confirmed."
                                  : canQuoteDelivery
                                  ? "Calculating delivery price…"
                                  : "Enter your full address to see the delivery price."}
                            </p>
                            {(quoteLoading || (canQuoteDelivery && !quoteError)) && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-foreground/60" />
                            )}
                          </div>
                        )}
                        {quoteError && (
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <p role="alert" className="text-[11.5px] font-medium text-badge-red">{quoteError}</p>
                            <Button type="button" variant="outline" size="sm" onClick={getQuote} disabled={quoteLoading || !canQuoteDelivery}>
                              <Truck className="mr-1.5 h-3.5 w-3.5" /> Retry delivery quote
                            </Button>
                          </div>
                        )}
                      </div>
                    </section>

                    <DeliveryScheduleSection
                      quoteValid={quoteValid}
                      slotsLoading={slotsLoading}
                      slots={slots}
                      date={form.deliveryDate}
                      time={form.deliveryTime}
                      minDate={minDate}
                      dateError={errors.deliveryDate}
                      timeError={errors.deliveryTime}
                      onDate={(v) => set("deliveryDate", v)}
                      onTime={(v) => set("deliveryTime", v)}
                    />

                    {reservation && (
                      <section
                        data-section="reservation-confirm"
                        className="relative overflow-hidden rounded-xl border border-border-subtle bg-secondary/60 p-5 sm:p-6"
                      >
                        <div className="flex items-start gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                            <CheckCircle2 className="h-4.5 w-4.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">
                              Delivery window reserved
                            </h2>
                            <p className="mt-0.5 text-[12.5px] text-foreground/70">
                              We're holding this window for you. Complete payment next to confirm the order.
                            </p>
                            <dl className="mt-3 grid gap-1.5 text-[12.5px]">
                              <div className="flex justify-between gap-3">
                                <dt className="text-foreground/60">Date</dt>
                                <dd className="font-semibold text-foreground">
                                  {format(parseISO(reservation.deliveryDate), "EEE, MMM d, yyyy")}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-foreground/60">Window</dt>
                                <dd className="font-semibold text-foreground">{reservation.windowLabel}</dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-foreground/60">Distance</dt>
                                <dd className="font-semibold text-foreground">{reservation.miles.toFixed(1)} mi</dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-foreground/60">Delivery fee</dt>
                                <dd className="font-semibold text-foreground tabular-nums">
                                  ${(reservation.priceCents / 100).toFixed(2)}
                                </dd>
                              </div>
                            </dl>
                            <ul className="mt-3 grid gap-1 text-[11.5px] text-foreground/65">
                              <li>1. Continue to secure payment to confirm the order.</li>
                              <li>2. You'll get an email confirmation with your delivery details.</li>
                              <li>3. Our team will text you the morning of delivery with an ETA.</li>
                            </ul>
                            <button
                              type="button"
                              onClick={() => setReservation(null)}
                              className="mt-3 text-[12px] font-semibold text-foreground/70 underline-offset-2 hover:text-foreground hover:underline"
                            >
                              Change date or window
                            </button>
                          </div>
                        </div>
                      </section>
                    )}
                  </>
                )}

                {/* Notes */}
                <section className="min-w-0 rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                  <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">Order notes / gift message</h2>
                  <p className="mt-1 text-[12.5px] text-foreground/60">Optional — special instructions, gift note, etc.</p>
                  <textarea
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    rows={3}
                    maxLength={500}
                    className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder="e.g. Happy birthday Sara! Please ring the doorbell."
                  />
                </section>

                {upsells.length > 0 && (
                  <CartUpsell products={upsells} title="Last chance — add before you go" />
                )}
              </div>

              <aside className="min-w-0 space-y-4 lg:sticky lg:top-28 lg:self-start">
                <div className="min-w-0 rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                  <h2 className="text-[16px] font-bold text-foreground">Order summary</h2>
                  <ul className="mt-4 space-y-3 max-h-[320px] overflow-y-auto pr-1">
                    {items.map((i) => {
                      const atCap =
                        typeof i.maxStock === "number" && i.quantity >= i.maxStock;
                      return (
                        <li
                          key={`${cartLineKey(i)}`}
                          className="flex items-start gap-3"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                            <img
                              src={i.image}
 data-src={i.image}
 onError={(e) => { const el = e.currentTarget; const fb = imageFallbackUrl(el.dataset.src || ""); if (fb && el.src !== fb) el.src = fb; }}

                              alt={i.name}
                              loading="lazy"
                              className="h-full w-full object-contain p-2 mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="line-clamp-1 text-[13px] font-semibold text-foreground">
                                {i.name}
                              </p>
                              <span className="text-[13px] font-semibold tabular-nums">
                                ${(i.price * i.quantity).toFixed(2)}
                              </span>
                            </div>
                            {i.variantSummary && (
                              <p className="text-[11px] text-foreground/60">{i.variantSummary}</p>
                            )}
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <div className="inline-flex h-7 items-center rounded-full border border-border-subtle bg-card">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(cartLineKey(i), i.quantity - 1)
                                  }
                                  className="flex h-7 w-7 items-center justify-center rounded-l-full hover:bg-secondary"
                                  aria-label={`Decrease ${i.name}`}
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-6 select-none text-center text-[12px] font-semibold tabular-nums">
                                  {i.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(cartLineKey(i), i.quantity + 1)
                                  }
                                  disabled={atCap}
                                  aria-disabled={atCap}
                                  title={atCap ? `Only ${i.maxStock} available` : undefined}
                                  className="flex h-7 w-7 items-center justify-center rounded-r-full hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                                  aria-label={`Increase ${i.name}`}
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(cartLineKey(i))}
                                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11.5px] font-medium text-foreground/70 hover:bg-secondary hover:text-badge-red"
                                aria-label={`Remove ${i.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Promo code */}
                  <div className="mt-4 border-t border-border-subtle pt-4">
                    {coupon ? (
                      <div className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2">
                        <span className="flex items-center gap-2 text-[12.5px] font-semibold text-foreground">
                          <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                          {coupon.code.toUpperCase()} applied
                        </span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="rounded-full p-1 text-foreground/60 hover:bg-background hover:text-foreground"
                          aria-label="Remove promo"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-foreground/75">
                          <Tag className="h-3.5 w-3.5" /> Promo code
                        </Label>
                        <div className="flex gap-2">
                          <Input
                            value={promoInput}
                            onChange={(e) => {
                              setPromoInput(e.target.value);
                              setPromoError(null);
                            }}
                            placeholder="Enter code"
                            maxLength={40}
                            className="h-10"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                applyCoupon();
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => applyCoupon()}
                            disabled={promoLoading || !promoInput.trim()}
                            className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md bg-foreground px-4 text-[12.5px] font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {promoLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Apply"}
                          </button>
                        </div>
                        {promoError && (
                          <p className="mt-1.5 text-[11.5px] font-medium text-badge-red">{promoError}</p>
                        )}
                      </>
                    )}
                  </div>

                  <dl className="mt-4 space-y-2 border-t border-border-subtle pt-4 text-[13.5px]">
                    <div className="flex justify-between">
                      <dt className="text-foreground/70">Subtotal ({count})</dt>
                      <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-foreground/70">
                          Promo{coupon ? ` (${coupon.code})` : ""}
                        </dt>
                        <dd className="tabular-nums text-sage">-${discount.toFixed(2)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-foreground/70">{isPickup ? "Pickup" : isShip ? "Shipping" : "Delivery"}</dt>
                      <dd className="tabular-nums text-foreground/80">
                        {isPickup ? "Free" : isDelivery && !quoteValid ? (quoteLoading ? "Calculating…" : "Awaiting address quote") : fee === 0 ? "—" : `$${fee.toFixed(2)}`}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-foreground/70">
                        Tax <span className="text-[11px] text-foreground/50">(est.)</span>
                      </dt>
                      <dd className="tabular-nums text-foreground/80">
                        {taxEstimate > 0 ? `$${taxEstimate.toFixed(2)}` : "—"}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex items-baseline justify-between border-t border-border-subtle pt-3">
                    <span className="text-[14px] font-semibold text-foreground/80">Total</span>
                    <span className="text-[20px] font-bold tabular-nums">${total.toFixed(2)}</span>
                  </div>

                  <div data-section="policy-agreement" className="mt-4">
                    <PolicyAgreement
                      checked={policyAccepted}
                      onChange={(next) => {
                        setPolicyAccepted(next);
                        setPolicyTouched(true);
                        if (next) setSubmitError(null);
                      }}
                      finalSaleItems={finalSaleLines}
                      showError={policyTouched}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting || hasBlockingItems || !policyAccepted || !!paymentState}
                    className="mt-5 btn-base btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? "Preparing secure payment…"
                      : hasBlockingItems
                        ? "Finish item setup to continue"
                        : !policyAccepted
                        ? "Accept return policy to continue"
                        : paymentState
                        ? "Complete payment above"
                        : isDelivery && !reservation
                        ? "Reserve delivery window"
                        : "Continue to payment"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {submitError && (
                    <p className="mt-2 text-center text-[12px] font-medium text-badge-red">
                      {submitError}
                    </p>
                  )}
                  <Link
                    to="/cart"
                    className="mt-2 flex h-10 w-full items-center justify-center rounded-full text-[12.5px] font-medium text-foreground/65 hover:text-foreground"
                  >
                    Back to cart
                  </Link>

                  <ul className="mt-4 grid gap-1.5 text-[11.5px] text-foreground/60">
                    <li className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-foreground/60" /> Secure SSL checkout</li>
                    <li className="flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5 text-foreground/60" /> Card, Apple Pay & Google Pay accepted</li>
                  </ul>
                </div>
              </aside>
            </div>
          )}
          </>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Field = ({
  label,
  error,
  className,
  name,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  name?: string;
  children: React.ReactNode;
}) => (
  <FieldInner label={label} error={error} className={className} name={name}>{children}</FieldInner>
);

const FieldInner = ({ label, error, className, name, children }: {
  label: string; error?: string; className?: string; name?: string; children: React.ReactNode;
}) => {
  const autoId = React.useId();
  const id = `co-${name ?? "f"}-${autoId.replace(/:/g, "")}`;
  const errId = `${id}-err`;
  const child = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errId : undefined,
      })
    : children;
  return (
    <div className={cn("min-w-0", className)} data-field={name}>
      <Label htmlFor={id} className="mb-1.5 block text-[12px] font-semibold text-foreground/75">{label}</Label>
      {child}
      {error && <p id={errId} className="mt-1 text-[11.5px] font-medium text-badge-red">{error}</p>}
    </div>
  );
};

type DeliverySlotItem = { value: string; label: string; available: boolean };

const formatDayLabel = (iso: string): { day: string; date: string; weekday: string } => {
  // Parse as local date (avoid UTC shift from new Date("YYYY-MM-DD"))
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return {
    weekday: dt.toLocaleDateString(undefined, { weekday: "short" }),
    day: String(dt.getDate()),
    date: dt.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  };
};

const buildDateChips = (minIso: string, count = 5): string[] => {
  const [y, m, d] = minIso.split("-").map(Number);
  const start = new Date(y, (m ?? 1) - 1, d ?? 1);
  return Array.from({ length: count }, (_, i) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  });
};

const DeliveryScheduleSection = ({
  title = "Schedule your delivery",
  subtitle = "Choose a date and a 2-hour window. Booked windows are dimmed so we never double-book.",
  dateLabel = "Delivery date",
  timeLabel = "2-hour window",
  scheduledLabel = "Scheduled",
  disabledHint = "Enter your delivery address above to unlock available dates and windows.",
  forceEnabled = false,
  showTime = true,
  quoteValid,
  slotsLoading,
  slots,
  date,
  time,
  minDate,
  dateError,
  timeError,
  onDate,
  onTime,
}: {
  title?: string;
  subtitle?: string;
  dateLabel?: string;
  timeLabel?: string;
  scheduledLabel?: string;
  disabledHint?: string;
  forceEnabled?: boolean;
  showTime?: boolean;
  quoteValid: boolean;
  slotsLoading?: boolean;
  slots?: DeliverySlotItem[];
  date: string;
  time?: string;
  minDate: string;
  dateError?: string;
  timeError?: string;
  onDate: (v: string) => void;
  onTime?: (v: string) => void;
}) => {
  const dateChips = useMemo(() => buildDateChips(minDate, 5), [minDate]);
  const disabled = !forceEnabled && !quoteValid;
  const slotList = slots ?? [];

  return (
    <section
      className={cn(
        "relative min-w-0 overflow-hidden rounded-xl border border-border-subtle bg-background p-5 sm:p-6 transition",
        disabled && "opacity-70",
      )}
    >
      {/* soft top accent */}
      

      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em] text-foreground">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-foreground">
              <CalendarDays className="h-3.5 w-3.5" />
            </span>
            {title}
          </h2>
          <p className="mt-1 text-[12.5px] leading-snug text-foreground/60">{subtitle}</p>
        </div>
        {!disabled && date && (!showTime || time) && (
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[12px] font-medium text-foreground">
            <CheckCircle2 className="h-3 w-3" /> {scheduledLabel}
          </span>
        )}
      </div>

      {disabled && (
        <div className="mt-4 rounded-[10px] border border-dashed border-border-subtle bg-muted/40 px-3 py-2 text-[12px] font-medium text-foreground/65">
          {disabledHint}
        </div>
      )}

      {minDate <= "2027-01-02" && (
        <p role="note" className="mt-4 rounded-[10px] border border-border-subtle bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
          {HOLIDAY_CLOSURE_NOTICE}
        </p>
      )}

      {/* Date chips */}
      <div className="mt-5">
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
          <Label className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground/70">
            {dateLabel}
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                disabled={disabled}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-background px-3 py-1 text-[11px] font-semibold text-foreground/75 transition",
                  "hover:border-foreground/40 hover:text-foreground hover:shadow-sm",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <CalendarDays className="h-3 w-3" />
                {date ? format(parseISO(date), "MMM d, yyyy") : "Pick custom date"}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 pointer-events-auto" align="end">
              <Calendar
                mode="single"
                selected={date ? parseISO(date) : undefined}
                onSelect={(d) => {
                  if (!d) return;
                  const yy = d.getFullYear();
                  const mm = String(d.getMonth() + 1).padStart(2, "0");
                  const dd = String(d.getDate()).padStart(2, "0");
                  onDate(`${yy}-${mm}-${dd}`);
                }}
                disabled={(d) => {
                  const [y, m, day] = minDate.split("-").map(Number);
                  const min = new Date(y, (m ?? 1) - 1, day ?? 1);
                  min.setHours(0, 0, 0, 0);
                  return d < min || isStoreClosed(format(d, "yyyy-MM-dd"));
                }}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div
          role="radiogroup"
          aria-label={dateLabel}
          className="mt-2 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {dateChips.map((iso, i) => {
            const { weekday, day, date: long } = formatDayLabel(iso);
            const active = date === iso;
            const headline = i === 0 ? "Today" : i === 1 ? "Tomorrow" : weekday;
            return (
              <button
                key={iso}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={long}
                disabled={disabled || isStoreClosed(iso)}
                onClick={() => onDate(iso)}
                className={cn(
                  "group relative flex w-[78px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[12px] border bg-background py-2.5 text-center transition",
                  "hover:border-foreground/40",
                  active
                    ? "border-foreground bg-foreground text-background shadow-md ring-2 ring-foreground/10"
                    : "border-border-subtle text-foreground",
                  disabled && "cursor-not-allowed opacity-50 hover:border-border-subtle hover:shadow-none",
                )}
              >
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-[0.06em]",
                    active ? "text-background/70" : "text-foreground/70",
                  )}
                >
                  {isStoreClosed(iso) ? "Closed" : headline}
                </span>
                <span className="text-[20px] font-extrabold leading-none tabular-nums">{day}</span>
                <span
                  className={cn(
                    "text-[10.5px] font-medium",
                    active ? "text-background/70" : "text-foreground/70",
                  )}
                >
                  {long.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
        {dateError && <p className="mt-1.5 text-[11.5px] font-medium text-badge-red">{dateError}</p>}
        {!disabled && (
          <p className="mt-2.5 flex min-w-0 items-start gap-1.5 text-[12px] font-medium leading-snug text-foreground/60">
            <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground/60" />
            <span className="min-w-0 flex-1">
              Need a different date? Tap <span className="font-bold text-foreground/80">"Pick custom date"</span> above to choose any available day.
            </span>
          </p>
        )}
      </div>

      {showTime && onTime && (
      <div className="mt-5" data-field="deliveryTime">
        <div className="flex items-center justify-between">
          <Label className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground/70">
            {timeLabel}
          </Label>
          {slotsLoading && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground/60">
              <Loader2 className="h-3 w-3 animate-spin" /> Checking availability
            </span>
          )}
        </div>

        {!slotsLoading && slotList.length === 0 && !disabled && (
          <p className="mt-2 text-[12.5px] font-medium text-foreground/65">
            {isStoreClosed(date) ? "We are closed on this day. Please pick our next open day." : "No times left on this day — we're closing soon. Please pick another date."}
          </p>
        )}
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {slotList.map((s) => {
            const active = time === s.value;
            const booked = !s.available;
            return (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled || booked || (slotsLoading && !slotList.length)}
                onClick={() => onTime?.(s.value)}
                className={cn(
                  "group relative flex flex-col items-start gap-0.5 rounded-[10px] border bg-background px-3.5 py-3 text-left transition-colors",
                  "hover:border-foreground/40",
                  active && "border-foreground bg-foreground text-background hover:border-foreground",
                  booked && "cursor-not-allowed bg-muted/40 opacity-60 hover:border-border-subtle",
                  !active && !booked && "border-border-subtle text-foreground",
                )}
              >
                <span
                  className={cn(
                    "text-[12px] font-medium",
                    active ? "text-background/70" : "text-muted-foreground",
                  )}
                >
                  {booked ? "Booked" : "Available"}
                </span>
                <span className="text-[14px] font-semibold leading-tight tabular-nums">
                  {s.label}
                </span>
                {active && (
                  <CheckCircle2 className="absolute right-2 top-2 h-3.5 w-3.5 text-background" />
                )}
              </button>
            );
          })}
        </div>
        {!slotList.length && !slotsLoading && !disabled && (
          <p className="mt-2 text-[12px] text-foreground/60">
            Pick a date to see available windows.
          </p>
        )}
        {timeError && <p className="mt-1.5 text-[11.5px] font-medium text-badge-red">{timeError}</p>}
      </div>
      )}
    </section>
  );
};

export default Checkout;