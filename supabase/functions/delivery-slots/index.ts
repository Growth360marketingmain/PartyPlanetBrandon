import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { deliveryWindowsFor } from "../_shared/deliveryWindows.ts";


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const date = url.searchParams.get("date") ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return json({ error: "Provide ?date=YYYY-MM-DD" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data, error } = await supabase
      .from("delivery_bookings")
      .select("window_start, status, expires_at")
      .eq("delivery_date", date)
      .in("status", ["reserved", "confirmed"]);
    if (error) { console.error("delivery-slots", error.message); return json({ error: "Could not load delivery times" }, 500); }

    // Expired holds are ignored here (read-only); cleanup runs server-side elsewhere.
    const now = Date.now();
    const active = (data ?? []).filter((r: any) =>
      r.status === "confirmed" || !r.expires_at || new Date(r.expires_at).getTime() > now);
    const taken = new Set(active.map((r: any) => String(r.window_start).slice(0, 5)));
    const slots = deliveryWindowsFor(date).map((w) => ({
      ...w,
      available: !taken.has(w.start),
    }));

    return json({ date, slots });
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