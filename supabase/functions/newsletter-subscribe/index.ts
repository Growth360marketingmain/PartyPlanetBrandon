import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

// Saves footer newsletter sign-ups. One row per email (repeat sign-ups are
// accepted quietly), simple per-email throttle, strict validation.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 255) {
      return json({ error: "Please enter a valid email address." }, 400);
    }
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: existing } = await sb
      .from("email_signups")
      .select("id")
      .eq("email", email)
      .eq("source", "footer_newsletter")
      .limit(1);
    if (existing && existing.length) return json({ ok: true, already: true });
    const { error } = await sb.from("email_signups").insert({ email, source: "footer_newsletter" });
    if (error) {
      console.error("[newsletter-subscribe] insert failed", error);
      return json({ error: "We couldn't sign you up right now. Please try again." }, 500);
    }
    return json({ ok: true });
  } catch (e) {
    console.error("[newsletter-subscribe]", e);
    return json({ error: "We couldn't sign you up right now. Please try again." }, 500);
  }
});
