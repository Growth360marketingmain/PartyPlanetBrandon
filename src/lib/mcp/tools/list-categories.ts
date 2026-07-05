import { defineTool } from "@lovable.dev/mcp-js";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export default defineTool({
  name: "list_categories",
  title: "List product categories",
  description:
    "List Party Planet's product categories (name, slug, parent, product count). Useful before searching or browsing.",
  inputSchema: {
    parent_slug: z
      .string()
      .optional()
      .describe("Optional parent category slug to list only its subcategories."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ parent_slug }) => {
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_ANON_KEY!,
    );
    const { data, error } = await supabase
      .from("woo_categories")
      .select("id,name,slug,parent_id,product_count,depth")
      .order("product_count", { ascending: false })
      .limit(200);
    if (error) {
      return { content: [{ type: "text", text: `Query failed: ${error.message}` }], isError: true };
    }
    let rows = data ?? [];
    if (parent_slug) {
      const parent = rows.find((r: any) => r.slug === parent_slug);
      if (!parent) {
        return { content: [{ type: "text", text: `Parent category "${parent_slug}" not found.` }], isError: true };
      }
      rows = rows.filter((r: any) => r.parent_id === (parent as any).id);
    }
    const out = rows.map((c: any) => ({
      name: c.name,
      slug: c.slug,
      product_count: c.product_count,
      url: `https://partyplanetbrandon.lovable.app/shop/${c.slug}`,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(out, null, 2) }],
      structuredContent: { categories: out },
    };
  },
});