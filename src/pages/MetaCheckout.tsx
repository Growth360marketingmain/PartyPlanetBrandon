import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/woo/cart-store";
import { isMylarBalloon } from "@/lib/woo/mylar";
import { parseMetaProducts } from "@/lib/meta-checkout";

/**
 * Checkout URL for Facebook / Instagram Shops.
 * Meta calls: /meta-checkout?products=woo-123%3A2%2Cwoo-456%3A1&coupon=CODE
 * Simple in-stock items go straight into the cart; items needing choices
 * (sizes, inflation, bouquets) are sent to their product page.
 */
const MetaCheckout = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const ran = useRef(false);
  const [message, setMessage] = useState("Getting your cart ready…");

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    (async () => {
      const lines = parseMetaProducts(params.get("products"));
      const coupon = (params.get("coupon") ?? "").trim();
      if (coupon) {
        try { window.sessionStorage.setItem("pp-pending-coupon", coupon); } catch { /* ignore */ }
      }
      if (lines.length === 0) { navigate("/shop", { replace: true }); return; }

      const ids = lines.map((l) => l.wooId);
      const { data } = await supabase
        .from("storefront_products")
        .select("woo_id,name,slug,price,sale_price,regular_price,main_image_url,stock_status,stock_quantity,manage_stock,product_type,category_slugs,category_names,status")
        .in("woo_id", ids);
      const byId = new Map((data ?? []).map((r: any) => [Number(r.woo_id), r]));

      let added = 0;
      let needsOptions: string | null = null;
      for (const line of lines) {
        const r: any = byId.get(line.wooId);
        if (!r || r.status !== "publish" || r.stock_status === "outofstock") continue;
        const slugs: string[] = r.category_slugs ?? [];
        const isBouquet = slugs.some((s) => s.includes("bouquet"));
        const mylar = isMylarBalloon({ categorySlugs: slugs, categoryNames: r.category_names ?? [], name: r.name });
        if (r.product_type === "variable" || mylar || isBouquet) {
          needsOptions ??= r.slug;
          continue;
        }
        const price = Number(r.sale_price) > 0 ? Number(r.sale_price) : Number(r.price ?? r.regular_price);
        addItem({
          productId: String(r.woo_id),
          slug: r.slug,
          name: r.name,
          image: r.main_image_url ?? "",
          price,
          quantity: line.quantity,
          maxStock: r.manage_stock && Number(r.stock_quantity) > 0 ? Number(r.stock_quantity) : undefined,
          category: slugs[0],
          categorySlugs: slugs,
        });
        added++;
      }

      if (added > 0) navigate("/checkout", { replace: true });
      else if (needsOptions) navigate(`/product/${needsOptions}`, { replace: true });
      else setMessage("Sorry, those items aren't available right now.");
    })();
  }, [params, navigate, addItem]);

  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-lg text-foreground">{message}</p>
      <Link to="/shop" className="text-primary underline">Keep shopping</Link>
    </main>
  );
};

export default MetaCheckout;
