import { defineTool } from "@lovable.dev/mcp-js";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export default defineTool({
  name: "get_product",
  title: "Get product details",
  description:
    "Fetch full details for a single Party Planet product by its slug (the last part of the product URL).",
  inputSchema: {
    slug: z.string().min(1).describe("Product slug, e.g. 'happy-birthday-mylar-bouquet'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug }) => {
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_ANON_KEY!,
    );
    const { data, error } = await supabase
      .from("products")
      .select(
        "name,slug,description,short_description,price,regular_price,sale_price,on_sale,stock_status,stock_quantity,clean_primary_category,clean_subcategory,clean_color_family,clean_balloon_type,clean_balloon_size,main_image_url,category_names",
      )
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      return { content: [{ type: "text", text: `Lookup failed: ${error.message}` }], isError: true };
    }
    if (!data) {
      return { content: [{ type: "text", text: `No product found with slug "${slug}".` }], isError: true };
    }
    const product = {
      ...data,
      url: `https://partyplanetbrandon.lovable.app/product/${data.slug}`,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
      structuredContent: { product },
    };
  },
});