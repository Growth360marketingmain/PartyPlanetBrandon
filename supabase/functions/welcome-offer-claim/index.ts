import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

/**
 * Issues the 10%-off welcome offer to genuinely new customers only.
 *
 * Guards (all server-side, the client cannot bypass them):
 *  - email must not exist on any past order (synced `orders` table + Woo lookup)
 *  - email must not already be a Woo customer with orders
 *  - one claim per email address, ever
 *  - one claim per network (ip hash) per 30 days, max 5 attempts / 24h
 *  - disposable / throwaway email domains are rejected
 *  - the reward is a UNIQUE single-use Woo coupon locked to that email address,
 *    so a code harvested from someone else is worthless.
 */

const PERCENT = 10;
const MIN_SPEND = 50;
const CODE_TTL_DAYS = 30;
const IP_COOLDOWN_DAYS = 30;
const MAX_ATTEMPTS_24H = 5;

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com",
  "temp-mail.org", "yopmail.com", "trashmail.com", "sharklasers.com",
  "getnada.com", "dispostable.com", "fakeinbox.com", "maildrop.cc",
  "throwawaymail.com", "mintemail.com", "moakt.com", "emailondeck.com",
  "spamgourmet.com", "mailnesia.com", "tempr.email", "inboxbear.com",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha256(input: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Gmail-style dot/plus aliasing collapses to one identity. */
function canonicalEmail(email: string) {
  const [rawUser, rawDomain] = email.toLowerCase().split("@");
  if (!rawDomain) return email.toLowerCase();
  let user = rawUser.split("+")[0];
  const domain = rawDomain === "googlemail.com" ? "gmail.com" : rawDomain;
  if (domain === "gmail.com") user = user.replace(/\./g, "");
  return `${user}@${domain}`;
}

function wooEnv() {
  const store = (Deno.env.get("WOO_STORE_URL") ?? "").trim();
  const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
  const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
  if (!store || !ck || !cs) return null;
  let origin = store.replace(/\/$/, "");
  try {
    const u = new URL(store);
    origin = `${u.protocol}//${u.host}`;
  } catch { /* keep as-is */ }
  return { origin, auth: "Basic " + btoa(`${ck}:${cs}`) };
}

async function wooHasOrders(email: string): Promise<boolean> {
  const env = wooEnv();
  if (!env) return false;
  try {
    const res = await fetch(
      `${env.origin}/wp-json/wc/v3/orders?search=${encodeURIComponent(email)}&per_page=1`,
      { headers: { Authorization: env.auth, Accept: "application/json" } },
    );
    if (!res.ok) return false;
    const arr = await res.json();
    return Array.isArray(arr) && arr.length > 0;
  } catch {
    return false;
  }
}

async function createWooCoupon(email: string) {
  const env = wooEnv();
  if (!env) throw new Error("Woo not configured");
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const code = `WELCOME10-${suffix}`;
  const expires = new Date(Date.now() + CODE_TTL_DAYS * 86400000)
    .toISOString()
    .slice(0, 10);
  const res = await fetch(`${env.origin}/wp-json/wc/v3/coupons`, {
    method: "POST",
    headers: {
      Authorization: env.auth,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      code,
      discount_type: "percent",
      amount: String(PERCENT),
      individual_use: true,
      minimum_amount: String(MIN_SPEND),
      usage_limit: 1,
      usage_limit_per_user: 1,
      email_restrictions: [email],
      exclude_sale_items: false,
      date_expires: expires,
      description: "New customer welcome offer (site popup)",
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Woo coupon ${res.status}: ${text.slice(0, 300)}`);
  const data = JSON.parse(text);
  return { code, couponId: Number(data?.id) || null, expiresAt: `${expires}T23:59:59Z` };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
  // Retired: the storefront no longer offers this popup. Issuing coupons to
  // unverified emails and checking order history for arbitrary addresses is
  // disabled until a verified-email flow exists.
  if (Deno.env.get("WELCOME_OFFER_ENABLED") !== "true") {
    return json({ ok: false, reason: "unavailable", error: "This offer is no longer available." }, 410);
  }

  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const ip =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const ipHash = await sha256(`welcome-offer:${ip}`);

  const log = (outcome: string, email: string | null) =>
    sb.from("welcome_offer_attempts").insert({ ip_hash: ipHash, email, outcome });

  try {
    const body = await req.json().catch(() => ({}));
    const rawEmail = String(body?.email ?? "").trim().toLowerCase().slice(0, 255);

    if (!EMAIL_RE.test(rawEmail)) {
      await log("invalid_email", null);
      return json({ ok: false, reason: "invalid", error: "Enter a valid email address" });
    }
    const domain = rawEmail.split("@")[1];
    if (DISPOSABLE_DOMAINS.has(domain)) {
      await log("disposable", rawEmail);
      return json({
        ok: false,
        reason: "ineligible",
        error: "Please use a permanent email address.",
      });
    }
    const email = canonicalEmail(rawEmail);

    // --- Throttle by network -------------------------------------------------
    const since24h = new Date(Date.now() - 86400000).toISOString();
    const { count: attempts } = await sb
      .from("welcome_offer_attempts")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since24h);
    if ((attempts ?? 0) >= MAX_ATTEMPTS_24H) {
      await log("rate_limited", email);
      return json({
        ok: false,
        reason: "rate_limited",
        error: "Too many attempts. Please try again later.",
      });
    }

    // --- Already claimed on this email --------------------------------------
    const { data: existing } = await sb
      .from("welcome_offer_claims")
      .select("code, redeemed, expires_at")
      .ilike("email", email)
      .maybeSingle();
    if (existing) {
      await log("already_claimed", email);
      if (existing.redeemed) {
        return json({
          ok: false,
          reason: "already_used",
          error: "This offer has already been used on that email.",
        });
      }
      return json({ ok: false, reason: "already_claimed", error: "This offer was already sent for that email. Check your inbox for your code." });
    }

    // --- Past purchaser? -----------------------------------------------------
    const { data: pastOrders } = await sb
      .from("orders")
      .select("id")
      .ilike("email", rawEmail)
      .limit(1);
    if ((pastOrders?.length ?? 0) > 0 || (await wooHasOrders(rawEmail))) {
      await log("existing_customer", email);
      return json({
        ok: false,
        reason: "ineligible",
        error: "This offer isn't available for that email.",
      });
    }

    // --- One claim per network / 30 days ------------------------------------
    const sinceCooldown = new Date(Date.now() - IP_COOLDOWN_DAYS * 86400000).toISOString();
    const { count: ipClaims } = await sb
      .from("welcome_offer_claims")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", sinceCooldown);
    if ((ipClaims ?? 0) >= 1) {
      await log("ip_cooldown", email);
      return json({
        ok: false,
        reason: "ineligible",
        error: "This offer has already been claimed on this device.",
      });
    }

    // --- Issue a unique, email-locked, single-use coupon --------------------
    const { code, couponId, expiresAt } = await createWooCoupon(rawEmail);

    const { error: claimError } = await sb.from("welcome_offer_claims").insert({
      email,
      code,
      ip_hash: ipHash,
      woo_coupon_id: couponId,
      expires_at: expiresAt,
    });
    if (claimError && claimError.code !== "23505") throw claimError;

    await sb
      .from("email_signups")
      .insert({ email: rawEmail, source: "welcome_popup" })
      .then(() => undefined, () => undefined);

    await log("issued", email);
    return json({ ok: true, code, expiresAt });
  } catch (e) {
    console.error("[welcome-offer-claim]", e);
    await log("error", null);
    return json({ ok: false, reason: "error", error: "Something went wrong. Please try again." }, 200);
  }
});
