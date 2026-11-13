import { defineTool } from "@lovable.dev/mcp-js";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export default defineTool({
  name: "search_products",
  title: "Search products",
  description:
    "Search Party Planet's catalog by keyword. Returns matching products with name, price, stock status, category, and product URL.",
  inputSchema: {
    query: z.string().min(1).describe("Keyword(s) to match in product name/slug."),
    limit: z.number().int().min(1).max(50).default(10),
    in_stock_only: z.boolean().default(false).describe("Only return products currently in stock."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, limit, in_stock_only }) => {
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_ANON_KEY!,
    );
    // Strip PostgREST filter syntax so the keyword can only match text.
    const term = String(query).replace(/[%*,()"\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
    if (!term) return { content: [{ type: "text", text: "[]" }], structuredContent: { count: 0, products: [] } };
    let q = supabase
      .from("products")
      .select(
        "name,slug,price,regular_price,sale_price,on_sale,stock_status,clean_primary_category,clean_subcategory,main_image_url",
      )
      .or(`name.ilike.%${term}%,slug.ilike.%${term}%`)
      .limit(limit);
    if (in_stock_only) q = q.eq("stock_status", "instock");
    const { data, error } = await q;
    if (error) {
      return { content: [{ type: "text", text: `Search failed: ${error.message}` }], isError: true };
    }
    const rows = (data ?? []).map((p: any) => ({
      name: p.name,
      url: `https://partyplanetbrandon.com/product/${p.slug}`,
      price: p.price,
      on_sale: p.on_sale,
      stock_status: p.stock_status,
      category: p.clean_primary_category,
      subcategory: p.clean_subcategory,
      image: p.main_image_url,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { count: rows.length, products: rows },
    };
  },
});