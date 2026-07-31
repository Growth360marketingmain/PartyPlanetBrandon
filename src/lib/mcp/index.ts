import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchProducts from "./tools/search-products";
import getProduct from "./tools/get-product";
import listCategories from "./tools/list-categories";
import storeInfo from "./tools/store-info";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "party-planet-mcp",
  title: "Party Planet",
  version: "0.1.0",
  instructions:
    "Tools for Party Planet, a Tampa balloon and party supply shop. Use `store_info` for policies and fulfillment. Use `list_categories` to browse the catalog, `search_products` to find items by keyword, and `get_product` for full details on a specific product slug.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [searchProducts, getProduct, listCategories, storeInfo],
});