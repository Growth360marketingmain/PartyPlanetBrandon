import { WOO_CHECKOUT_URL } from "./config";
import { supabase } from "@/integrations/supabase/client";
import type { CartItem } from "./types";
import type { FulfillmentMethod } from "./fulfillment-store";

export interface CheckoutHandoffOpts {
  fulfillment?: FulfillmentMethod;
  zip?: string;
  contact?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
  shipping?: {
    address1?: string;
    address2?: string;
    city?: string;
    state?: string;
    postcode?: string;
  };
  pickup?: {
    date?: string; // YYYY-MM-DD
    time?: string; // e.g. "10:00 AM"
  };
  delivery?: {
    date?: string; // YYYY-MM-DD
    time?: string; // e.g. "10:00 AM - 12:00 PM"
  };
  couponCode?: string;
  deliveryFeeCents?: number;
  shippingRate?: {
    rateId: string;
    carrier: string;
    service: string;
    amountCents: number;
  };
  returnPath?: string; // path on our site to send the customer back to
  notes?: string;
}

/**
 * Builds an external WooCommerce checkout URL handing off the cart line items.
 * Uses the standard `?add-to-cart=ID&quantity=N` query string Woo natively
 * understands. For multi-item handoff we encode a comma-separated list which
 * Woo's "Cart All In One For WooCommerce" plugin (or a small mu-plugin) can
 * parse — falls back to first item if you don't have that plugin installed.
 *
 * Optional fulfillment + zip are appended as query params so a small mu-plugin
 * can persist them as order meta (e.g. `_pp_fulfillment`, `_pp_delivery_zip`).
 */
export const buildWooCheckoutUrl = (
  items: CartItem[],
  opts: CheckoutHandoffOpts = {},
): string => {
  const base = WOO_CHECKOUT_URL;
  const url = new URL(base);
  if (items.length > 0) {
    // Prefer variation_id when present so Woo lands the customer on the correct
    // variant SKU/price. Falls back to the parent product id otherwise.
    const ids = items.map((i) => i.variationId || i.productId).join(",");
    const qtys = items.map((i) => i.quantity).join(",");
    url.searchParams.set("add-to-cart", ids);
    url.searchParams.set("quantity", qtys);
    // Also pass parent IDs explicitly for any plugin that expects them
    if (items.some((i) => i.variationId)) {
      url.searchParams.set(
        "variation_id",
        items.map((i) => i.variationId || "").join(","),
      );
    }
  }
  if (opts.fulfillment) url.searchParams.set("pp_fulfillment", opts.fulfillment);
  if (opts.zip) url.searchParams.set("pp_zip", opts.zip);
  const c = opts.contact;
  if (c?.firstName) url.searchParams.set("billing_first_name", c.firstName);
  if (c?.lastName) url.searchParams.set("billing_last_name", c.lastName);
  if (c?.email) url.searchParams.set("billing_email", c.email);
  if (c?.phone) url.searchParams.set("billing_phone", c.phone);
  const s = opts.shipping;
  if (s?.address1) url.searchParams.set("shipping_address_1", s.address1);
  if (s?.address2) url.searchParams.set("shipping_address_2", s.address2);
  if (s?.city) url.searchParams.set("shipping_city", s.city);
  if (s?.state) url.searchParams.set("shipping_state", s.state);
  if (s?.postcode) url.searchParams.set("shipping_postcode", s.postcode);
  if (opts.pickup?.date) url.searchParams.set("pp_pickup_date", opts.pickup.date);
  if (opts.pickup?.time) url.searchParams.set("pp_pickup_time", opts.pickup.time);
  if (opts.delivery?.date) url.searchParams.set("pp_delivery_date", opts.delivery.date);
  if (opts.delivery?.time) url.searchParams.set("pp_delivery_time", opts.delivery.time);
  if (typeof opts.deliveryFeeCents === "number" && opts.deliveryFeeCents > 0) {
    url.searchParams.set("pp_delivery_fee_cents", String(Math.round(opts.deliveryFeeCents)));
  }
  if (opts.shippingRate) {
    url.searchParams.set("pp_shippo_rate_id", opts.shippingRate.rateId);
    url.searchParams.set("pp_shipping_carrier", opts.shippingRate.carrier);
    url.searchParams.set("pp_shipping_service", opts.shippingRate.service);
    url.searchParams.set("pp_shipping_amount_cents", String(Math.round(opts.shippingRate.amountCents)));
  }
  if (opts.couponCode) url.searchParams.set("coupon_code", opts.couponCode);
  if (opts.returnPath) {
    try {
      const ret = new URL(opts.returnPath, window.location.origin).toString();
      url.searchParams.set("pp_return_url", ret);
    } catch {
      /* ignore */
    }
  }
  if (opts.notes) url.searchParams.set("order_comments", opts.notes);
  return url.toString();
};

/**
 * Build a checkout URL server-side using the live WooCommerce store URL stored
 * in backend secrets (WOO_STORE_URL). Falls back to the local builder if the
 * edge function is unreachable.
 */
export const resolveWooCheckoutUrl = async (
  items: CartItem[],
  opts: CheckoutHandoffOpts = {},
): Promise<string> => {
  try {
    const payload: Record<string, unknown> = {
      items: items.map((i) => ({
        productId: i.productId,
        variationId: i.variationId,
        quantity: i.quantity,
      })),
      fulfillment: opts.fulfillment,
      zip: opts.zip,
      contact: opts.contact,
      shipping: opts.shipping,
      pickup: opts.pickup,
      delivery: opts.delivery,
      couponCode: opts.couponCode,
      deliveryFeeCents: opts.deliveryFeeCents,
      shippingRate: opts.shippingRate,
      notes: opts.notes,
    };
    if (opts.returnPath) {
      try {
        payload.returnUrl = new URL(opts.returnPath, window.location.origin).toString();
      } catch {
        /* ignore */
      }
    }
    const { data, error } = await supabase.functions.invoke("woo-checkout-url", { body: payload });
    if (error) throw error;
    const url = (data as { url?: string } | null)?.url;
    if (url) return url;
  } catch (e) {
    console.warn("[checkout] falling back to local URL builder", e);
  }
  return buildWooCheckoutUrl(items, opts);
};