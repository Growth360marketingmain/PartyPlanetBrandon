// Public contact-form relay. Accepts a small, strictly-validated payload
// from anonymous website visitors, applies simple per-IP rate limiting,
// then invokes send-transactional-email server-side with the service-role
// key so the branded email templates only ever run with server-controlled
// data. This keeps send-transactional-email itself locked to trusted
// callers (service-role / admin) while still letting the marketing site
// send new-contact-owner + contact-confirmation emails.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().min(1).max(1000),
});

// Coarse per-IP rate limiter (per edge instance). Not a security boundary
// on its own, but blocks trivial floods that would otherwise burn queue
// capacity and deliverability reputation.
const RATE: Map<string, number[]> = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const hits = (RATE.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    RATE.set(ip, hits);
    return false;
  }
  hits.push(now);
  RATE.set(ip, hits);
  return true;
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse(405, { error: "Method not allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    console.error("send-contact-email: missing env");
    return jsonResponse(500, { error: "Server configuration error" });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";
  if (!rateLimit(ip)) {
    return jsonResponse(429, { error: "Too many contact submissions. Please try again later." });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonResponse(400, { error: "Invalid JSON" });
  }
  const parsed = ContactSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonResponse(400, { error: "Invalid contact submission", details: parsed.error.flatten().fieldErrors });
  }
  const { name, email, phone, message } = parsed.data;

  // Server-to-server invoke: this authorizes as service-role, which
  // send-transactional-email accepts. The templateData is now built here
  // (from validated input) — never passed through from the browser.
  const admin = createClient(supabaseUrl, serviceKey);
  const stamp = Date.now();
  const key = `contact-${stamp}-${email}`;

  const [ownerRes, customerRes] = await Promise.all([
    admin.functions.invoke("send-transactional-email", {
      body: {
        templateName: "new-contact-owner",
        idempotencyKey: `${key}-owner`,
        templateData: { name, email, phone: phone || "", message },
      },
    }),
    admin.functions.invoke("send-transactional-email", {
      body: {
        templateName: "contact-confirmation",
        recipientEmail: email,
        idempotencyKey: `${key}-customer`,
        templateData: { name, message },
      },
    }),
  ]);

  if (ownerRes.error) {
    // Non-fatal: don't lose the lead if the owner-alert send fails
    // (suppressed address, template hiccup, transient auth). The submission
    // is still logged here and, when possible, the customer auto-reply below
    // confirms receipt. Owner can monitor email_send_log for missed alerts.
    console.error("send-contact-email: owner alert failed (continuing)", {
      error: ownerRes.error,
      name,
      email,
      phone,
      message,
    });
  }
  if (customerRes.error) {
    // Non-fatal — owner still got the message.
    console.error("send-contact-email: customer auto-reply failed", customerRes.error);
  }

  return jsonResponse(200, { success: true });
});