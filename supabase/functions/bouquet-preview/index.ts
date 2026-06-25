import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * bouquet-preview
 * Generates a photorealistic preview of a customized bouquet by feeding the
 * base product photo + each picked item's image to Lovable AI (Nano Banana).
 *
 * Body: {
 *   baseImageUrl: string,      // the original bouquet photo
 *   baseName: string,          // e.g. "#1 Standard Bouquet"
 *   picks: Array<{
 *     slotKey: string,         // e.g. "topper", "latex_1"
 *     slotLabel: string,       // e.g. "Topper Balloon"
 *     productName: string,
 *     imageUrl: string | null,
 *   }>
 * }
 * Returns: { imageUrl: string }   // data:image/png;base64,...
 */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const { baseImageUrl, baseName, picks } = await req.json();
    if (!baseImageUrl || !Array.isArray(picks)) {
      return new Response(JSON.stringify({ error: "baseImageUrl and picks[] required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const validPicks = picks.filter((p: any) => p?.imageUrl);
    const pickList = validPicks
      .map(
        (p: any, i: number) =>
          `${i + 2}. ${p.slotLabel}: ${p.productName}`,
      )
      .join("\n");

    const promptText = [
      `Create a single photorealistic product photo of a customized balloon bouquet for "${baseName}".`,
      ``,
      `Reference images (in order):`,
      `1. The base bouquet layout/composition (use this for arrangement, ribbons, weights).`,
      pickList,
      ``,
      `Replace the balloons in the base bouquet with the specific balloons shown in the reference images. Keep the bouquet shape, ribbon, and base from image 1. The result should look like a real product photo on a clean white background — no text overlays, no UI, no watermarks. Square framing.`,
    ].join("\n");

    const content: any[] = [
      { type: "text", text: promptText },
      { type: "image_url", image_url: { url: baseImageUrl } },
      ...validPicks.map((p: any) => ({
        type: "image_url",
        image_url: { url: p.imageUrl },
      })),
    ];

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-image-preview",
        messages: [{ role: "user", content }],
        modalities: ["image", "text"],
      }),
    });

    if (aiResp.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limited. Try again in a moment." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiResp.status === 402) {
      return new Response(
        JSON.stringify({ error: "AI credits exhausted. Add funds in Cloud settings." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (!aiResp.ok) {
      const text = await aiResp.text();
      console.error("AI gateway error", aiResp.status, text);
      return new Response(JSON.stringify({ error: "AI generation failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiResp.json();
    const imageUrl: string | undefined =
      data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    if (!imageUrl) {
      console.error("No image in response", JSON.stringify(data).slice(0, 500));
      return new Response(JSON.stringify({ error: "No image returned" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ imageUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("bouquet-preview error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});