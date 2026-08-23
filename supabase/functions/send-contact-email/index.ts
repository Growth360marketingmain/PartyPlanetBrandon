// Public contact-form relay. Accepts a small, strictly-validated payload
// from anonymous website visitors, applies simple per-IP rate limiting,
// then invokes send-transactional-email server-side with the service-role
// key so the branded email templates only ever run with server-controlled
// data. This keeps send-transactional-email itself locked to trusted
// callers (service-role / admin) while still letting the marketing site
// send new-contact-owner + contact-confirmation emails.
import { sendAppEmail } from "../_shared/transactional-email-templates/send-and-log.ts";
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

  // Durable fallback: persist the lead BEFORE attempting any email send, so a
  // failed owner alert can never make the submission disappear.
  const { data: savedRows, error: saveError } = await admin
    .from("contact_submissions")
    .insert({ name, email, phone: phone || null, message })
    .select("id")
    .maybeSingle();
  if (saveError) {
    console.error("send-contact-email: failed to persist submission", saveError);
  }
  const submissionId: string | null = savedRows?.id ?? null;

  // Call send-transactional-email via direct fetch with an explicit
  // service-role Authorization header. supabase-js `functions.invoke` does
  // not reliably forward the service-role key, so the trusted-caller gate in
  // send-transactional-email rejected these calls with 401 and owner alerts
  // were silently dropped. Direct fetch also lets us log the response body.
  const sendEmail = async (
    body: Record<string, unknown>,
  ): Promise<{ error: { message: string } | null }> => {
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return { error: { message: `send-transactional-email ${res.status}: ${text.slice(0, 500)}` } };
      }
      return { error: null };
    } catch (e) {
      return { error: { message: String((e as Error)?.message ?? e) } };
    }
  };

  const sendOwnerAlert = (suffix: string) =>
    sendEmail({
      templateName: "new-contact-owner",
      idempotencyKey: `${key}-owner${suffix}`,
      templateData: { name, email, phone: phone || "", message },
    });

  const [ownerFirst, customerRes] = await Promise.all([
    sendOwnerAlert(""),
    sendEmail({
      templateName: "contact-confirmation",
      recipientEmail: email,
      idempotencyKey: `${key}-customer`,
      templateData: { name, message },
    }),
  ]);

  // One retry for transient owner-alert failures.
  let ownerRes = ownerFirst;
  if (ownerRes.error) {
    console.error("send-contact-email: owner alert failed, retrying", ownerRes.error);
    ownerRes = await sendOwnerAlert("-retry");
  }

  if (submissionId) {
    const { error: updateError } = await admin
      .from("contact_submissions")
      .update({
        owner_notified: !ownerRes.error,
        owner_error: ownerRes.error ? String(ownerRes.error?.message ?? ownerRes.error) : null,
      })
      .eq("id", submissionId);
    if (updateError) {
      console.error("send-contact-email: failed to record owner alert status", updateError);
    }
  }

  if (customerRes.error) {
    console.error("send-contact-email: customer auto-reply failed", customerRes.error);
  }

  if (ownerRes.error) {
    console.error("send-contact-email: owner alert failed after retry", {
      error: ownerRes.error,
      submissionId,
      name,
      email,
      phone,
    });
    // The lead is durably stored, so only fail the request when we could not
    // both email the owner AND save the submission — otherwise the visitor
    // would be told to resend a message we already have.
    if (!submissionId) {
      return jsonResponse(502, { error: "Failed to deliver contact message" });
    }
  }

  return jsonResponse(200, { success: true, ownerNotified: !ownerRes.error });
});