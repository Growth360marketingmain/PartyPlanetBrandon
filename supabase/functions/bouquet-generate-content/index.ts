import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * bouquet-generate-content
 *
 * Drafts a long description, "what you get" bullets, and 3 sample customer
 * reviews for a customizable bouquet. Returns JSON the admin can edit before
 * saving to bouquet_rules.
 *
 * Body: {
 *   productName: string,
 *   shortDescription?: string,
 *   maxBalloons?: number,
 *   includesTransportBag?: boolean,
 *   notes?: string,
 * }
 *
 * Returns: {
 *   description_md: string,
 *   what_you_get: string[],
 *   reviews: [{ author, rating, title, body, date }]
 * }
 */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const body = await req.json();
    const productName = String(body.productName ?? "").trim();
    if (!productName) {
      return new Response(JSON.stringify({ error: "productName required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const sys =
      "You write warm, on-brand product copy for Party Planet — a Tampa balloon shop known for hand-built balloon bouquets. " +
      "Tone: cheerful, confident, concrete. No emojis in descriptions. Avoid generic marketing fluff. " +
      "Reviews must read like real Tampa customers (mention occasions, pickup, delivery, kids, etc.). " +
      "Output STRICT JSON via the provided tool — no extra text.";

    const userMsg = [
      `Product: ${productName}`,
      body.shortDescription ? `Short description: ${body.shortDescription}` : null,
      body.maxBalloons ? `Approx balloon count: ${body.maxBalloons}` : null,
      body.includesTransportBag ? "Ships in a mandatory transport bag (don't oversell — just mention 'arrives in our protective transport bag')." : null,
      body.notes ? `Notes for the writer: ${body.notes}` : null,
      "Write:\n" +
        "1) description_md: 90–140 words, 2 short paragraphs, markdown allowed.\n" +
        "2) what_you_get: 4–6 short bullet strings, each ≤8 words.\n" +
        "3) reviews: exactly 3 reviews. ratings between 4 and 5. Each review 1–3 sentences.",
    ]
      .filter(Boolean)
      .join("\n");

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: userMsg },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "save_bouquet_content",
              description: "Returns the drafted bouquet content.",
              parameters: {
                type: "object",
                properties: {
                  description_md: { type: "string" },
                  what_you_get: {
                    type: "array",
                    items: { type: "string" },
                    minItems: 4,
                    maxItems: 6,
                  },
                  reviews: {
                    type: "array",
                    minItems: 3,
                    maxItems: 3,
                    items: {
                      type: "object",
                      properties: {
                        author: { type: "string" },
                        rating: { type: "number", minimum: 4, maximum: 5 },
                        title: { type: "string" },
                        body: { type: "string" },
                        date: { type: "string", description: "ISO date" },
                      },
                      required: ["author", "rating", "title", "body", "date"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["description_md", "what_you_get", "reviews"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "save_bouquet_content" } },
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      const status = resp.status === 429 || resp.status === 402 ? resp.status : 500;
      const msg =
        resp.status === 429
          ? "AI is rate limited — try again in a minute."
          : resp.status === 402
            ? "AI credits exhausted. Add credits in Lovable workspace."
            : `AI gateway error: ${t.slice(0, 200)}`;
      return new Response(JSON.stringify({ error: msg }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await resp.json();
    const call = data?.choices?.[0]?.message?.tool_calls?.[0];
    const argsStr = call?.function?.arguments;
    if (!argsStr) throw new Error("Model returned no tool call");
    const parsed = JSON.parse(argsStr);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("bouquet-generate-content error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});