import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { signDeliveryQuote } from "../_shared/deliveryToken.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { clientIp, consumeRateLimit } from "../_shared/rateLimit.ts";
import { deliveryAddressKey, STORE_ORIGIN, MAX_DELIVERY_MILES as MAX_MILES, priceForMiles } from "../_shared/deliveryRules.ts";

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const address = String(body?.address ?? "").trim();
    if (address.length < 5 || address.length > 300) {
      return json({ error: "Enter a valid delivery address" }, 400);
    }
    // Must look like a real US street address: house number, street, city,
    // state and 5-digit ZIP. Free-form destinations are rejected before any
    // paid lookup. (Format check only — distance alone decides eligibility.)
    if (!/^\s*\d+[A-Za-z]?\s+[^,]{2,},\s*[^,]{2,},\s*[A-Za-z]{2}\s+\d{5}(-\d{4})?\s*$/.test(address)) {
      return json({ error: "Enter a full street address with city, state and ZIP" }, 400);
    }
    // Never exclude ZIPs or states here. The actual driving route alone
    // determines whether a valid address is within the delivery radius.
    const addressKey = deliveryAddressKey(address);
    const backendUrl = Deno.env.get("SUPABASE_URL");
    const backendKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!backendUrl || !backendKey) return json({ error: "Delivery quoting is temporarily unavailable. Please retry." }, 503);
    const sb = createClient(backendUrl, backendKey);
    const respond = async (routeExists: boolean, meters: number) => {
      if (!routeExists || !Number.isFinite(meters) || meters < 0) {
        return json({ error: "We can't find that address. Please double-check it." }, 400);
      }
      const miles = meters / 1609.344;
      const cents = priceForMiles(miles);
      if (cents === null) {
        return json({ deliverable: false, miles: Number(miles.toFixed(2)), error: `Sorry — that address is ${miles.toFixed(1)} mi away, beyond our ${MAX_MILES} mi delivery radius.` });
      }
      return json({ deliverable: true, miles: Number(miles.toFixed(2)), priceCents: cents, quoteToken: await signDeliveryQuote(cents, addressKey), origin: STORE_ORIGIN });
    };
    const { data: cached } = await sb.from("delivery_quote_cache")
      .select("distance_meters, route_exists, created_at").eq("address_key", addressKey).maybeSingle();
    if (cached?.route_exists && cached.distance_meters != null && Date.now() - new Date(cached.created_at).getTime() < CACHE_TTL_MS) {
      return respond(cached.route_exists, cached.distance_meters ?? 0);
    }

    // New (uncached) addresses call the paid maps service: cap how often any
    // one visitor, and the site overall, can trigger those lookups.
    const ip = clientIp(req);
    if (!(await consumeRateLimit(sb, "delivery-quote:ip", ip, 15, 3600)) ||
        !(await consumeRateLimit(sb, "delivery-quote:all", "all", 600, 3600))) {
      return json({ error: "Too many delivery quotes right now. Please wait a few minutes and try again, or call (813) 324-7325." }, 429);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    // The Google Maps connector provisions the key as GOOGLE_MAPS_API_KEY_1;
    // accept the legacy/plain names too so the quote never 500s on naming.
    const GOOGLE_MAPS_API_KEY =
      Deno.env.get("GOOGLE_MAPS_API_KEY_1") ??
      Deno.env.get("GOOGLE_MAPS_API_KEY") ??
      Deno.env.get("GOOGLE_API_KEY");
    if (!LOVABLE_API_KEY || !GOOGLE_MAPS_API_KEY) {
      console.error("delivery-quote missing config", {
        hasLovable: !!LOVABLE_API_KEY,
        hasMaps: !!GOOGLE_MAPS_API_KEY,
      });
      return json({ error: "Delivery quoting is not configured" }, 500);
    }

    // Use Routes API (replaces deprecated Distance Matrix API)
    const url = "https://connector-gateway.lovable.dev/google_maps/routes/distanceMatrix/v2:computeRouteMatrix";
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY,
        "Content-Type": "application/json",
        "X-Goog-FieldMask": "originIndex,destinationIndex,duration,distanceMeters,status,condition",
      },
      body: JSON.stringify({
        origins: [{ waypoint: { address: STORE_ORIGIN } }],
        destinations: [{ waypoint: { address } }],
        travelMode: "DRIVE",
      }),
    });

    const rawText = await res.text();
    let data: any;
    try { data = JSON.parse(rawText); } catch { data = null; }

    if (!res.ok || !Array.isArray(data)) {
      console.error("delivery-quote upstream failure", {
        status: res.status,
        body: rawText.slice(0, 500),
      });
      return json(
        { error: "Could not calculate distance. Check the address." },
        400,
      );
    }

    const elem = data[0];
    const routeExists = !!elem && elem.condition === "ROUTE_EXISTS" && Number.isFinite(elem.distanceMeters) && elem.distanceMeters >= 0;
    const meters = routeExists ? Math.round(elem.distanceMeters) : 0;
    if (routeExists) await sb.from("delivery_quote_cache").upsert({
      address_key: addressKey, distance_meters: meters, route_exists: routeExists, created_at: new Date().toISOString(),
    });
    return respond(routeExists, meters);
  } catch (err) {
    console.error("[delivery-quote]", err);
    return json({ error: "Delivery quoting is temporarily unavailable. Please retry." }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}