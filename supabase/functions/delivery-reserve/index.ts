import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { HOLD_MINUTES, HOLD_TOKEN_PURPOSE, HOLD_TOKEN_TTL_MS, holdExpiry, releaseExpiredHolds } from "../_shared/deliveryHolds.ts";
import { signValue, verifyValue } from "../_shared/signedTokens.ts";

const WINDOW_MAP: Record<string, { end: string; label: string }> = {
  "09:00": { end: "11:00", label: "9:00 AM - 11:00 AM" },
  "11:00": { end: "13:00", label: "11:00 AM - 1:00 PM" },
  "13:00": { end: "15:00", label: "1:00 PM - 3:00 PM" },
  "15:00": { end: "17:00", label: "3:00 PM - 5:00 PM" },
  "17:00": { end: "19:00", label: "5:00 PM - 7:00 PM" },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    // Validate that the request carries a valid Supabase-issued JWT (either a
    // signed-in user session or the project's publishable/anon key). This
    // blocks arbitrary unauthenticated callers from outside the app while
    // still allowing guest checkout from the storefront client.
    // Require a Bearer token (anon publishable key or signed-in user JWT).
    // The edge runtime already verifies the JWT signature; we only need to
    // ensure the request originated from our app, not validate a user session
    // — guest checkout is supported.
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const {
      deliveryDate,
      windowStart,
      customerName,
      customerEmail,
      customerPhone,
      address,
      city,
      state,
      postalCode,
      distanceMiles,
      priceCents,
      notes,
    } = body ?? {};

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(deliveryDate ?? ""))) {
      return json({ error: "Invalid delivery date" }, 400);
    }
    const win = WINDOW_MAP[String(windowStart ?? "")];
    if (!win) return json({ error: "Invalid delivery window" }, 400);
    if (!customerEmail || !address) {
      return json({ error: "Missing customer details" }, 400);
    }
    const emailStr = String(customerEmail).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr) || emailStr.length > 255) {
      return json({ error: "Invalid email address" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Abandoned checkouts must not keep windows taken.
    await releaseExpiredHolds(supabase);

    // Replacing a previous hold (shopper changed date/window/address) frees it.
    // Only the shopper who made that hold (proven by its hold token) can free it.
    const replaceId = String(body?.replaceReservationId ?? "");
    if (/^[0-9a-f-]{36}$/i.test(replaceId) && await verifyValue(HOLD_TOKEN_PURPOSE, replaceId, body?.replaceReservationToken)) {
      await supabase
        .from("delivery_bookings")
        .update({ status: "released" })
        .eq("id", replaceId)
        .eq("customer_email", emailStr)
        .eq("status", "reserved")
        .is("woo_order_id", null);
    }

    // Per-email throttle: only current holds and upcoming confirmed bookings count.
    const today = new Date().toISOString().slice(0, 10);
    const { count: activeForEmail } = await supabase
      .from("delivery_bookings")
      .select("id", { count: "exact", head: true })
      .eq("customer_email", emailStr)
      .gte("delivery_date", today)
      .in("status", ["reserved", "confirmed"]);
    if ((activeForEmail ?? 0) >= 5) {
      return json({ error: "Too many active delivery bookings for this email." }, 429);
    }

    const { data, error } = await supabase
      .from("delivery_bookings")
      .insert({
        delivery_date: deliveryDate,
        window_start: windowStart,
        window_end: win.end,
        status: "reserved",
        expires_at: holdExpiry(HOLD_MINUTES),
        customer_name: String(customerName ?? "").slice(0, 120),
        customer_email: emailStr.slice(0, 255),
        customer_phone: String(customerPhone ?? "").slice(0, 40),
        address: String(address).slice(0, 300),
        city: city ? String(city).slice(0, 80) : null,
        state: state ? String(state).slice(0, 2) : null,
        postal_code: postalCode ? String(postalCode).slice(0, 12) : null,
        distance_miles: typeof distanceMiles === "number" ? distanceMiles : null,
        price_cents: typeof priceCents === "number" ? priceCents : null,
        notes: notes ? String(notes).slice(0, 500) : null,
      })
      .select("id")
      .single();

    if (error) {
      // Unique violation = slot already booked
      if ((error as any).code === "23505") {
        return json({ error: "That delivery slot was just booked. Please pick another window." }, 409);
      }
      console.error("[delivery-reserve] insert failed", error.message);
      return json({ error: "We couldn't reserve that delivery slot. Please try again." }, 500);
    }

    const holdToken = await signValue(HOLD_TOKEN_PURPOSE, String(data.id), HOLD_TOKEN_TTL_MS);
    return json({ id: data.id, holdToken, windowLabel: win.label });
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