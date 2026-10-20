import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createOpenAI } from "npm:@ai-sdk/openai@2";
import { streamText, Output, jsonSchema } from "npm:ai@5";
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId } from "../_shared/run-id.ts";

// AI party planner: gathers real in-stock products for the occasion/colors
// from the storefront snapshot, lets Lovable AI curate a complete basket,
// then validates every pick against that pool (no invented products/prices).

const MODEL = "openai/gpt-6-astra";
const GATEWAY = "https://ai.gateway.lovable.dev/v1";

const OCCASION_SLUGS: Record<string, { slugs: string[]; words: string[] }> = {
  "birthday": { slugs: ["birthdays", "birthday-balloons", "milestone-birthday"], words: ["birthday"] },
  "baby shower": { slugs: ["baby-shower"], words: ["baby", "shower", "oh baby", "it's a boy", "it's a girl"] },
  "gender reveal": { slugs: ["baby-shower"], words: ["gender reveal", "boy or girl", "he or she"] },
  "graduation": { slugs: ["graduation", "generic-graduation", "graduation-balloons"], words: ["grad", "congrat"] },
  "halloween": { slugs: ["halloween"], words: ["halloween", "spooky"] },
  "wedding": { slugs: [], words: ["wedding", "bride", "mr & mrs", "just married"] },
  "bridal shower": { slugs: [], words: ["bridal", "bride", "engaged"] },
  "anniversary": { slugs: [], words: ["anniversary", "love"] },
  "retirement": { slugs: ["retirement"], words: ["retire"] },
  "christmas": { slugs: ["christmas-seasonal"], words: ["christmas", "holiday"] },
};

const COLS =
  "woo_id,name,slug,price,sale_price,main_image_url,category_slugs,product_type,pack_count,color_family,stock_status";

type Row = {
  woo_id: number; name: string; slug: string; price: number | null; sale_price: number | null;
  main_image_url: string | null; category_slugs: string[] | null; product_type: string | null;
  pack_count: number | null; color_family: string[] | null;
};

const clean = (s: string) => s.replace(/&amp;/g, "&").replace(/[‚Äö√Ñ√¨√∫√π]+/g, " ").replace(/\s+/g, " ").trim();
const priceOf = (r: Row) => Number(r.sale_price || r.price || 0);
const needsOptions = (r: Row) => {
  const c = r.category_slugs ?? [];
  return r.product_type === "variable" || c.includes("bouquets") || c.includes("mylar") ||
    /bouquet/i.test(r.name);
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

const schema = jsonSchema<{
  title: string; summary: string; palette: string[];
  sections: Array<{ name: string; items: Array<{ id: number; quantity: number; why: string }> }>;
  tips: string[]; timeline: string[];
}>({
  type: "object", additionalProperties: false,
  required: ["title", "summary", "palette", "sections", "tips", "timeline"],
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    palette: { type: "array", items: { type: "string" } },
    sections: {
      type: "array",
      items: {
        type: "object", additionalProperties: false, required: ["name", "items"],
        properties: {
          name: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object", additionalProperties: false, required: ["id", "quantity", "why"],
              properties: { id: { type: "integer" }, quantity: { type: "integer" }, why: { type: "string" } },
            },
          },
        },
      },
    },
    tips: { type: "array", items: { type: "string" } },
    timeline: { type: "array", items: { type: "string" } },
  },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const occasion = String(body.occasion ?? "").trim().slice(0, 40);
  const guests = Math.max(1, Math.min(300, Math.round(Number(body.guests) || 0)));
  const colors = (Array.isArray(body.colors) ? body.colors : []).map((c) => String(c).slice(0, 20)).filter(Boolean).slice(0, 3);
  const budget = Number(body.budget) > 0 ? Math.min(10000, Number(body.budget)) : null;
  const theme = String(body.theme ?? "").replace(/[%,()*]/g, " ").trim().slice(0, 80);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date ?? "")) ? String(body.date) : null;
  if (!occasion || !guests) return json({ error: "Tell us the occasion and number of guests." }, 400);

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return json({ error: "The planner isn't set up yet." }, 500);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const occ = OCCASION_SLUGS[occasion.toLowerCase()] ?? { slugs: [], words: [occasion.toLowerCase()] };
  const base = () => sb.from("storefront_products").select(COLS).eq("stock_status", "instock").gt("price", 0);
  const nameOr = (words: string[]) => words.map((w) => `name.ilike.%${w.replace(/[%,()]/g, "")}%`).join(",");
  const colorWords = colors.map((c) => c.toLowerCase());

  const queries = [
    // Everything themed for the occasion.
    occ.slugs.length
      ? base().overlaps("category_slugs", occ.slugs).order("total_sales", { ascending: false }).limit(220)
      : base().or(nameOr(occ.words)).order("total_sales", { ascending: false }).limit(220),
    base().or(nameOr(occ.words)).order("total_sales", { ascending: false }).limit(120),
    // Solid-color tableware to pair with themed pieces.
    base().or(nameOr(["plates", "cups", "napkins", "table cover", "tablecover", "cutlery", "forks", "spoons", "tablecloth"]))
      .order("total_sales", { ascending: false }).limit(140),
    // Latex balloons, weights, bouquets, decor, favors.
    base().overlaps("category_slugs", ["latex"]).order("total_sales", { ascending: false }).limit(50),
    base().overlaps("category_slugs", ["balloon-weights"]).order("total_sales", { ascending: false }).limit(8),
    base().overlaps("category_slugs", ["bouquets"]).order("total_sales", { ascending: false }).limit(16),
    base().overlaps("category_slugs", ["party-favors", "favor-bags"]).order("total_sales", { ascending: false }).limit(40),
    base().or(nameOr(["banner", "centerpiece", "garland", "honeycomb", "streamer", "confetti", "backdrop", "cake topper", "hanging"]))
      .order("total_sales", { ascending: false }).limit(80),
  ];
  if (theme) queries.push(base().or(nameOr(theme.split(/\s+/).filter((w) => w.length > 2).slice(0, 4))).limit(80));

  const results = await Promise.all(queries);
  const pool = new Map<number, Row>();
  for (const r of results) for (const row of (r.data ?? []) as Row[]) {
    if (!pool.has(row.woo_id) && priceOf(row) > 0) pool.set(row.woo_id, row);
  }
  if (!pool.size) return json({ error: "We couldn't find products for that right now. Please try again." }, 503);

  // Colors help the model; keep the list compact.
  const lines = [...pool.values()].slice(0, 600).map((r) => {
    const tags = [
      ...(r.category_slugs ?? []).filter((c) => !["themes-occasions", "party-supplies", "uncategorized"].includes(c)).slice(0, 3),
      ...(r.color_family ?? []).slice(0, 2).map((c) => `color:${c}`),
      needsOptions(r) ? "PICK-OPTIONS" : "",
      r.main_image_url ? "" : "NO-PHOTO",
    ].filter(Boolean).join(",");
    return `${r.woo_id}|${clean(r.name)}|$${priceOf(r).toFixed(2)}|${r.pack_count ? `${r.pack_count}ct` : ""}|${tags}`;
  });

  const instructions = `You are the expert party planner at Party Planet, a party store in Brandon, FL. Build a complete, high-quality, ready-to-buy party basket using ONLY products from the catalog list (format: id|name|price|pack|tags). Rules:
- Match the occasion first (e.g. baby shower → baby shower themed items). Coordinate one cohesive look: themed plates/cups/napkins from the SAME design line when available, solid-color pieces in the shopper's colors to fill gaps.
- Cover every category that applies, each as its own section: Tableware (dessert plates, dinner plates, cups, napkins), Table covers & cutlery, Decorations (banner, centerpieces, hanging decor, cake topper), Balloons (latex bags in the colors, plus a balloon weight), Balloon bouquets (1–2 items tagged PICK-OPTIONS that fit), Favors & games (for showers include games/advice cards when available).
- Quantities: tableware packs must cover every guest (packs = ceil(guests / pack count); assume 8 if no count). Decorations usually 1–3.
- Keep the total near the budget if one is given, without going over by more than 10%.
- "why" is one short, warm selling sentence (max 18 words). Tips: 4 practical hosting tips. Timeline: 4 short prep steps relative to the party date.
- Tips are hosting and decorating advice only — never mention prices, inflation, store services or policies.
- Strongly prefer items without the NO-PHOTO tag; use a NO-PHOTO item only when nothing comparable has a photo.
- Never invent product ids. Use 12–24 items total.`;

  const prompt = `Occasion: ${occasion}
Guests: ${guests}
Colors: ${colors.join(", ") || "shopper has no preference — pick a palette that suits the occasion"}
Theme notes: ${theme || "none"}
Budget: ${budget ? `$${budget}` : "no set budget — recommend a complete but sensible basket"}
Party date: ${date ?? "not set"}

Catalog:
${lines.join("\n")}`;

  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req));
  const provider = createOpenAI({
    baseURL: GATEWAY, apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });

  let text = "";
  let failure: { status: number; message: string } | null = null;
  try {
    const result = streamText({
      model: provider.responses(MODEL),
      system: instructions,
      prompt,
      abortSignal: req.signal,
      experimental_output: Output.object({ schema }),
      onError: ({ error }) => {
        const e = error as { statusCode?: number; message?: string };
        failure = { status: e.statusCode ?? 500, message: e.message ?? "AI error" };
      },
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
    });
    text = await result.text;
  } catch (e) {
    const err = e as { statusCode?: number; message?: string };
    failure = { status: err.statusCode ?? 500, message: err.message ?? "AI error" };
  }
  if (failure || !text) {
    const f = failure as { status: number; message: string } | null;
    console.error("party-planner AI failure", f);
    const status = f?.status ?? 502;
    const msg = status === 402 ? "The planner is temporarily unavailable. Please try again later."
      : status === 429 ? "Lots of people are planning right now — please try again in a minute."
      : "The planner couldn't build a plan just now. Please try again.";
    return json({ error: msg }, status === 402 || status === 429 || status === 403 ? status : 502);
  }

  // deno-lint-ignore no-explicit-any
  let plan: any;
  try { plan = JSON.parse(text); } catch { return json({ error: "The planner couldn't build a plan just now. Please try again." }, 502); }

  const seen = new Set<number>();
  const sections = (plan.sections ?? []).map((s: { name: string; items: Array<{ id: number; quantity: number; why: string }> }) => ({
    name: String(s.name).slice(0, 60),
    items: (s.items ?? []).flatMap((i) => {
      const r = pool.get(Number(i.id));
      if (!r || seen.has(r.woo_id)) return [];
      seen.add(r.woo_id);
      return [{
        wooId: r.woo_id, slug: r.slug, name: clean(r.name), image: r.main_image_url ?? "",
        price: priceOf(r), regularPrice: Number(r.price || 0), categorySlugs: r.category_slugs ?? [],
        quantity: Math.max(1, Math.min(50, Math.round(Number(i.quantity) || 1))),
        why: String(i.why ?? "").slice(0, 160), needsOptions: needsOptions(r),
      }];
    }),
  })).filter((s: { items: unknown[] }) => s.items.length);

  return json({
    title: String(plan.title ?? "").slice(0, 80),
    summary: String(plan.summary ?? "").slice(0, 400),
    palette: (plan.palette ?? []).slice(0, 5).map((p: string) => String(p).slice(0, 20)),
    sections,
    tips: (plan.tips ?? []).slice(0, 5).map((t: string) => String(t).slice(0, 200)),
    timeline: (plan.timeline ?? []).slice(0, 5).map((t: string) => String(t).slice(0, 160)),
  });
});
