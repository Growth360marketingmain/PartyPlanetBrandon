// Repairs product photos that exist in WooCommerce but are missing from our
// mirror. Woo/host page caching can return a product snapshot taken just
// before a photo was attached, so the webhook stores an image-less payload and
// nothing ever re-fetches it. This job re-checks every image-less product
// against Woo (cache-busted) and fills in whatever Woo actually has.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { wooJson } from "../_shared/woo.ts";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const secret = Deno.env.get("WOO_SYNC_SECRET") ?? "";
  const provided = req.headers.get("x-sync-secret") ?? "";
  if (!secret || provided !== secret) return json(401, { error: "Unauthorized" });

  const url = new URL(req.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 1000) || 1000, 5000);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data: rows, error } = await supabase
    .from("products")
    .select("woo_id, product_type, full_payload")
    .eq("status", "publish")
    .or("main_image_url.is.null,main_image_url.eq.")
    .order("date_modified", { ascending: false })
    .limit(limit);
  if (error) return json(500, { error: error.message });

  const parents = (rows ?? []).filter((r) => r.product_type !== "variation");
  const variations = (rows ?? []).filter((r) => r.product_type === "variation");

  let checked = 0;
  let fixed = 0;
  const fixedIds: number[] = [];

  // Parents / simple products — batched via ?include=
  for (let i = 0; i < parents.length; i += 50) {
    const batch = parents.slice(i, i + 50);
    const ids = batch.map((b) => b.woo_id).join(",");
    let woo: any[] = [];
    try {
      woo = await wooJson<any[]>(
        `/products?include=${ids}&per_page=50&_fields=id,images&_cb=${Date.now()}`,
      );
    } catch (e) {
      console.error("[woo-image-backfill] batch fetch failed:", (e as Error).message);
      continue;
    }
    checked += batch.length;
    for (const p of woo) {
      const img = Array.isArray(p.images) ? p.images[0] : null;
      if (!img?.src) continue;
      const local = batch.find((b) => b.woo_id === p.id);
      const payload = (local?.full_payload ?? {}) as Record<string, unknown>;
      const { error: upErr } = await supabase
        .from("products")
        .update({
          main_image_url: img.src,
          main_image_alt: img.alt ?? null,
          full_payload: { ...payload, images: p.images },
        })
        .eq("woo_id", p.id);
      if (upErr) {
        console.error(`[woo-image-backfill] update ${p.id} failed:`, upErr.message);
        continue;
      }
      fixed++;
      fixedIds.push(p.id);
    }
  }

  // Variation rows mirrored into `products` — Woo exposes their photo on the
  // variation endpoint, so look them up through their parent.
  for (const v of variations) {
    const parentId = (v.full_payload as any)?.parent_id;
    if (!parentId) continue;
    try {
      const fresh = await wooJson<any>(
        `/products/${parentId}/variations/${v.woo_id}?_cb=${Date.now()}`,
      );
      checked++;
      const img = Array.isArray(fresh?.image) ? fresh.image[0] : fresh?.image;
      if (!img?.src) continue;
      await supabase
        .from("products")
        .update({ main_image_url: img.src, main_image_alt: img.alt ?? null })
        .eq("woo_id", v.woo_id);
      await supabase
        .from("product_variations")
        .update({ image_url: img.src, image_alt: img.alt ?? null })
        .eq("woo_variation_id", v.woo_id);
      fixed++;
      fixedIds.push(v.woo_id);
    } catch (e) {
      console.error(`[woo-image-backfill] variation ${v.woo_id}:`, (e as Error).message);
    }
  }

  console.log(`[woo-image-backfill] checked=${checked} fixed=${fixed}`);
  return json(200, { ok: true, checked, fixed, fixed_ids: fixedIds.slice(0, 100) });
});
