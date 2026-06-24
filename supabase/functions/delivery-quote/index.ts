import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const STORE_ORIGIN = "939 Oakfield Dr, Brandon, FL 33511";
const MAX_MILES = 50;

function priceForMiles(miles: number): number | null {
  if (miles <= 5) return 1500;
  if (miles <= 15) return 2500;
  if (miles <= 25) return 4000;
  if (miles <= MAX_MILES) return 6000; // wider tier up to 50mi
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
    const GOOGLE_MAPS_API_KEY = Deno.env.get("GOOGLE_MAPS_API_KEY");
    if (!LOVABLE_API_KEY || !GOOGLE_MAPS_API_KEY) {
      return json({ error: "Delivery quoting is not configured" }, 500);
    }

    const url = new URL("https://connector-gateway.lovable.dev/google_maps/maps/api/distancematrix/json");
    url.searchParams.set("origins", STORE_ORIGIN);
    url.searchParams.set("destinations", address);
    url.searchParams.set("units", "imperial");

    let data: any;
    let res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY,
      },
    });
    if (res.ok) data = await res.json();

    // Fallback to Routes API if legacy Distance Matrix is unavailable
    if (!data || data?.status !== "OK") {
      const routesRes = await fetch(
        "https://connector-gateway.lovable.dev/routes/distanceMatrix/v2:computeRouteMatrix",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY,
            "Content-Type": "application/json",
            "X-Goog-FieldMask": "originIndex,destinationIndex,duration,distanceMeters,condition",
          },
          body: JSON.stringify({
            origins: [{ waypoint: { address: STORE_ORIGIN } }],
            destinations: [{ waypoint: { address } }],
            travelMode: "DRIVE",
          }),
        },
      );
      if (!routesRes.ok) {
        const txt = await routesRes.text();
        return json({ error: "Could not calculate distance. Check the address.", detail: txt.slice(0, 200) }, 400);
      }
      const routes = await routesRes.json();
      const first = Array.isArray(routes) ? routes[0] : null;
      if (!first || first.condition !== "ROUTE_EXISTS") {
        return json({ error: "We can't find a driving route to that address." }, 400);
      }
      const miles = (first.distanceMeters ?? 0) / 1609.344;
      const cents = priceForMiles(miles);
      if (cents === null) {
        return json({ error: `Sorry — that address is ${miles.toFixed(1)} mi away, beyond our ${MAX_MILES} mi delivery radius.`, miles, deliverable: false }, 200);
      }
      return json({ deliverable: true, miles: Number(miles.toFixed(2)), priceCents: cents, origin: STORE_ORIGIN });
    }

    const elem = data?.rows?.[0]?.elements?.[0];
    if (!elem || elem.status !== "OK") {
      return json({ error: "We can't find that address. Please double-check it." }, 400);
    }
    const meters = elem.distance?.value ?? 0;
    const miles = meters / 1609.344;
    const cents = priceForMiles(miles);
    if (cents === null) {
      return json({ deliverable: false, miles: Number(miles.toFixed(2)), error: `Sorry — that address is ${miles.toFixed(1)} mi away, beyond our ${MAX_MILES} mi delivery radius.` });
    }
    return json({ deliverable: true, miles: Number(miles.toFixed(2)), priceCents: cents, origin: STORE_ORIGIN });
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