import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { releaseExpiredHolds } from "../_shared/deliveryHolds.ts";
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

    await releaseExpiredHolds(supabase).catch(() => {});
    const { data, error } = await supabase
      .from("delivery_bookings")
      .select("window_start")
      .eq("delivery_date", date)
      .in("status", ["reserved", "confirmed"]);
    if (error) return json({ error: error.message }, 500);

    const taken = new Set((data ?? []).map((r: any) => String(r.window_start).slice(0, 5)));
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