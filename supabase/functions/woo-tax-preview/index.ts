import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { computeSalesTax, normalizeTaxDestination, type WooTaxRate } from "../_shared/salesTax.ts";
import { getTaxRatesCached } from "../_shared/taxRates.ts";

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

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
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

    const dest = normalizeTaxDestination(body.destination);

    // Pull standard-class tax rates for this country. Woo returns paginated results.
    let all: WooTaxRate[] = [];
    try {
      all = await getTaxRatesCached(dest.country);
    } catch (e) {
      console.error("[woo-tax-preview] /taxes fetch failed", e);
      return json({
        taxAmount: 0, taxRate: 0, matched: [], destination: dest,
        error: "Could not load tax rates",
      });
    }

    const { taxOnItems, taxOnShipping, breakdown, matched } = computeSalesTax(all, dest, taxable, shipping);

    const taxAmount = Math.round((taxOnItems + taxOnShipping) * 100) / 100;
    const effectiveRate = taxable > 0 ? Math.round((taxOnItems / taxable) * 10000) / 100 : 0;

    return json({
      taxAmount,
      taxRate: effectiveRate,
      taxOnShipping: Math.round(taxOnShipping * 100) / 100,
      breakdown,
      destination: dest,
      matched,
    });
  } catch (e) {
    console.error("[woo-tax-preview]", e);
    return json({ error: e instanceof Error ? e.message : "Tax preview failed" }, 500);
  }
});