import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { clientIp, consumeRateLimit } from "../_shared/rateLimit.ts";
import { shippingAddressKey, shippingRateValue, signValue } from "../_shared/signedTokens.ts";

// Live shipping rates via Shippo. We send a single shipment with one parcel
// sized from the SHIPPABLE cart items (caller filters out inflated balloons /
// bouquets / pickup-only items). Returns a list of rates the client can pick.

type Item = {
  productId: string | number;
  quantity: number;
  variationId?: string | number | null;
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

// Woo stores weight in the store's unit (lbs for this store) and dimensions in inches.
const num = (v: unknown): number | undefined => {
  const n = Number(String(v ?? "").trim());
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/**
 * Look up real per-unit weight/dimensions from the synced Woo payloads so the
 * Shippo parcel reflects the actual products instead of a flat 6oz guess.
 * Variation weight wins over the parent product when present.
 */
async function hydrateItems(items: Item[]): Promise<Item[]> {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const productIds = [...new Set(items.map((i) => Number(i.productId)).filter(Boolean))];
    const variationIds = [
      ...new Set(items.map((i) => Number(i.variationId)).filter(Boolean)),
    ];

    const [prodRes, varRes] = await Promise.all([
      productIds.length
        ? supabase.from("products").select("woo_id, full_payload").in("woo_id", productIds).eq("status", "publish")
        : Promise.resolve({ data: [] as any[] }),
      variationIds.length
        ? supabase
            .from("product_variations")
            .select("woo_variation_id, full_payload, products!inner(status)")
            .in("woo_variation_id", variationIds)
            .eq("status", "publish")
            .eq("products.status", "publish")
        : Promise.resolve({ data: [] as any[] }),
    ]);

    const dims = (payload: any) => ({
      weightLb: num(payload?.weight),
      lengthIn: num(payload?.dimensions?.length),
      widthIn: num(payload?.dimensions?.width),
      heightIn: num(payload?.dimensions?.height),
    });
    const byProduct = new Map<number, ReturnType<typeof dims>>();
    for (const r of (prodRes as any).data ?? []) byProduct.set(Number(r.woo_id), dims(r.full_payload));
    const byVariation = new Map<number, ReturnType<typeof dims>>();
    for (const r of (varRes as any).data ?? []) {
      byVariation.set(Number(r.woo_variation_id), dims(r.full_payload));
    }

    const hydrated = items.map((i) => {
      const v = i.variationId ? byVariation.get(Number(i.variationId)) : undefined;
      const p = byProduct.get(Number(i.productId));
      const src = {
        weightLb: v?.weightLb ?? p?.weightLb,
        lengthIn: v?.lengthIn ?? p?.lengthIn,
        widthIn: v?.widthIn ?? p?.widthIn,
        heightIn: v?.heightIn ?? p?.heightIn,
      };
      return {
        ...i,
        weightOz: i.weightOz ?? (src.weightLb ? src.weightLb * 16 : undefined),
        lengthIn: i.lengthIn ?? src.lengthIn,
        widthIn: i.widthIn ?? src.widthIn,
        heightIn: i.heightIn ?? src.heightIn,
      };
    });
    // Anything still missing a weight: ask WooCommerce live (the synced copy
    // can lag behind a weight the store just filled in).
    return await fillFromWoo(hydrated);
  } catch (e) {
    console.error("[shipping-rates] weight hydrate failed", e);
    return items;
  }
}

/**
 * Live WooCommerce lookup for items whose synced payload has no weight yet.
 * Keeps rates accurate the moment a weight is entered in Woo, without waiting
 * for the next catalog sync.
 */
async function fillFromWoo(items: Item[]): Promise<Item[]> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const WOOCOMMERCE_API_KEY = Deno.env.get("WOOCOMMERCE_API_KEY");
  const missing = [...new Set(
    items.filter((i) => !i.weightOz || !i.lengthIn).map((i) => Number(i.productId)).filter(Boolean),
  )].slice(0, 20);
  if (!missing.length || !LOVABLE_API_KEY || !WOOCOMMERCE_API_KEY) return items;

  type Dims = { weightLb?: number; lengthIn?: number; widthIn?: number; heightIn?: number };
  const readDims = (p: any): Dims => ({
    weightLb: num(p?.weight),
    lengthIn: num(p?.dimensions?.length),
    widthIn: num(p?.dimensions?.width),
    heightIn: num(p?.dimensions?.height),
  });
  const headers = {
    Authorization: `Bearer ${LOVABLE_API_KEY}`,
    "X-Connection-Api-Key": WOOCOMMERCE_API_KEY,
  };
  const found = new Map<number, Dims>();
  const foundVariation = new Map<number, Dims>();
  try {
    const res = await fetch(
      `https://connector-gateway.lovable.dev/woocommerce/products?include=${missing.join(",")}&per_page=${missing.length}`,
      { headers, signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) {
      console.error(`[shipping-rates] woo lookup failed [${res.status}]: ${await res.text()}`);
      return items;
    }
    for (const p of (await res.json()) as any[]) found.set(Number(p?.id), readDims(p));
  } catch (e) {
    console.error("[shipping-rates] woo lookup error", e);
    return items;
  }

  // Variations carry their own weight/dimensions in Woo and win over the parent.
  const varTargets = items
    .filter((i) => i.variationId && (!i.weightOz || !i.lengthIn))
    .map((i) => ({ productId: Number(i.productId), variationId: Number(i.variationId) }))
    .slice(0, 10);
  await Promise.all(varTargets.map(async ({ productId, variationId }) => {
    if (!productId || !variationId || foundVariation.has(variationId)) return;
    try {
      const res = await fetch(
        `https://connector-gateway.lovable.dev/woocommerce/products/${productId}/variations/${variationId}`,
        { headers, signal: AbortSignal.timeout(6000) },
      );
      if (!res.ok) {
        console.error(`[shipping-rates] woo variation ${variationId} lookup failed [${res.status}]: ${await res.text()}`);
        return;
      }
      foundVariation.set(variationId, readDims(await res.json()));
    } catch (e) {
      console.error("[shipping-rates] woo variation lookup error", e);
    }
  }));

  return items.map((i) => {
    const v = i.variationId ? foundVariation.get(Number(i.variationId)) : undefined;
    const p = found.get(Number(i.productId));
    const w: Dims | undefined = (v?.weightLb || v?.lengthIn) ? { ...p, ...v } : p;
    if (!w) return i;
    return {
      ...i,
      weightOz: i.weightOz ?? (w.weightLb ? w.weightLb * 16 : undefined),
      lengthIn: i.lengthIn ?? w.lengthIn,
      widthIn: i.widthIn ?? w.widthIn,
      heightIn: i.heightIn ?? w.heightIn,
    };
  });
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Standard boxes we actually ship in, smallest first. Cart contents are packed
// by volume into the smallest box that fits; overflow rolls into more boxes.
const BOXES = [
  { length: 9, width: 6, height: 4 },
  { length: 12, width: 9, height: 6 },
  { length: 14, width: 12, height: 8 },
  { length: 18, width: 14, height: 12 },
  { length: 24, width: 18, height: 16 },
];
const PACK_EFFICIENCY = 0.7; // usable volume of a box after padding/void fill
const MAX_BOX_WEIGHT_LB = 50; // keep parcels under carrier surcharge thresholds

function buildParcels(items: Item[]) {
  let totalWeightOz = 0;
  let allWeighed = true;
  let totalVolume = 0;
  let maxLen = 0, maxWidth = 0, maxHeight = 0;
  let hasDims = false;
  for (const i of items) {
    const qty = Math.max(1, Math.floor(Number(i.quantity ?? 1)));
    const w = Number(i.weightOz);
    if (Number.isFinite(w) && w > 0) {
      totalWeightOz += w * qty;
    } else {
      allWeighed = false;
      totalWeightOz += 6 * qty; // no weight in Woo — conservative per-unit guess
    }
    if (i.lengthIn && i.widthIn && i.heightIn) {
      hasDims = true;
      const l = Number(i.lengthIn), wd = Number(i.widthIn), h = Number(i.heightIn);
      maxLen = Math.max(maxLen, l);
      maxWidth = Math.max(maxWidth, wd);
      maxHeight = Math.max(maxHeight, h);
      totalVolume += l * wd * h * qty;
    }
  }
  const weightLb = Math.max(0.5, totalWeightOz / 16);

  // Pick the smallest standard box whose padded capacity holds the cart volume
  // AND whose walls fit the single largest item. Never stack heights.
  const fitsItem = (b: typeof BOXES[number]) =>
    Math.max(maxLen, maxWidth) <= Math.max(b.length, b.width) &&
    Math.min(maxLen, maxWidth) <= Math.min(b.length, b.width) &&
    maxHeight <= b.height;
  const candidates = hasDims ? BOXES.filter(fitsItem) : BOXES;
  const pool = candidates.length ? candidates : [BOXES[BOXES.length - 1]];
  const box =
    pool.find((b) => totalVolume <= b.length * b.width * b.height * PACK_EFFICIENCY) ??
    pool[pool.length - 1];

  const capacity = box.length * box.width * box.height * PACK_EFFICIENCY;
  const byVolume = hasDims && totalVolume > 0 ? Math.ceil(totalVolume / capacity) : 1;
  const byWeight = Math.ceil(weightLb / MAX_BOX_WEIGHT_LB);
  const boxCount = Math.max(1, byVolume, byWeight);
  const perBoxWeight = Math.max(0.5, weightLb / boxCount);

  console.log(
    `[shipping-rates] weight=${weightLb.toFixed(2)}lb boxes=${boxCount} box=${box.length}x${box.width}x${box.height} allWeighed=${allWeighed} hasDims=${hasDims}`,
  );
  // Real weights known: use them as-is. Nothing weighed at all: fall back to the
  // placeholder so we never quote a fictional featherweight package.
  const shipWeight = allWeighed
    ? perBoxWeight
    : Math.max(perBoxWeight, FALLBACK_PARCEL.weightLb);

  const parcel = {
    length: String(box.length),
    width: String(box.width),
    height: String(box.height),
    distance_unit: "in",
    weight: shipWeight.toFixed(2),
    mass_unit: "lb",
  };
  return Array.from({ length: boxCount }, () => ({ ...parcel }));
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

    // Only real-looking US addresses and a sane cart reach the paid shipping
    // service, and each visitor (and the site overall) can only ask so often.
    const to = body.to;
    const str = (v: unknown, max: number) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
    if (!Array.isArray(body.items) || body.items.length > 100 ||
        !str(to.street1, 120) || !str(to.city, 80) ||
        !/^[A-Za-z]{2}$/.test(String(to.state).trim()) ||
        !/^\d{5}(-\d{4})?$/.test(String(to.zip).trim()) ||
        (to.country && String(to.country).toUpperCase() !== "US") ||
        String(to.street2 ?? "").length > 120 || String(to.name ?? "").length > 120 ||
        String(to.phone ?? "").length > 30 || String(to.email ?? "").length > 255) {
      return json({ error: "Enter a full US shipping address" }, 400);
    }
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    if (!(await consumeRateLimit(sb, "shipping-rates:ip", clientIp(req), 30, 3600)) ||
        !(await consumeRateLimit(sb, "shipping-rates:all", "all", 1500, 3600))) {
      return json({ error: "Too many shipping quotes right now. Please wait a few minutes and try again, or call (813) 324-7325." }, 429);
    }

    const hydrated = await hydrateItems(body.items);
    const parcels = buildParcels(hydrated);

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
      parcels,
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

    // Sign each rate to its price and destination so checkout charges exactly
    // the quoted shipping amount and never a browser-supplied one.
    const addrKey = shippingAddressKey(body.to);
    const signed = await Promise.all(cleaned.map(async (r: any) => ({
      ...r,
      rateToken: await signValue(
        "shipping-rate",
        shippingRateValue(r.rateId, Math.round(r.amount * 100), r.carrier, r.service, addrKey),
        6 * 60 * 60 * 1000,
      ),
    })));

    return json({ rates: signed, shipmentId: String(data?.object_id ?? "") });
  } catch (e) {
    console.error("[shipping-rates]", e);
    return json({ error: "Shipping rates failed" }, 500);
  }
});