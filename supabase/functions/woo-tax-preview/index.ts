import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { wooJson } from "../_shared/woo.ts";

// Preview sales tax for a given destination using WooCommerce-configured tax rates.
// Does NOT create an order — used to show an estimate in Cart/Checkout.
// The authoritative tax value comes back from Woo when we POST /orders.

type Body = {
  subtotal: number;         // dollars, after discount not required — we accept discount separately
  discount?: number;        // dollars
  shipping?: number;        // dollars
  destination?: {
    country?: string;       // default US
    state?: string;         // 2-letter, defaults to store state (FL)
    postcode?: string;
    city?: string;
  };
};

type WooTaxRate = {
  id: number;
  country: string;
  state: string;
  postcode: string;
  city: string;
  rate: string;             // e.g. "7.5000"
  name: string;
  priority: number;
  compound: boolean;
  shipping: boolean;
  order: number;
  class: string;
};

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function matchesLocation(r: WooTaxRate, dest: { country: string; state: string; postcode: string; city: string }) {
  const cc = (r.country || "").toUpperCase();
  if (cc && cc !== "*" && cc !== dest.country) return false;
  const st = (r.state || "").toUpperCase();
  if (st && st !== "*" && st !== dest.state) return false;
  const pc = (r.postcode || "").trim();
  if (pc && pc !== "*" && pc !== dest.postcode) return false;
  const ct = (r.city || "").trim().toUpperCase();
  if (ct && ct !== "*" && ct !== dest.city) return false;
  return true;
}

// In-memory cache of tax rates per warm edge-function instance.
// Woo tax rates change rarely; a 10-minute TTL keeps the preview fast
// without holding onto stale rates for long.
const RATE_CACHE_TTL_MS = 10 * 60 * 1000;
const rateCache = new Map<string, { at: number; rates: WooTaxRate[] }>();
async function getTaxRatesCached(country: string): Promise<WooTaxRate[]> {
  const key = country.toUpperCase();
  const hit = rateCache.get(key);
  if (hit && Date.now() - hit.at < RATE_CACHE_TTL_MS) return hit.rates;
  const rates = await wooJson<WooTaxRate[]>(
    `/taxes?per_page=100&class=standard&country=${encodeURIComponent(key)}`,
  );
  const arr = Array.isArray(rates) ? rates : [];
  rateCache.set(key, { at: Date.now(), rates: arr });
  return arr;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = (await req.json().catch(() => null)) as Body | null;
    if (!body) return json({ error: "Invalid request" }, 400);

    const subtotal = Math.max(0, Number(body.subtotal) || 0);
    const discount = Math.max(0, Number(body.discount) || 0);
    const shipping = Math.max(0, Number(body.shipping) || 0);
    const taxable = Math.max(0, subtotal - discount);

    const dest = {
      country: (body.destination?.country || "US").toUpperCase(),
      state: (body.destination?.state || "FL").toUpperCase(),
      postcode: (body.destination?.postcode || "").trim(),
      city: (body.destination?.city || "").trim().toUpperCase(),
    };

    // Pull standard-class tax rates for this country. Woo returns paginated results.
    let all: WooTaxRate[] = [];
    try {
      const first = await wooJson<WooTaxRate[]>(
        `/taxes?per_page=100&class=standard&country=${encodeURIComponent(dest.country)}`,
      );
      if (Array.isArray(first)) all = first;
    } catch (e) {
      console.error("[woo-tax-preview] /taxes fetch failed", e);
      return json({
        taxAmount: 0, taxRate: 0, matched: [], destination: dest,
        error: "Could not load tax rates",
      });
    }

    const matches = all
      .filter((r) => matchesLocation(r, dest))
      .sort((a, b) => a.priority - b.priority || a.order - b.order);

    // Woo semantics: within a priority, sum matching rates. We flatten by summing all matches
    // (typical US config: one state rate + optional county/city rate at higher priorities).
    // Compound rates apply on top of running total; non-compound apply on base.
    let taxOnItems = 0;
    let taxOnShipping = 0;
    let runningBase = taxable;
    const breakdown: Array<{ name: string; rate: number; amount: number }> = [];

    for (const r of matches) {
      const rate = Number(r.rate) / 100;
      if (!Number.isFinite(rate) || rate <= 0) continue;
      const base = r.compound ? runningBase : taxable;
      const itemTax = base * rate;
      const shipTax = r.shipping && shipping > 0 ? shipping * rate : 0;
      taxOnItems += itemTax;
      taxOnShipping += shipTax;
      if (r.compound) runningBase += itemTax;
      breakdown.push({
        name: r.name || `${r.state || dest.state} Tax`,
        rate: Number((rate * 100).toFixed(4)),
        amount: Math.round((itemTax + shipTax) * 100) / 100,
      });
    }

    const taxAmount = Math.round((taxOnItems + taxOnShipping) * 100) / 100;
    const effectiveRate = taxable > 0 ? Math.round((taxOnItems / taxable) * 10000) / 100 : 0;

    return json({
      taxAmount,
      taxRate: effectiveRate,
      taxOnShipping: Math.round(taxOnShipping * 100) / 100,
      breakdown,
      destination: dest,
      matched: matches.length,
    });
  } catch (e) {
    console.error("[woo-tax-preview]", e);
    return json({ error: e instanceof Error ? e.message : "Tax preview failed" }, 500);
  }
});