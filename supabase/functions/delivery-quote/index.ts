import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { signDeliveryQuote } from "../_shared/deliveryToken.ts";

const STORE_ORIGIN = "939 Oakfield Dr, Brandon, FL 33511";
const MAX_MILES = 85;

// Price tiers in cents. Matches the published rate card on /delivery.
function priceForMiles(miles: number): number | null {
  if (miles <= 5)  return 4000;   // <5 mi   $40
  if (miles <= 10) return 5000;   // <10 mi  $50
  if (miles <= 15) return 6000;   // 15 mi   $60
  if (miles <= 20) return 7000;   // 20 mi   $70
  if (miles <= 25) return 7500;   // 21–25   $75
  if (miles <= 35) return 8500;   // <35 mi  $85
  if (miles <= 45) return 10000;  // 45 mi   $100
  if (miles <= 75) return 12500;  // 50+ mi  $125
  if (miles <= MAX_MILES) return 20000; // 75–85  $200
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const address = String(body?.address ?? "").trim();
    if (address.length < 5 || address.length > 300) {
      return json({ error: "Enter a valid delivery address" }, 400);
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
        { error: "Could not calculate distance. Check the address.", detail: rawText.slice(0, 200) },
        400,
      );
    }

    const elem = data[0];
    if (!elem || elem.condition !== "ROUTE_EXISTS" || !elem.distanceMeters) {
      return json({ error: "We can't find that address. Please double-check it." }, 400);
    }
    const meters = elem.distanceMeters ?? 0;
    const miles = meters / 1609.344;
    const cents = priceForMiles(miles);
    if (cents === null) {
      return json({ deliverable: false, miles: Number(miles.toFixed(2)), error: `Sorry — that address is ${miles.toFixed(1)} mi away, beyond our ${MAX_MILES} mi delivery radius.` });
    }
    return json({ deliverable: true, miles: Number(miles.toFixed(2)), priceCents: cents, quoteToken: await signDeliveryQuote(cents), origin: STORE_ORIGIN });
  } catch (err) {
    return json({ error: String(err?.message ?? err) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}