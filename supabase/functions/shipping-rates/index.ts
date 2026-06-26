import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Live shipping rates via Shippo. We send a single shipment with one parcel
// sized from the SHIPPABLE cart items (caller filters out inflated balloons /
// bouquets / pickup-only items). Returns a list of rates the client can pick.

type Item = {
  productId: string | number;
  quantity: number;
  weightOz?: number;   // optional per-unit; falls back to 6oz / item
  lengthIn?: number;
  widthIn?: number;
  heightIn?: number;
};

type Body = {
  items: Item[];
  to: {
    name?: string;
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country?: string;
    phone?: string;
    email?: string;
  };
};

// Hardcoded store origin per project decision.
const ORIGIN = {
  name: "Party Planet",
  street1: "939 Oakfield Dr",
  city: "Brandon",
  state: "FL",
  zip: "33511",
  country: "US",
  phone: "8136545437",
};

// Fallback parcel: 14 x 12 x 6 in, 2 lb when items have no dimensions.
const FALLBACK_PARCEL = { length: 14, width: 12, height: 6, weightLb: 2 };

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function buildParcel(items: Item[]) {
  let totalWeightOz = 0;
  let hasDims = false;
  let maxLen = 0, maxWidth = 0, sumHeight = 0;
  for (const i of items) {
    const qty = Math.max(1, Math.floor(Number(i.quantity ?? 1)));
    totalWeightOz += (Number(i.weightOz) || 6) * qty;
    if (i.lengthIn && i.widthIn && i.heightIn) {
      hasDims = true;
      maxLen = Math.max(maxLen, Number(i.lengthIn));
      maxWidth = Math.max(maxWidth, Number(i.widthIn));
      sumHeight += Number(i.heightIn) * qty;
    }
  }
  const weightLb = Math.max(0.5, totalWeightOz / 16);
  if (hasDims) {
    return {
      length: String(Math.max(6, Math.ceil(maxLen))),
      width: String(Math.max(6, Math.ceil(maxWidth))),
      height: String(Math.max(2, Math.ceil(sumHeight))),
      distance_unit: "in",
      weight: weightLb.toFixed(2),
      mass_unit: "lb",
    };
  }
  return {
    length: String(FALLBACK_PARCEL.length),
    width: String(FALLBACK_PARCEL.width),
    height: String(FALLBACK_PARCEL.height),
    distance_unit: "in",
    weight: Math.max(weightLb, FALLBACK_PARCEL.weightLb).toFixed(2),
    mass_unit: "lb",
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const SHIPPO_API_KEY = Deno.env.get("SHIPPO_API_KEY");
  if (!SHIPPO_API_KEY) return json({ error: "Shipping is not configured" }, 500);

  try {
    const body = (await req.json()) as Body;
    if (!body?.items?.length) return json({ error: "No shippable items" }, 400);
    if (!body.to?.street1 || !body.to?.city || !body.to?.state || !body.to?.zip) {
      return json({ error: "Destination address incomplete" }, 400);
    }

    const parcel = buildParcel(body.items);

    const shippoBody = {
      address_from: ORIGIN,
      address_to: {
        name: body.to.name || "Customer",
        street1: body.to.street1,
        street2: body.to.street2 || "",
        city: body.to.city,
        state: body.to.state.toUpperCase(),
        zip: body.to.zip,
        country: body.to.country || "US",
        phone: body.to.phone || "",
        email: body.to.email || "",
      },
      parcels: [parcel],
      async: false,
    };

    const res = await fetch("https://api.goshippo.com/shipments/", {
      method: "POST",
      headers: {
        Authorization: `ShippoToken ${SHIPPO_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(shippoBody),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("[shipping-rates] shippo error", res.status, text);
      return json({ error: "Could not retrieve shipping rates" }, 502);
    }

    const data = await res.json();
    const rates = Array.isArray(data?.rates) ? data.rates : [];
    if (!rates.length) {
      const messages = Array.isArray(data?.messages)
        ? data.messages.map((m: any) => m?.text).filter(Boolean).join("; ")
        : "";
      return json({ rates: [], error: messages || "No rates available for this address." });
    }

    // Trim, sort cheapest first, return a clean shape.
    const cleaned = rates
      .filter((r: any) => r?.amount && r?.object_id)
      .map((r: any) => ({
        rateId: String(r.object_id),
        carrier: String(r.provider ?? ""),
        service: String(r.servicelevel?.name ?? r.servicelevel_name ?? ""),
        serviceToken: String(r.servicelevel?.token ?? ""),
        amount: Number(r.amount),
        currency: String(r.currency ?? "USD"),
        estimatedDays: Number(r.estimated_days ?? 0) || null,
        durationTerms: String(r.duration_terms ?? ""),
      }))
      .sort((a: any, b: any) => a.amount - b.amount)
      .slice(0, 8);

    return json({ rates: cleaned, shipmentId: String(data?.object_id ?? "") });
  } catch (e) {
    console.error("[shipping-rates]", e);
    return json({ error: e instanceof Error ? e.message : "Shipping rates failed" }, 500);
  }
});