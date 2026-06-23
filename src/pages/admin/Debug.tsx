import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import DescriptionGeneratorCard from "@/components/admin/DescriptionGeneratorCard";

type HealthStats = {
  products: number;
  variations: number;
  categories: number;
  staleProducts: number;
  lastFullSync: string | null;
  lastWebhookRun: string | null;
  recentRuns: Array<{ id: string; kind: string; status: string; duration_ms: number | null; error_message: string | null; started_at: string }>;
  recentJobs: Array<{ id: string; kind: string; status: string; products_synced: number; started_at: string; error: string | null }>;
};

function timeAgo(iso: string | null): string {
  if (!iso) return "never";
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function Stat({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="rounded-md border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold mt-0.5">
        {ok === true ? "✅ " : ok === false ? "⚠️ " : ""}{value}
      </div>
    </div>
  );
}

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
  const [health, setHealth] = useState<HealthStats | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);

  const loadHealth = async () => {
    setHealthLoading(true);
    try {
      const [{ count: products }, { count: variations }, { count: categories }] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("product_variations").select("*", { count: "exact", head: true }),
        supabase.from("woo_categories" as any).select("*", { count: "exact", head: true }),
      ]);
      // Stale: Woo modified > local updated by 1h+
      const { data: stale } = await supabase
        .from("products")
        .select("woo_id,date_modified,updated_at")
        .not("date_modified", "is", null)
        .order("date_modified", { ascending: false })
        .limit(500);
      const staleCount = (stale ?? []).filter((r: any) => {
        if (!r.date_modified) return false;
        return new Date(r.date_modified).getTime() > new Date(r.updated_at).getTime() + 60 * 60 * 1000;
      }).length;
      const { data: runs } = await supabase
        .from("sync_runs")
        .select("id,kind,status,duration_ms,error_message,started_at")
        .order("started_at", { ascending: false })
        .limit(10);
      const { data: jobs } = await supabase
        .from("sync_jobs")
        .select("id,kind,status,products_synced,started_at,error")
        .order("started_at", { ascending: false })
        .limit(5);
      const lastFull = (jobs ?? []).find((j: any) => j.status === "success")?.started_at ?? null;
      const lastWebhook = (runs ?? []).find((r: any) => r.kind === "webhook")?.started_at ?? null;
      setHealth({
        products: products ?? 0,
        variations: variations ?? 0,
        categories: categories ?? 0,
        staleProducts: staleCount,
        lastFullSync: lastFull,
        lastWebhookRun: lastWebhook,
        recentRuns: (runs as any) ?? [],
        recentJobs: (jobs as any) ?? [],
      });
    } finally {
      setHealthLoading(false);
    }
  };

  useEffect(() => { loadHealth(); }, []);

  const triggerFullSync = async () => {
    setSyncBusy(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Login required.");
      const url = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/woo-sync-runner`;
      await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({}),
      });
      await loadHealth();
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setSyncBusy(false);
    }
  };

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

      <div className="rounded-md border p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Sync Health</h2>
          <div className="flex gap-2">
            <button
              onClick={loadHealth}
              disabled={healthLoading}
              className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50"
            >
              {healthLoading ? "Loading…" : "Refresh"}
            </button>
            <button
              onClick={triggerFullSync}
              disabled={syncBusy}
              className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm disabled:opacity-50"
            >
              {syncBusy ? "Starting…" : "Trigger full sync"}
            </button>
          </div>
        </div>
        {health && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <Stat label="Products in cache" value={health.products.toLocaleString()} />
              <Stat label="Variations" value={health.variations.toLocaleString()} />
              <Stat label="Categories" value={health.categories.toLocaleString()} />
              <Stat
                label="Last full sync"
                value={timeAgo(health.lastFullSync)}
                ok={!!health.lastFullSync && Date.now() - new Date(health.lastFullSync).getTime() < 24 * 3600 * 1000}
              />
              <Stat
                label="Last webhook"
                value={timeAgo(health.lastWebhookRun)}
                ok={!!health.lastWebhookRun && Date.now() - new Date(health.lastWebhookRun).getTime() < 6 * 3600 * 1000}
              />
              <Stat
                label="Stale (>1h drift)"
                value={String(health.staleProducts)}
                ok={health.staleProducts === 0}
              />
            </div>

            {!health.lastWebhookRun && (
              <div className="rounded-md bg-yellow-500/10 border border-yellow-500/30 p-3 text-sm">
                ⚠️ No webhook activity recorded. Verify WooCommerce webhooks are configured to point at
                <code className="mx-1 px-1.5 py-0.5 rounded bg-muted text-xs">/functions/v1/woo-webhook</code>
                with topics <code className="text-xs">product.created</code>, <code className="text-xs">product.updated</code>, <code className="text-xs">product.deleted</code>.
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium mb-2">Recent sync runs (webhooks + manual)</h3>
              {health.recentRuns.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sync_runs recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-muted-foreground">
                      <tr>
                        <th className="py-1 pr-3">Kind</th>
                        <th className="py-1 pr-3">Status</th>
                        <th className="py-1 pr-3">Duration</th>
                        <th className="py-1 pr-3">When</th>
                        <th className="py-1 pr-3">Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      {health.recentRuns.map((r) => (
                        <tr key={r.id} className="border-t">
                          <td className="py-1 pr-3">{r.kind}</td>
                          <td className="py-1 pr-3">
                            {r.status === "success" ? "✅" : r.status === "error" ? "❌" : "⏳"} {r.status}
                          </td>
                          <td className="py-1 pr-3">{r.duration_ms ? `${r.duration_ms}ms` : "—"}</td>
                          <td className="py-1 pr-3">{timeAgo(r.started_at)}</td>
                          <td className="py-1 pr-3 text-destructive truncate max-w-xs">{r.error_message ?? ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-medium mb-2">Recent full-sync jobs</h3>
              {health.recentJobs.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sync_jobs recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-muted-foreground">
                      <tr>
                        <th className="py-1 pr-3">Kind</th>
                        <th className="py-1 pr-3">Status</th>
                        <th className="py-1 pr-3">Products</th>
                        <th className="py-1 pr-3">When</th>
                        <th className="py-1 pr-3">Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      {health.recentJobs.map((j) => (
                        <tr key={j.id} className="border-t">
                          <td className="py-1 pr-3">{j.kind}</td>
                          <td className="py-1 pr-3">
                            {j.status === "success" ? "✅" : j.status === "error" ? "❌" : "⏳"} {j.status}
                          </td>
                          <td className="py-1 pr-3">{j.products_synced}</td>
                          <td className="py-1 pr-3">{timeAgo(j.started_at)}</td>
                          <td className="py-1 pr-3 text-destructive truncate max-w-xs">{j.error ?? ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <DescriptionGeneratorCard />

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