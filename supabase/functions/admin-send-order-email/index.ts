import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { requireAdmin } from "../_shared/adminAuth.ts";
import { TEMPLATES } from "../_shared/transactional-email-templates/registry.ts";
import { sendAppEmail } from "../_shared/transactional-email-templates/send-and-log.ts";

// Admin-only: lets staff re-send an order status email from the admin UI.
// The template must be a registered app template; recipients are validated.

const BodySchema = z.object({
  templateName: z.string().min(1).max(100),
  recipientEmail: z.string().email().optional(),
  idempotencyKey: z.string().min(1).max(200).optional(),
  templateData: z.record(z.unknown()).optional(),
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireAdmin(req, corsHeaders);
  if (auth instanceof Response) return auth;

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return json({ error: parsed.error.flatten().fieldErrors }, 400);
  }
  const { templateName, recipientEmail, idempotencyKey, templateData } = parsed.data;

  const template = TEMPLATES[templateName];
  if (!template) return json({ error: `Unknown template '${templateName}'` }, 400);
  if (!template.to && !recipientEmail) {
    return json({ error: "recipientEmail is required for this template" }, 400);
  }

  const result = await sendAppEmail(templateName, recipientEmail ?? "", {
    idempotencyKey,
    templateData: (templateData ?? {}) as Record<string, unknown>,
  });

  if (result.sent) return json({ success: true });
  if (result.reason === "recipient_suppressed") {
    return json({ success: false, reason: "recipient_suppressed" }, 200);
  }
  return json({ error: result.error }, 502);
});
