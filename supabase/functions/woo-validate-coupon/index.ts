const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type CouponPayload =
  | {
      valid: true;
      code: string;
      discount_type: "percent" | "fixed_cart" | "fixed_product";
      amount: number; // raw amount from Woo
      discount: number; // computed dollar discount applied to subtotal
      free_shipping: boolean;
      description?: string;
    }
  | { valid: false; error: string };

function originFor(url: string): string {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.host}`;
  } catch {
    return url.replace(/\/$/, "");
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ valid: false, error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const code = String(body?.code ?? "").trim();
    const subtotal = Number(body?.subtotal ?? 0);
    if (!code) {
      return json({ valid: false, error: "Enter a promo code" });
    }
    if (!(subtotal > 0)) {
      return json({ valid: false, error: "Cart is empty" });
    }

    const store = (Deno.env.get("WOO_STORE_URL") ?? "").trim();
    const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
    const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
    if (!store || !ck || !cs) {
      return json({ valid: false, error: "Promo codes are not configured" });
    }
    const origin = originFor(store);
    const auth = "Basic " + btoa(`${ck}:${cs}`);
    const url = `${origin}/wp-json/wc/v3/coupons?code=${encodeURIComponent(code.toLowerCase())}`;
    const res = await fetch(url, { headers: { Authorization: auth, Accept: "application/json" } });
    if (!res.ok) {
      return json({ valid: false, error: "Promo code not recognized" });
    }
    const arr = (await res.json()) as Array<Record<string, unknown>>;
    if (!Array.isArray(arr) || arr.length === 0) {
      return json({ valid: false, error: "Promo code not found" });
    }
    const c = arr[0];
    const expires = c.date_expires ? new Date(String(c.date_expires)) : null;
    if (expires && expires.getTime() < Date.now()) {
      return json({ valid: false, error: "This promo code has expired" });
    }
    const usageLimit = Number(c.usage_limit ?? 0);
    const usageCount = Number(c.usage_count ?? 0);
    if (usageLimit > 0 && usageCount >= usageLimit) {
      return json({ valid: false, error: "This promo code is no longer available" });
    }
    const minAmount = Number(c.minimum_amount ?? 0);
    const maxAmount = Number(c.maximum_amount ?? 0);
    if (minAmount > 0 && subtotal < minAmount) {
      return json({ valid: false, error: `Spend at least $${minAmount.toFixed(2)} to use this code` });
    }
    if (maxAmount > 0 && subtotal > maxAmount) {
      return json({ valid: false, error: `Cart exceeds the max of $${maxAmount.toFixed(2)} for this code` });
    }
    const amount = Number(c.amount ?? 0);
    const discountType = String(c.discount_type ?? "fixed_cart") as
      | "percent"
      | "fixed_cart"
      | "fixed_product";
    let discount = 0;
    if (discountType === "percent") discount = (subtotal * amount) / 100;
    else discount = amount; // fixed_cart / fixed_product (approx — best-effort client preview)
    discount = Math.min(discount, subtotal);
    discount = Math.round(discount * 100) / 100;

    const payload: CouponPayload = {
      valid: true,
      code: String(c.code ?? code),
      discount_type: discountType,
      amount,
      discount,
      free_shipping: Boolean(c.free_shipping),
      description: typeof c.description === "string" ? c.description : undefined,
    };
    return json(payload);
  } catch (e) {
    console.error("[woo-validate-coupon]", e);
    return json({ valid: false, error: "Could not validate code right now" });
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json" },
  });
}