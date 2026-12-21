import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { isStoreClosed } from "../_shared/storeClosures.ts";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { wooJson } from "../_shared/woo.ts";
import { verifyDeliveryQuote } from "../_shared/deliveryToken.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { clientIp, consumeRateLimit } from "../_shared/rateLimit.ts";
import { deliveryAddressFromParts, deliveryAddressKey, resolvePaymentEnv } from "../_shared/deliveryRules.ts";
import { inflationTier, INFLATION_FEES, INFLATION_TIER_LABEL, isInflatedChoice, isMylarProduct } from "../_shared/inflationFee.ts";
import { bouquetAddonCents, TREATMENT_INCLUDED_IDS, type RuleOverride } from "../_shared/bouquetFees.ts";
import { attachHoldToOrder, HOLD_TOKEN_PURPOSE } from "../_shared/deliveryHolds.ts";
import { allowedTaxGapCents, computeSalesTax, normalizeTaxDestination } from "../_shared/salesTax.ts";
import { getTaxRatesCached } from "../_shared/taxRates.ts";
import { shippingAddressKey, shippingRateValue, signValue, verifyValue } from "../_shared/signedTokens.ts";

// Payment pages may only return shoppers to the store's own sites.
const RETURN_HOSTS = new Set([
  "partyplanetbrandon.com",
  "www.partyplanetbrandon.com",
  "partyplanetbrandon.lovable.app",
  "localhost",
]);
function isAllowedReturnUrl(raw: string) {
  try {
    const u = new URL(raw);
    if (u.username || u.password) return false;
    if (u.hostname === "localhost") return u.protocol === "http:" || u.protocol === "https:";
    if (u.protocol !== "https:") return false;
    return RETURN_HOSTS.has(u.hostname) ||
      /^id-preview--72b3d269-650a-4100-a3f4-44afbaa14b3c\.lovable\.app$/.test(u.hostname) ||
      /^72b3d269-650a-4100-a3f4-44afbaa14b3c\.lovableproject\.com$/.test(u.hostname);
  } catch {
    return false;
  }
}

type Line = {
  productId: string | number;
  variationId?: string | number;
  quantity: number;
  customizations?: Array<{ key?: string; label?: string; value?: string; priceDelta?: number }>;
};

type Body = {
  items: Line[];
  contact: { firstName: string; lastName: string; email: string; phone: string };
  shipping?: { address1: string; address2?: string; city: string; state: string; postcode: string };
  fulfillment: "pickup" | "delivery" | "shipping";
  pickup?: { date: string; time: string };
  delivery?: { date: string; time: string };
  couponCode?: string;
  deliveryFeeCents?: number;
  deliveryQuoteToken?: string;
  shippingRate?: {
    rateId: string;
    carrier: string;
    service: string;
    amountCents: number;
    rateToken?: string;
  };
  notes?: string;
  expectedTotalCents?: number;
  expectedBreakdown?: {
    subtotalCents?: number;
    discountCents?: number;
    taxCents?: number;
    feeCents?: number;
  };
  payment?: {
    environment: StripeEnv;
    returnUrl: string;
  };
  orderReference?: string;
  attemptId?: string;
  reservationId?: string;
  reservationToken?: string;
  policyConsent?: {
    accepted?: boolean;
    version?: string;
    text?: string;
    acceptedAt?: string;
    userAgent?: string;
    finalSaleItems?: Array<{ productId?: string; name?: string; quantity?: number }>;
  };
};

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function dollarsToCents(v: unknown): number {
  const n = typeof v === "string" ? parseFloat(v) : Number(v ?? 0);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function appendParam(url: string, key: string, value: string) {
  return `${url}${url.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

function appendCheckoutSessionPlaceholder(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}session_id={CHECKOUT_SESSION_ID}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    {
      // Cap how many orders/checkout sessions any one visitor can create.
      const rl = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      if (!(await consumeRateLimit(rl, "create-pending-order:ip", clientIp(req), 20, 3600))) {
        return json({ error: "Too many checkout attempts. Please wait a few minutes and try again." }, 429);
      }
    }
    const body = (await req.json()) as Body;
    const scheduledDate = body.fulfillment === "delivery" ? body.delivery?.date : body.pickup?.date;
    if (scheduledDate && isStoreClosed(scheduledDate)) {
      return json({ error: "We are closed on that date. Please choose our next open day for pickup, delivery or dispatch. You can still order online." }, 400);
    }
    const emailOk = typeof body?.contact?.email === "string" && /^[^\s@]{1,64}@[^\s@]{1,190}\.[A-Za-z]{2,}$/.test(body.contact.email.trim());
    if (body?.contact?.email && !emailOk) return json({ error: "Enter a valid email address" }, 400);
    if (!body?.items?.length) return json({ error: "Cart is empty" }, 400);
    if (!body.contact?.email) return json({ error: "Contact info required" }, 400);
    // Return/final-sale policy consent is mandatory — this is the dispute record.
    if (body.policyConsent?.accepted !== true) {
      return json({ error: "You must accept the return & refund policy before paying." }, 400);
    }
    const consent = {
      version: String(body.policyConsent.version ?? "unknown").slice(0, 60),
      text: String(body.policyConsent.text ?? "").slice(0, 2000),
      acceptedAt: (() => {
        const raw = String(body.policyConsent.acceptedAt ?? "");
        const d = raw ? new Date(raw) : new Date();
        return Number.isFinite(d.getTime()) ? d.toISOString() : new Date().toISOString();
      })(),
      userAgent: String(body.policyConsent.userAgent ?? "").slice(0, 400) || null,
      finalSaleItems: Array.isArray(body.policyConsent.finalSaleItems)
        ? body.policyConsent.finalSaleItems.slice(0, 100)
        : [],
    };

    if (body.payment && (typeof body.payment.returnUrl !== "string" || !isAllowedReturnUrl(body.payment.returnUrl))) {
      return json({ error: "Invalid payment return URL" }, 400);
    }

    // Shipping is charged only at a rate this server quoted for this address.
    let verifiedShipping: { rateId: string; carrier: string; service: string; amountCents: number } | null = null;
    if (body.fulfillment === "shipping" && body.shippingRate) {
      const r = body.shippingRate;
      const amountCents = Math.round(Number(r.amountCents));
      const addrKey = shippingAddressKey({
        street1: body.shipping?.address1, city: body.shipping?.city, state: body.shipping?.state, zip: body.shipping?.postcode,
      });
      const ok = typeof r.rateId === "string" && Number.isInteger(amountCents) && amountCents > 0 &&
        await verifyValue("shipping-rate", shippingRateValue(r.rateId, amountCents, String(r.carrier ?? ""), String(r.service ?? ""), addrKey), r.rateToken);
      if (!ok) return json({ error: "Your shipping rate expired. Please re-select a shipping option." }, 400);
      verifiedShipping = { rateId: r.rateId, carrier: String(r.carrier ?? ""), service: String(r.service ?? ""), amountCents };
    }
    if (body.fulfillment === "shipping" && !verifiedShipping) {
      return json({ error: "Please choose a shipping option." }, 400);
    }

    // A delivery hold can only be linked by the shopper who created it.
    const holdId = typeof body.reservationId === "string" ? body.reservationId : "";
    const holdVerified = body.fulfillment === "delivery" && /^[0-9a-f-]{36}$/i.test(holdId) &&
      await verifyValue(HOLD_TOKEN_PURPOSE, holdId, body.reservationToken);

    // Server owns the payment environment: the public site always charges live.
    const paymentEnv = body.payment ? resolvePaymentEnv(req.headers.get("origin"), body.payment.environment) : null;
    if (body.payment && !paymentEnv) return json({ error: "Invalid payment environment" }, 400);

    // Idempotency: a retried/double-clicked submit of the same cart returns the
    // same order + payment session instead of creating a duplicate.
    const sbIdem = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    let attemptKey: string | null = null;
    if (typeof body.attemptId === "string" && /^[A-Za-z0-9_-]{8,80}$/.test(body.attemptId)) {
      const fp = JSON.stringify([body.items, body.fulfillment, body.shipping ?? null, body.couponCode ?? null,
        body.deliveryQuoteToken ?? null, body.shippingRate?.rateId ?? null, body.expectedTotalCents ?? null, paymentEnv]);
      const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${body.attemptId}|${fp}`));
      attemptKey = Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
      const { data: prior } = await sbIdem.from("checkout_attempts").select("response, created_at").eq("attempt_key", attemptKey).maybeSingle();
      if (prior && Date.now() - new Date(prior.created_at).getTime() < 20 * 60 * 60 * 1000) {
        return json(prior.response);
      }
    }

    // Validate stock for every line in parallel — sequential Woo REST calls
    // were the main source of "checkout taking too long" timeouts (3-item
    // carts routinely spent 10-20s here before even creating the order).
    const stockChecks = await Promise.all(
      body.items.map(async (line) => {
        const qty = Math.max(1, Math.floor(Number(line.quantity ?? 1)));
        const id = line.variationId ? Number(line.variationId) : Number(line.productId);
        if (!Number.isFinite(id)) return { error: "Invalid product id", status: 400 };
        try {
          const path = line.variationId
            ? `/products/${line.productId}/variations/${line.variationId}`
            : `/products/${id}`;
          let p: any;
          try {
            p = await wooJson<any>(path);
          } catch (first) {
            if (/ 404:/.test(String((first as Error)?.message))) throw first;
            await new Promise((r) => setTimeout(r, 400));
            p = await wooJson<any>(path); // one retry for transient store hiccups
          }
          if (p.stock_status === "outofstock") {
            return { error: `"${p.name ?? "An item"}" is out of stock.`, status: 409 };
          }
          if (p.manage_stock && typeof p.stock_quantity === "number" && p.stock_quantity < qty) {
            return { error: `Only ${p.stock_quantity} of "${p.name ?? "an item"}" available.`, status: 409 };
          }
          // Mylar balloons must carry an inflation choice; inflated ones get a
          // server-computed helium fee.
          let parent = p;
          if (line.variationId) {
            try { parent = await wooJson<any>(`/products/${line.productId}`); } catch { parent = p; }
          }
          const slugs = (parent.categories ?? []).map((c: any) => String(c.slug ?? ""));
          const names = (parent.categories ?? []).map((c: any) => String(c.name ?? ""));
          const pname = String(parent.name ?? "");
          if (isMylarProduct(slugs, names, pname)) {
            const choice = (line.customizations ?? []).find((c) => /inflat/i.test(String(c?.key ?? c?.label ?? "")));
            if (!choice || !String(choice.value ?? "").trim()) {
              return { error: `Please choose Inflated or Non-inflated for "${pname}" before checkout.`, status: 400 };
            }
            if (isInflatedChoice(choice.value)) {
              // Match the PDP: variation size option first, else the product's
              // stored size_norm[0] (same source the product page reads).
              let sizeRaw: string | null = null;
              if (line.variationId) {
                const va = (p.attributes ?? []).find((a: any) => /size/i.test(String(a.name ?? "")));
                sizeRaw = va?.option ? String(va.option) : null;
              }
              if (!sizeRaw) {
                try {
                  const sbr = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
                  const { data } = await sbr.from("products").select("size_norm").eq("woo_id", Number(line.productId)).maybeSingle();
                  const sn = (data as any)?.size_norm;
                  if (Array.isArray(sn) && sn[0]) sizeRaw = String(sn[0]);
                } catch { /* fall back to name/category */ }
              }
              if (!sizeRaw) {
                const pa = (parent.attributes ?? []).find((a: any) => /size/i.test(String(a.name ?? "")));
                const opt = pa?.option ?? (Array.isArray(pa?.options) ? pa.options[0] : null);
                sizeRaw = opt ? String(opt) : null;
              }
              const tier = inflationTier(sizeRaw, pname, names);
              return { fee: { name: `Helium inflation — ${pname} (${INFLATION_TIER_LABEL[tier]}) x${qty}`, total: INFLATION_FEES[tier] * qty } };
            }
          }
          return null;
        } catch (e) {
          const msg = String((e as Error)?.message ?? e);
          console.error(`[create-pending-order] validate ${id} failed:`, msg.slice(0, 300));
          if (/ 404:/.test(msg) || /invalid_id|invalid_product/i.test(msg)) {
            return { error: "An item in your cart is no longer available. Please remove it and try again.", status: 409, missingId: id };
          }
          return { error: "We couldn't confirm stock for an item right now. Please try again in a moment.", status: 503 };
        }
      }),
    );
    const stockFail = stockChecks.find((r: any) => r && r.error) as any;
    if (stockFail) return json({ error: stockFail.error, missingId: stockFail.missingId }, stockFail.status);
    const inflationFees = stockChecks
      .filter((r: any) => r && r.fee)
      .map((r: any) => ({ name: r.fee.name, total: r.fee.total.toFixed(2), tax_status: "taxable" }));

    // Bouquet add-ons (transport bag, Hi-Float treatment) are priced here from
    // server-owned rules — never from the browser's displayed price.
    const bouquetLines = body.items.filter((l) =>
      Array.isArray(l.customizations) && l.customizations.some((c) => c?.key === "bag" || c?.key === "treatment"));
    if (bouquetLines.length) {
      const ids = [...new Set(bouquetLines.map((l) => Number(l.productId)))].filter((n) => !TREATMENT_INCLUDED_IDS.has(n));
      const { data: ruleRows } = ids.length
        ? await sbIdem.from("bouquet_rules").select("woo_product_id, bag_unit_price, treatment_per_balloon_price, treatment_flat_price").in("woo_product_id", ids)
        : { data: [] as any[] };
      const overrides = new Map<number, RuleOverride>((ruleRows ?? []).map((r: any) => [Number(r.woo_product_id), {
        bag_unit_price: r.bag_unit_price != null ? Number(r.bag_unit_price) : undefined,
        treatment_per_balloon_price: r.treatment_per_balloon_price != null ? Number(r.treatment_per_balloon_price) : undefined,
        treatment_flat_price: r.treatment_flat_price != null ? Number(r.treatment_flat_price) : undefined,
      }]));
      let bagCents = 0, treatCents = 0;
      for (const l of bouquetLines) {
        const qty = Math.max(1, Math.floor(Number(l.quantity ?? 1)));
        const f = bouquetAddonCents(Number(l.productId), l.customizations, overrides.get(Number(l.productId)));
        bagCents += f.bagCents * qty;
        treatCents += f.treatmentCents * qty;
      }
      if (bagCents > 0) inflationFees.push({ name: "Bouquet transport bag", total: (bagCents / 100).toFixed(2), tax_status: "taxable" });
      if (treatCents > 0) inflationFees.push({ name: "Hi-Float treatment", total: (treatCents / 100).toFixed(2), tax_status: "taxable" });
    }

    const isPickup = body.fulfillment === "pickup";
    const ship = body.shipping;
    // WooCommerce only calculates tax when the billing/shipping address
    // matches a configured tax rate. For pickup (and any missing address
    // fields), fall back to the store's Brandon, FL location so Woo still
    // applies sales tax — otherwise the created order comes back with $0
    // tax even though our preview showed the correct amount.
    const STORE_ADDR = {
      address_1: "939 Oakfield Dr",
      city: "Brandon",
      state: "FL",
      postcode: "33511",
    };
    const hasCustomerAddr =
      !!ship && /^\d{5}$/.test(String(ship.postcode ?? "")) && !!ship.city?.trim();
    const useStore = isPickup || !hasCustomerAddr;
    const billing = {
      first_name: body.contact.firstName,
      last_name: body.contact.lastName,
      email: body.contact.email,
      phone: body.contact.phone,
      address_1: useStore ? STORE_ADDR.address_1 : (ship?.address1 ?? ""),
      address_2: useStore ? "" : (ship?.address2 ?? ""),
      city: useStore ? STORE_ADDR.city : (ship?.city ?? ""),
      state: useStore ? STORE_ADDR.state : (ship?.state ?? ""),
      postcode: useStore ? STORE_ADDR.postcode : (ship?.postcode ?? ""),
      country: "US",
    };
    const shippingAddr = isPickup ? billing : { ...billing };

    const meta_data: Array<{ key: string; value: string }> = [
      { key: "pp_fulfillment", value: body.fulfillment },
      { key: "pp_policy_accepted", value: "yes" },
      { key: "pp_policy_accepted_at", value: consent.acceptedAt },
      { key: "pp_policy_version", value: consent.version },
      { key: "pp_policy_text", value: consent.text },
    ];
    if (body.pickup?.date) meta_data.push({ key: "pp_pickup_date", value: body.pickup.date });
    if (body.pickup?.time) meta_data.push({ key: "pp_pickup_time", value: body.pickup.time });
    if (body.delivery?.date) meta_data.push({ key: "pp_delivery_date", value: body.delivery.date });
    if (body.delivery?.time) meta_data.push({ key: "pp_delivery_time", value: body.delivery.time });
    if (verifiedShipping) {
      meta_data.push({ key: "pp_shippo_rate_id", value: verifiedShipping.rateId });
      meta_data.push({ key: "pp_shipping_carrier", value: verifiedShipping.carrier });
      meta_data.push({ key: "pp_shipping_service", value: verifiedShipping.service });
    }

    const shipping_lines: Array<{ method_id: string; method_title: string; total: string }> = [];
    let verifiedDeliveryCents = 0;
    if (body.fulfillment === "delivery") {
      const addrKey = deliveryAddressKey(deliveryAddressFromParts(body.shipping ?? {}));
      const v = await verifyDeliveryQuote(body.deliveryQuoteToken, addrKey);
      if (v === null || v !== Math.round(Number(body.deliveryFeeCents ?? 0))) {
        return new Response(JSON.stringify({ error: "Your delivery quote expired. Please re-enter your delivery address." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      verifiedDeliveryCents = v;
    }
    if (body.fulfillment === "delivery" && verifiedDeliveryCents > 0) {
      shipping_lines.push({
        method_id: "local_delivery",
        method_title: `Local delivery${body.delivery?.time ? ` (${body.delivery.time})` : ""}`,
        total: (verifiedDeliveryCents / 100).toFixed(2),
      });
    }
    if (verifiedShipping) {
      shipping_lines.push({
        method_id: "shippo",
        method_title: `${verifiedShipping.carrier} ${verifiedShipping.service}`.trim(),
        total: (verifiedShipping.amountCents / 100).toFixed(2),
      });
    }

    const orderPayload = {
      status: "pending",
      payment_method: "stripe",
      payment_method_title: "Credit Card (Stripe)",
      set_paid: false,
      billing,
      shipping: shippingAddr,
      customer_note: [
        `Return policy accepted ${consent.acceptedAt} (v${consent.version}).`,
        body.notes ?? "",
      ]
        .filter(Boolean)
        .join("\n\n"),
      line_items: body.items.map((l) => ({
        product_id: Number(l.productId),
        ...(l.variationId ? { variation_id: Number(l.variationId) } : {}),
        quantity: Math.max(1, Math.floor(Number(l.quantity ?? 1))),
        ...(Array.isArray(l.customizations) && l.customizations.length > 0
          ? {
              meta_data: l.customizations
                .filter((c) => c && (c.label || c.key) && c.value != null && String(c.value).length > 0)
                .map((c) => ({
                  key: String(c.label ?? c.key),
                  value: String(c.value),
                })),
            }
          : {}),
      })),
      shipping_lines,
      ...(inflationFees.length ? { fee_lines: inflationFees } : {}),
      coupon_lines: body.couponCode ? [{ code: body.couponCode }] : [],
      meta_data,
    };

    let order = await wooJson<any>("/orders", {
      method: "POST",
      body: JSON.stringify(orderPayload),
    });

    // Guard against WooCommerce recalculating the total DOWN (e.g. tax rules
    // dropping the sales tax we already showed the shopper). We must never
    // charge less than the total the customer confirmed at checkout —
    // otherwise the store loses money on every order. If Woo comes back
    // lower than the expected total, add a reconciling fee_line so the
    // Woo record matches what Stripe will charge.
    const expectedCents = Math.max(0, Math.floor(Number(body.expectedTotalCents ?? 0)));
    if (expectedCents > 0) {
      const wooCents = dollarsToCents(order.total);
      const diffCents = expectedCents - wooCents;
      adjust: if (diffCents >= 1) {
        // Explain, in the Woo order itself, exactly what this line covers so
        // staff never see an unexplained "Tax & fees adjustment".
        const bd = body.expectedBreakdown ?? {};
        const wooTaxCents = dollarsToCents(order.total_tax);
        const wooShipCents = dollarsToCents(order.shipping_total);
        const quotedTaxCents = Math.max(0, Math.floor(Number(bd.taxCents ?? 0)));
        const quotedFeeCents = Math.max(0, Math.floor(Number(bd.feeCents ?? 0)));
        const taxGap = Math.max(0, quotedTaxCents - wooTaxCents);
        const shipGap = Math.max(0, quotedFeeCents - wooShipCents);
        const parts: string[] = [];
        if (taxGap > 0) parts.push(`sales tax $${(taxGap / 100).toFixed(2)}`);
        if (shipGap > 0) {
          parts.push(
            `${body.fulfillment === "delivery" ? "local delivery" : "shipping"} $${(shipGap / 100).toFixed(2)}`,
          );
        }
        // Never let the client-supplied total inflate the charge beyond a
        // plausible tax gap (Florida max ~8.5% of the subtotal) plus rounding.
        const wooSubtotalCents = Math.max(0, wooCents - wooTaxCents - wooShipCents);
        const maxTaxGap = Math.ceil(wooSubtotalCents * 0.085);
        // The tax being added back must also match what the store's own tax
        // table gives for this order — the browser's tax figure is never
        // trusted on its own. If the rates can't be read, add nothing.
        let allowedGap = 0;
        try {
          const dest = normalizeTaxDestination(billing);
          const t = computeSalesTax(await getTaxRatesCached(dest.country), dest, wooSubtotalCents / 100, wooShipCents / 100);
          allowedGap = allowedTaxGapCents((t.taxOnItems + t.taxOnShipping) * 100, wooTaxCents);
        } catch (e) {
          console.error("[create-pending-order] tax check failed", e instanceof Error ? e.message : "error");
        }
        if (shipGap > 0 || taxGap > maxTaxGap || taxGap > allowedGap + 2 || diffCents > taxGap + 2) {
          console.warn("[create-pending-order] rejected implausible checkout adjustment", { orderId: order.id, diffCents });
          break adjust;
        }
        const remainder = diffCents - taxGap - shipGap;
        if (remainder >= 1) parts.push(`rounding $${(remainder / 100).toFixed(2)}`);
        const feeName = parts.length
          ? `Checkout adjustment — ${parts.join(" + ")} (charged at checkout, not calculated by Woo)`
          : "Checkout adjustment — difference between the total the customer was charged and Woo's recalculated total";
        const explanation = [
          `Customer was charged $${(expectedCents / 100).toFixed(2)} at checkout.`,
          `Woo recalculated $${(wooCents / 100).toFixed(2)}.`,
          `This fee line adds the $${(diffCents / 100).toFixed(2)} difference so Woo matches Stripe.`,
          `Checkout quote — subtotal $${((bd.subtotalCents ?? 0) / 100).toFixed(2)}, discount $${((bd.discountCents ?? 0) / 100).toFixed(2)}, tax $${(quotedTaxCents / 100).toFixed(2)}, shipping/delivery $${(quotedFeeCents / 100).toFixed(2)}.`,
          `Woo returned — tax $${(wooTaxCents / 100).toFixed(2)}, shipping $${(wooShipCents / 100).toFixed(2)}.`,
        ].join(" ");
        try {
          order = await wooJson<any>(`/orders/${order.id}`, {
            method: "PUT",
            body: JSON.stringify({
              fee_lines: [
                {
                  name: feeName,
                  total: (diffCents / 100).toFixed(2),
                  tax_status: "none",
                  meta_data: [
                    { key: "What this covers", value: explanation },
                    { key: "Uncollected sales tax", value: `$${(taxGap / 100).toFixed(2)}` },
                    { key: "Uncollected shipping/delivery", value: `$${(shipGap / 100).toFixed(2)}` },
                  ],
                },
              ],
              meta_data: [
                { key: "_pp_adjustment_reason", value: explanation },
                { key: "_pp_adjustment_cents", value: String(diffCents) },
                { key: "_pp_checkout_total_cents", value: String(expectedCents) },
              ],
            }),
          });
        } catch (e) {
          console.error("[create-pending-order] fee reconciliation failed", e);
        }
      }
    }

    // Mirror the order locally so the storefront can show it immediately
    // (webhooks will keep it in sync afterwards).
    try {
      const sb = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      await sb.from("orders").upsert({
        woo_order_id: Number(order.id),
        order_number: String(order.number ?? order.id),
        status: String(order.status ?? "pending"),
        fulfillment: body.fulfillment,
        email: order.billing?.email ?? body.contact.email,
        customer_name: `${body.contact.firstName} ${body.contact.lastName}`.trim() || null,
        currency: String(order.currency ?? "USD"),
        subtotal: Number(order.total ?? 0) - Number(order.total_tax ?? 0) - Number(order.shipping_total ?? 0) + Number(order.discount_total ?? 0),
        discount_total: Number(order.discount_total ?? 0),
        shipping_total: Number(order.shipping_total ?? 0),
        tax_total: Number(order.total_tax ?? 0),
        total: Number(order.total ?? 0),
        meta: { line_items: order.line_items ?? [], shipping_lines: order.shipping_lines ?? [] },
      }, { onConflict: "woo_order_id" });

      await sb.from("checkout_policy_consents").insert({
        woo_order_id: Number(order.id),
        order_reference: body.orderReference ?? String(order.number ?? order.id),
        email: order.billing?.email ?? body.contact.email,
        customer_name: `${body.contact.firstName} ${body.contact.lastName}`.trim() || null,
        policy_version: consent.version,
        agreement_text: consent.text,
        accepted_at: consent.acceptedAt,
        final_sale_items: consent.finalSaleItems,
        user_agent: consent.userAgent,
      });
    } catch (e) {
      console.error("[create-pending-order] local mirror failed", e);
    }

    // Keep the shopper's delivery window held while they pay, tied to this order.
    if (holdVerified) {
      try { await attachHoldToOrder(sbIdem, holdId, order.id, body.contact.email); }
      catch (e) { console.error("[create-pending-order] hold link failed", e); }
    }

    let paymentClientSecret: string | null = null;
    let paymentReturnUrl: string | null = null;

    if (body.payment) {

      const orderNumber = String(order.number ?? order.id);
      const amount = dollarsToCents(order.total);
      if (amount < 50) return json({ error: "Order total too low for payment" }, 400);

      // The return link carries this order's access token, so only the
      // browser that placed the order can ask for its payment status.
      const returnUrlWithOrder = appendCheckoutSessionPlaceholder(
        appendParam(
          appendParam(
            appendParam(body.payment.returnUrl, "woo", String(order.id)),
            "env",
            paymentEnv!,
          ),
          "ot",
          await signValue("order-access", String(order.id), 7 * 24 * 60 * 60 * 1000),
        ),
      );
      const stripe = createStripeClient(paymentEnv!);
      const orderDescription = `Party Planet order #${orderNumber}`;
      const paymentMetadata = {
        woo_order_id: String(order.id),
        order_number: orderNumber,
        fulfillment: body.fulfillment,
      };
      const session = await stripe.checkout.sessions.create({
        line_items: [
          {
            price_data: {
              currency: String(order.currency ?? "USD").toLowerCase(),
              product_data: { name: orderDescription },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        ui_mode: "embedded_page",
        // Card only — Apple Pay & Google Pay are wallet variants of `card`
        // and surface automatically on supported browsers/devices. This
        // hides Link, Cash App, Klarna, Afterpay, ACH, etc.
        payment_method_types: ["card"],
        return_url: returnUrlWithOrder,
        ...(body.contact.email && { customer_email: body.contact.email }),
        payment_intent_data: {
          description: orderDescription,
          ...(body.contact.email && { receipt_email: body.contact.email }),
          metadata: paymentMetadata,
        },
        metadata: {
          ...paymentMetadata,
          checkout_source: "lovable_frontend",
        },
      } as any);

      paymentClientSecret = session.client_secret ?? null;
      paymentReturnUrl = returnUrlWithOrder;
    }

    const responsePayload = {
      orderId: order.id,
      orderNumber: order.number ?? String(order.id),
      total: Number(order.total ?? 0),
      currency: (order.currency ?? "USD").toLowerCase(),
      subtotal: Number(order.subtotal ?? order.total ?? 0),
      discountTotal: Number(order.discount_total ?? 0),
      shippingTotal: Number(order.shipping_total ?? 0),
      taxTotal: Number(order.total_tax ?? 0),
      clientSecret: paymentClientSecret,
      returnUrl: paymentReturnUrl,
      environment: paymentEnv,
      // Lets this browser report payment problems for its own order only.
      orderToken: await signValue("order-access", String(order.id), 7 * 24 * 60 * 60 * 1000),
    };
    if (attemptKey && paymentClientSecret) {
      const { error: idemErr } = await sbIdem.from("checkout_attempts").insert({
        attempt_key: attemptKey, woo_order_id: Number(order.id), response: responsePayload,
      });
      if (idemErr) console.error("[create-pending-order] attempt record failed", idemErr);
    }
    return json(responsePayload);
  } catch (e) {
    console.error("[create-pending-order]", e);
    return json({ error: e instanceof Error ? e.message : "Could not create order" }, 500);
  }
});