import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type ResyncResult = {
  ok: boolean;
  woo_id?: number;
  type?: string;
  name?: string;
  sku?: string;
  price?: string;
  stock_status?: string;
  variations_synced?: number;
  categories?: { id: number; slug: string; name: string }[];
  error?: string;
};

type ProductRow = {
  id: string;
  woo_id: number;
  name: string;
  product_type: string;
  price: number | null;
  stock_status: string | null;
  category_slugs: string[];
  variation_sizes: string[];
  date_modified: string | null;
  updated_at: string;
};

type VariationRow = {
  woo_variation_id: number;
  sku: string | null;
  price: number | null;
  stock_status: string | null;
  attributes: Array<{ name?: string; option?: string }>;
};

export default function AdminDebug() {
  const [wooId, setWooId] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ResyncResult | null>(null);
  const [product, setProduct] = useState<ProductRow | null>(null);
  const [variations, setVariations] = useState<VariationRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadLocal = async (id: number) => {
    const { data: p } = await supabase
      .from("products")
      .select("id,woo_id,name,product_type,price,stock_status,category_slugs,variation_sizes,date_modified,updated_at")
      .eq("woo_id", id).maybeSingle();
    setProduct((p as any) ?? null);
    const { data: v } = await supabase
      .from("product_variations")
      .select("woo_variation_id,sku,price,stock_status,attributes")
      .eq("woo_product_id", id).order("position", { ascending: true });
    setVariations((v as any) ?? []);
  };

  const onResync = async () => {
    setError(null); setResult(null); setProduct(null); setVariations([]);
    const id = Number(wooId.trim());
    if (!Number.isFinite(id) || id <= 0) { setError("Enter a valid Woo product ID."); return; }
    setBusy(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Login required.");
      const url = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/woo-resync-product`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ woo_id: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
      setResult(json);
      await loadLocal(id);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  const onLoadOnly = async () => {
    setError(null); setResult(null); setProduct(null); setVariations([]);
    const id = Number(wooId.trim());
    if (!Number.isFinite(id) || id <= 0) { setError("Enter a valid Woo product ID."); return; }
    setBusy(true);
    try { await loadLocal(id); } finally { setBusy(false); }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Catalog Debug</h1>
        <p className="text-sm text-muted-foreground">
          Compare the local cached row against WooCommerce, and re-sync a single product on demand.
        </p>
      </div>

      <div className="rounded-md border p-4 space-y-3">
        <label className="block text-sm font-medium">WooCommerce product ID</label>
        <div className="flex gap-2">
          <input
            value={wooId}
            onChange={(e) => setWooId(e.target.value)}
            placeholder="e.g. 12345"
            className="flex-1 rounded-md border px-3 py-2 text-sm bg-background"
          />
          <button
            onClick={onLoadOnly}
            disabled={busy}
            className="rounded-md border px-4 py-2 text-sm hover:bg-accent disabled:opacity-50"
          >
            Load local
          </button>
          <button
            onClick={onResync}
            disabled={busy}
            className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-50"
          >
            {busy ? "Working…" : "Re-sync from Woo"}
          </button>
        </div>
        {error && <p className="text-sm text-destructive">❌ {error}</p>}
      </div>

      {result && (
        <div className="rounded-md border p-4 space-y-2">
          <h2 className="font-semibold">Re-sync result (live Woo)</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-muted-foreground">Name:</span> {result.name}</div>
            <div><span className="text-muted-foreground">Type:</span> {result.type}</div>
            <div><span className="text-muted-foreground">SKU:</span> {result.sku || "—"}</div>
            <div><span className="text-muted-foreground">Price:</span> {result.price || "—"}</div>
            <div><span className="text-muted-foreground">Stock:</span> {result.stock_status}</div>
            <div><span className="text-muted-foreground">Variations synced:</span> {result.variations_synced ?? 0}</div>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">Woo categories:</span>{" "}
            {result.categories?.map((c) => c.slug).join(", ") || "—"}
          </div>
        </div>
      )}

      {product && (
        <div className="rounded-md border p-4 space-y-2">
          <h2 className="font-semibold">Local row (Lovable cache)</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-muted-foreground">Name:</span> {product.name}</div>
            <div><span className="text-muted-foreground">Type:</span> {product.product_type}</div>
            <div><span className="text-muted-foreground">Price:</span> {product.price ?? "—"}</div>
            <div><span className="text-muted-foreground">Stock:</span> {product.stock_status ?? "—"}</div>
            <div><span className="text-muted-foreground">Categories:</span> {product.category_slugs?.join(", ") || "—"}</div>
            <div><span className="text-muted-foreground">Variation sizes:</span> {product.variation_sizes?.join(", ") || "—"}</div>
            <div><span className="text-muted-foreground">Woo modified:</span> {product.date_modified ?? "—"}</div>
            <div><span className="text-muted-foreground">Local updated:</span> {product.updated_at}</div>
          </div>
        </div>
      )}

      {variations.length > 0 && (
        <div className="rounded-md border p-4">
          <h2 className="font-semibold mb-2">Cached variations ({variations.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1 pr-3">Woo ID</th>
                  <th className="py-1 pr-3">SKU</th>
                  <th className="py-1 pr-3">Price</th>
                  <th className="py-1 pr-3">Stock</th>
                  <th className="py-1 pr-3">Attributes</th>
                </tr>
              </thead>
              <tbody>
                {variations.map((v) => (
                  <tr key={v.woo_variation_id} className="border-t">
                    <td className="py-1 pr-3 font-mono">{v.woo_variation_id}</td>
                    <td className="py-1 pr-3">{v.sku || "—"}</td>
                    <td className="py-1 pr-3">{v.price ?? "—"}</td>
                    <td className="py-1 pr-3">{v.stock_status ?? "—"}</td>
                    <td className="py-1 pr-3">
                      {(v.attributes ?? []).map((a) => `${a.name}: ${a.option}`).join(" / ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}