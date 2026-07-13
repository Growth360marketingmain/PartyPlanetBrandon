import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

type Stats = {
  products_count: number;
  indexed_count: number;
  review_pending: number;
  recent_errors_7d: number;
  recent_syncs: Array<{ id: string; kind: string; status: string; started_at: string; error_message: string | null }>;
};

type ReviewItem = {
  id: string;
  woo_product_id: number;
  sku: string | null;
  product_name: string | null;
  category_path: string | null;
  filter_group: string | null;
  suggested_value: string | null;
  confidence: number | null;
  reason: string | null;
  status: string;
  created_at: string;
};

const wooStoreUrl = (import.meta.env.VITE_WOO_STORE_URL as string | undefined) || "";

export default function FilterAdmin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [reclassifyId, setReclassifyId] = useState("");
  const [reclassifySlug, setReclassifySlug] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([
        supabase.functions.invoke("filter-admin", { method: "GET" as never }),
        supabase.functions.invoke("filter-admin?op=review_list" as string, { method: "GET" as never }),
      ]);
      // Fallback using fetch directly because functions.invoke can't set query params.
      const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/filter-admin`;
      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      const [statsRes, listRes] = await Promise.all([
        fetch(`${base}?op=stats`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
        fetch(`${base}?op=review_list&limit=200`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      ]);
      void s; void r;
      setStats(statsRes);
      setItems(listRes.items ?? []);
    } catch (e) {
      toast.error(`Load failed: ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const resolve = async (id: string, action: "approve" | "edit" | "ignore", edited?: string) => {
    const { error } = await supabase.functions.invoke("filter-admin?op=resolve" as string, {
      body: { id, action, edited_value: edited },
    });
    if (error) return toast.error(error.message);
    toast.success(`Marked ${action}`);
    load();
  };

  const importPlan = async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("filter-config-import", { body: {} });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(`Imported: ${JSON.stringify(data)}`);
    load();
  };

  const reclassify = async (payload: Record<string, unknown>) => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("filter-admin?op=reclassify" as string, { body: payload });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(`Reclassify enqueued: ${JSON.stringify(data)}`);
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Filter admin</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>Refresh</Button>
          <Button onClick={importPlan} disabled={loading}>Import filter plan</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Products (Woo mirror)" value={stats?.products_count ?? "—"} />
        <StatCard label="Indexed (products_clean)" value={stats?.indexed_count ?? "—"} />
        <StatCard label="Pending review" value={stats?.review_pending ?? "—"} />
        <StatCard label="Classifier errors (7d)" value={stats?.recent_errors_7d ?? "—"} />
      </div>

      <Card>
        <CardHeader><CardTitle>Manual reclassify</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2 items-end">
          <div>
            <label className="text-xs text-muted-foreground">Woo product ID</label>
            <Input value={reclassifyId} onChange={(e) => setReclassifyId(e.target.value)} placeholder="12345" className="w-32" />
          </div>
          <Button variant="secondary" onClick={() => reclassify({ woo_id: Number(reclassifyId) })} disabled={!reclassifyId}>Reclassify product</Button>
          <div>
            <label className="text-xs text-muted-foreground">Category slug</label>
            <Input value={reclassifySlug} onChange={(e) => setReclassifySlug(e.target.value)} placeholder="latex-balloons" className="w-48" />
          </div>
          <Button variant="secondary" onClick={() => reclassify({ category_slug: reclassifySlug })} disabled={!reclassifySlug}>Reclassify category</Button>
          <Button variant="destructive" onClick={() => confirm("Reclassify ALL products?") && reclassify({ all: true })}>Reclassify entire catalog</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent sync runs</CardTitle></CardHeader>
        <CardContent>
          <div className="text-sm space-y-1">
            {(stats?.recent_syncs ?? []).map((s) => (
              <div key={s.id} className="flex gap-3 items-center">
                <Badge variant={s.status === "success" ? "secondary" : "destructive"}>{s.status}</Badge>
                <span className="font-mono text-xs">{s.kind}</span>
                <span className="text-xs text-muted-foreground">{new Date(s.started_at).toLocaleString()}</span>
                {s.error_message && <span className="text-xs text-destructive truncate">{s.error_message}</span>}
              </div>
            ))}
            {!stats?.recent_syncs?.length && <div className="text-sm text-muted-foreground">No recent runs.</div>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Review queue ({items.length})</CardTitle></CardHeader>
        <CardContent>
          {items.length === 0 && <div className="text-sm text-muted-foreground">No pending items.</div>}
          <div className="divide-y">
            {items.map((it) => (
              <div key={it.id} className="py-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-sm">
                <div className="md:col-span-4">
                  <div className="font-medium truncate">{it.product_name ?? "(no name)"}</div>
                  <div className="text-xs text-muted-foreground">Woo #{it.woo_product_id} · SKU {it.sku ?? "—"}</div>
                </div>
                <div className="md:col-span-2 text-xs">
                  <div>{it.filter_group ?? "cleanup"}</div>
                  <div className="text-muted-foreground">{it.category_path ?? ""}</div>
                </div>
                <div className="md:col-span-2">
                  <div className="font-mono text-xs">{it.suggested_value ?? "—"}</div>
                  {it.confidence != null && <div className="text-xs text-muted-foreground">conf {Math.round(it.confidence * 100)}%</div>}
                </div>
                <div className="md:col-span-2 text-xs text-muted-foreground truncate">{it.reason}</div>
                <div className="md:col-span-2 flex gap-1 justify-end">
                  {wooStoreUrl && (
                    <a href={`${wooStoreUrl}/wp-admin/post.php?post=${it.woo_product_id}&action=edit`} target="_blank" rel="noreferrer">
                      <Button size="sm" variant="ghost">View</Button>
                    </a>
                  )}
                  {it.filter_group && <Button size="sm" variant="default" onClick={() => resolve(it.id, "approve")}>Approve</Button>}
                  {it.filter_group && (
                    <Button size="sm" variant="secondary" onClick={() => {
                      const v = prompt("New value", it.suggested_value ?? "");
                      if (v) resolve(it.id, "edit", v);
                    }}>Edit</Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => resolve(it.id, "ignore")}>Ignore</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-2xl font-semibold mt-1">{value}</div>
      </CardContent>
    </Card>
  );
}