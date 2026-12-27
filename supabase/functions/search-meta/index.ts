import { createClient } from "npm:@supabase/supabase-js@2";
import { blockedCrawlerResponse, isBlockedCrawler } from "../_shared/crawlers.ts";
import { gateRefusedResponse, passesStorefrontGate } from "../_shared/storefrontGate.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown, cache?: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      ...(cache ? { "Cache-Control": cache } : {}),
    },
  });

// Seed list shown until the site has enough real search history.
const SEED_POPULAR = [
  "balloons",
  "birthday",
  "halloween costumes",
  "number balloons",
  "baby shower",
  "graduation",
  "helium",
  "pinata",
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Skip database work and response bytes for automated traffic we don't serve.
  if (isBlockedCrawler(req)) return blockedCrawlerResponse(corsHeaders);
  if ((req.method === "GET" || req.method === "HEAD") && !(await passesStorefrontGate(req))) return gateRefusedResponse(corsHeaders);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const query = typeof body?.query === "string" ? body.query.trim().slice(0, 80) : "";
      const results = Number.isFinite(Number(body?.results)) ? Number(body.results) : null;
      if (query.length < 2) return json(200, { ok: true, skipped: true });
      await supabase.from("search_queries").insert({ query: query.toLowerCase(), results });
      return json(200, { ok: true });
    }

    const { data, error } = await supabase.rpc("popular_searches", { days: 30, max_results: 8 });
    if (error) {
      console.error("[search-meta] popular_searches failed:", error.message);
      return json(200, { popular: SEED_POPULAR }, "public, max-age=600");
    }
    const rows = (data ?? []) as { query: string; hits: number }[];
    const popular = rows.map((r) => r.query);
    const merged = [...popular, ...SEED_POPULAR.filter((s) => !popular.includes(s))].slice(0, 8);
    return json(200, { popular: merged }, "public, max-age=600, s-maxage=600");
  } catch (err) {
    console.error("[search-meta] error:", err instanceof Error ? err.message : String(err));
    return json(200, { popular: SEED_POPULAR });
  }
});
