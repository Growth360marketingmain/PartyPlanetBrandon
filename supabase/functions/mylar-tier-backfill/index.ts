// One-shot backfill: derive a mylar tier slug for every product in the
// `mylar` or `shapes` Woo category and merge it into derived_category_slugs.
// Latex products are skipped. Idempotent — safe to re-run.
//
// Auth: admin bearer OR x-sync-secret.
//
// GET/POST  ?dry=1  → report only, no writes
//           ?limit=N → cap rows scanned (default: all)

import { createClient } from "npm:@supabase/supabase-js@2";
import { deriveMylarTierSlug, deriveShapeLeafSlugs, SHAPE_LEAF_SLUGS } from "../_shared/mylarTierRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sync-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function authorize(req: Request, supabase: any): Promise<boolean> {
  const sync = req.headers.get("x-sync-secret");
  if (sync && sync === Deno.env.get("WOO_SYNC_SECRET")) return true;
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  const { data: { user } } = await supabase.auth.getUser(auth.slice(7));
  if (!user) return false;
  const { data: roles } = await supabase
    .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
  return !!roles?.length;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  if (!(await authorize(req, supabase))) return json(401, { error: "Unauthorized" });

  const url = new URL(req.url);
  const dry = url.searchParams.get("dry") === "1";
  const limit = Number(url.searchParams.get("limit") ?? 0);

  // Pull only mylar/shape candidates. Paginate past PostgREST's 1000-row cap.
  const rows: Array<{ id: string; name: string | null; category_slugs: string[] | null; derived_category_slugs: string[] | null }> = [];
  const pageSize = 1000;
  let from = 0;
  while (true) {
    let q = supabase
      .from("products")
      .select("id, name, category_slugs, derived_category_slugs")
      .or("category_slugs.cs.{mylar},category_slugs.cs.{shapes}")
      .order("id")
      .range(from, from + pageSize - 1);
    const { data, error } = await q;
    if (error) return json(500, { error: error.message });
    if (!data?.length) break;
    rows.push(...data);
    if (data.length < pageSize) break;
    if (limit > 0 && rows.length >= limit) break;
    from += pageSize;
  }
  const scanRows = limit > 0 ? rows.slice(0, limit) : rows;

  const counts: Record<string, number> = {
    standard: 0, "super-shape": 0, jumbo: 0, "jumbo-plus": 0, "airloonz-airwalker": 0,
    orbz: 0, cubez: 0, diamondz: 0,
  };
  let updated = 0;
  let unchanged = 0;
  let unparseable = 0;
  const skippedExamples: string[] = [];

  const ALL_TIERS = ["standard", "super-shape", "jumbo", "jumbo-plus", "airloonz-airwalker"];
  const ALL_DERIVED = [...ALL_TIERS, ...SHAPE_LEAF_SLUGS];

  // First pass: classify, accumulate writes.
  const writes: Array<{ id: string; next: string[] }> = [];
  for (const r of scanRows) {
    const tier = deriveMylarTierSlug({ name: r.name, categorySlugs: r.category_slugs ?? [] });
    const leaves = deriveShapeLeafSlugs({ name: r.name, categorySlugs: r.category_slugs ?? [] });
    const existing: string[] = r.derived_category_slugs ?? [];
    // Strip any stale tier/shape-leaf slugs so misclassified products get corrected.
    const cleaned = existing.filter((s) => !ALL_DERIVED.includes(s));
    if (!tier && leaves.length === 0) {
      const slugs = (r.category_slugs ?? []).map((s: string) => s.toLowerCase());
      if (!slugs.includes("latex")) {
        unparseable++;
        if (skippedExamples.length < 25) skippedExamples.push(r.name);
      }
      // Even unparseable: if it had a stale tier, clear it.
      if (cleaned.length !== existing.length) {
        if (!dry) writes.push({ id: r.id, next: cleaned });
        else updated++;
      }
      continue;
    }
    if (tier) counts[tier]++;
    for (const leaf of leaves) counts[leaf]++;
    const merged = new Set<string>(cleaned);
    if (tier) merged.add(tier);
    for (const leaf of leaves) merged.add(leaf);
    const next = Array.from(merged);
    // Equal sets (same length, same members) → unchanged.
    const same = next.length === existing.length && next.every((s) => existing.includes(s));
    if (same) { unchanged++; continue; }
    if (dry) { updated++; continue; }
    writes.push({ id: r.id, next });
  }

  // Parallel batched writes to stay under wall-clock limits.
  const concurrency = 25;
  for (let i = 0; i < writes.length; i += concurrency) {
    const chunk = writes.slice(i, i + concurrency);
    const results = await Promise.all(chunk.map((w) =>
      supabase.from("products").update({ derived_category_slugs: w.next }).eq("id", w.id)
    ));
    for (const res of results) {
      if (res.error) return json(500, { error: res.error.message, doneSoFar: updated });
      updated++;
    }
  }

  return json(200, {
    dry,
    scanned: scanRows.length,
    updated,
    unchanged,
    unparseable,
    counts,
    skippedExamples,
  });
});