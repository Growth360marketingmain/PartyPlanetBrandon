// Apply classification rules site-wide.
//
// POST ?page=1&per_page=200
//   - Iterates products in batches.
//   - Re-runs the dictionary normalizer over full_payload.
//   - Computes derived_category_slugs (editorial roll-ups, color, theme,
//     character, license, occasion, holiday) using the same rules as the
//     classification-audit preview.
//   - Writes derived_category_slugs + refreshed normalized attribute columns.
//   - Returns next_page so the admin UI can drive a chained run until done.
//
// Auth: admin bearer OR x-sync-secret (cron).

import { createClient } from "jsr:@supabase/supabase-js@2";
import { loadDictionaries, normalizeProductWithDict } from "../_shared/normalizer_v2.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function buildDerivedSlugs(name: string, currentSlugs: string[], norm: any): string[] {
  const out = new Set<string>();
  const title = (name ?? "").toLowerCase();
  const has = (kw: string) => title.includes(kw) || currentSlugs.some((s) => s.includes(kw));

  if (has("balloon")) out.add("balloons");
  if (has("bouquet")) out.add("balloon-bouquets");
  if (has("costume")) out.add("costumes");
  if (has("plate") || has("napkin") || has("cup") || has("tableware") || has("cutlery")) {
    out.add("party-supplies");
    out.add("tableware");
  }
  if (has("decor") || has("banner") || has("garland") || has("backdrop") || has("centerpiece")) {
    out.add("decorations");
  }
  if (has("candy") || has("favor")) out.add("candy-favors");
  if (has("birthday")) out.add("birthdays");
  if (has("wedding")) out.add("weddings");
  if (has("graduation")) out.add("graduation");
  if (has("baby-shower") || title.includes("baby shower")) out.add("baby-shower");

  for (const t of norm.theme ?? []) out.add(`theme-${slugify(t)}`);
  for (const c of norm.character_name ?? []) out.add(slugify(c));
  for (const l of norm.license ?? []) out.add(slugify(l));
  for (const o of norm.occasion ?? []) out.add(slugify(o));
  for (const h of norm.holiday ?? []) {
    out.add(slugify(h));
    out.add("seasonal");
  }
  for (const fam of norm.color_family ?? []) out.add(`color-${slugify(fam)}`);

  // Strip any that already exist as a Woo category to keep "derived" = additive.
  for (const s of currentSlugs) out.delete(s);
  return Array.from(out).filter(Boolean);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Auth
  const cronSecret = (Deno.env.get("WOO_SYNC_SECRET") ?? "").trim();
  const headerSecret = (req.headers.get("x-sync-secret") ?? "").trim();
  const isCron = !!cronSecret && headerSecret === cronSecret;
  const authH = req.headers.get("Authorization") ?? "";
  if (!isCron && !authH.startsWith("Bearer ")) {
    return json(401, { error: "Unauthorized" });
  }

  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const perPage = Math.min(500, Math.max(50, parseInt(url.searchParams.get("per_page") || "200", 10)));
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const t0 = Date.now();

  try {
    const dict = await loadDictionaries(supabase);
    const { data: rows, error: rErr, count } = await supabase
      .from("products")
      .select("woo_id,name,category_slugs,full_payload", { count: "exact" })
      .order("woo_id", { ascending: true })
      .range(from, to);
    if (rErr) throw new Error("fetch: " + rErr.message);

    let updated = 0;
    for (const r of rows ?? []) {
      const norm = normalizeProductWithDict(r.full_payload ?? {}, r.category_slugs ?? [], dict);
      const derived = buildDerivedSlugs(r.name ?? "", r.category_slugs ?? [], norm);
      const { error: uErr } = await supabase.from("products").update({
        derived_category_slugs: derived,
        sku: norm.sku,
        brand: norm.brand,
        product_type_norm: norm.product_type_norm,
        color_family: norm.color_family,
        color_exact: norm.color_exact,
        size_norm: norm.size_norm,
        size_group: norm.size_group,
        pack_count: norm.pack_count,
        material: norm.material,
        theme: norm.theme,
        character_name: norm.character_name,
        license: norm.license,
        occasion: norm.occasion,
        holiday: norm.holiday,
        audience_gender: norm.audience_gender,
        age_group: norm.age_group,
        balloon_type: norm.balloon_type,
        inflation_type: norm.inflation_type,
        tags_norm: norm.tags_norm,
      }).eq("woo_id", r.woo_id);
      if (!uErr) updated++;
    }

    const total = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const done = page >= totalPages;
    return json(200, {
      ok: true,
      page,
      per_page: perPage,
      total,
      total_pages: totalPages,
      updated,
      next_page: done ? null : page + 1,
      done,
      elapsed_ms: Date.now() - t0,
    });
  } catch (e) {
    return json(500, { error: e instanceof Error ? e.message : String(e) });
  }
});