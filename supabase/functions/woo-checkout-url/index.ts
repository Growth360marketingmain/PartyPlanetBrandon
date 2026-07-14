import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

type CartLine = {
  productId?: string | number;
  variationId?: string | number;
  quantity?: string | number;
};

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function storeCheckoutUrl() {
  const raw = (Deno.env.get("WOO_STORE_URL") ?? "").trim();
  if (!raw) throw new Error("Checkout is not configured");
  const url = new URL(raw);
  // Route to /cart instead of /checkout: Woo's `add-to-cart` query handler
  // runs on the cart page and populates the session before the customer
  // proceeds. Hitting /checkout directly with an unpopulated cart causes
  // Woo to redirect to an empty cart page.
  return new URL("/cart/", `${url.protocol}//${url.host}`);
}

function addIfPresent(url: URL, key: string, value: unknown) {
  if (typeof value !== "string") return;
  const trimmed = value.trim();
  if (trimmed) url.searchParams.set(key, trimmed);
}

function addNumberIfPositive(url: URL, key: string, value: unknown) {
  const n = Number(value ?? 0);
  if (Number.isFinite(n) && n > 0) url.searchParams.set(key, String(Math.round(n)));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") return json({ error: "Invalid request" }, 400);

    const items = Array.isArray(body.items) ? body.items as CartLine[] : [];
    const cleanItems = items
      .map((item) => {
        const id = String(item.variationId || item.productId || "").trim();
        const qty = Math.max(1, Math.floor(Number(item.quantity ?? 1)));
        return id && Number.isFinite(qty) ? { id, qty, variationId: item.variationId ? String(item.variationId) : "" } : null;
      })
      .filter((item): item is { id: string; qty: number; variationId: string } => item !== null)
      .slice(0, 50);

    if (cleanItems.length === 0) return json({ error: "Cart is empty" }, 400);

    const url = storeCheckoutUrl();
    url.searchParams.set("add-to-cart", cleanItems.map((i) => i.id).join(","));
    url.searchParams.set("quantity", cleanItems.map((i) => i.qty).join(","));
    if (cleanItems.some((i) => i.variationId)) {
      url.searchParams.set("variation_id", cleanItems.map((i) => i.variationId).join(","));
    }

    addIfPresent(url, "pp_fulfillment", body.fulfillment);
    addIfPresent(url, "pp_zip", body.zip);
    addIfPresent(url, "billing_first_name", body.contact && (body.contact as Record<string, unknown>).firstName);
    addIfPresent(url, "billing_last_name", body.contact && (body.contact as Record<string, unknown>).lastName);
    addIfPresent(url, "billing_email", body.contact && (body.contact as Record<string, unknown>).email);
    addIfPresent(url, "billing_phone", body.contact && (body.contact as Record<string, unknown>).phone);
    addIfPresent(url, "shipping_address_1", body.shipping && (body.shipping as Record<string, unknown>).address1);
    addIfPresent(url, "shipping_address_2", body.shipping && (body.shipping as Record<string, unknown>).address2);
    addIfPresent(url, "shipping_city", body.shipping && (body.shipping as Record<string, unknown>).city);
    addIfPresent(url, "shipping_state", body.shipping && (body.shipping as Record<string, unknown>).state);
    addIfPresent(url, "shipping_postcode", body.shipping && (body.shipping as Record<string, unknown>).postcode);
    addIfPresent(url, "pp_pickup_date", body.pickup && (body.pickup as Record<string, unknown>).date);
    addIfPresent(url, "pp_pickup_time", body.pickup && (body.pickup as Record<string, unknown>).time);
    addIfPresent(url, "pp_delivery_date", body.delivery && (body.delivery as Record<string, unknown>).date);
    addIfPresent(url, "pp_delivery_time", body.delivery && (body.delivery as Record<string, unknown>).time);
    addNumberIfPositive(url, "pp_delivery_fee_cents", body.deliveryFeeCents);
    if (body.shippingRate && typeof body.shippingRate === "object") {
      const rate = body.shippingRate as Record<string, unknown>;
      addIfPresent(url, "pp_shippo_rate_id", rate.rateId);
      addIfPresent(url, "pp_shipping_carrier", rate.carrier);
      addIfPresent(url, "pp_shipping_service", rate.service);
      addNumberIfPositive(url, "pp_shipping_amount_cents", rate.amountCents);
    }
    addIfPresent(url, "coupon_code", body.couponCode);
    addIfPresent(url, "order_comments", body.notes);

    if (typeof body.returnUrl === "string") {
      try {
        const ret = new URL(body.returnUrl);
        if (ret.protocol === "http:" || ret.protocol === "https:") {
          url.searchParams.set("pp_return_url", ret.toString());
        }
      } catch {
        /* ignore invalid return URL */
      }
    }

    return json({ url: url.toString() });
  } catch (e) {
    console.error("[woo-checkout-url]", e);
    return json({ error: e instanceof Error ? e.message : "Could not build checkout URL" }, 500);
  }
});