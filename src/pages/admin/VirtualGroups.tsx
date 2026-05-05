import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Option = {
  id: string;
  option_label: string;
  position: number;
  woo_product_id: number;
  woo_variation_id: number | null;
  sku: string | null;
  price: number | null;
  sale_price: number | null;
  stock_status: string | null;
  stock_quantity: number | null;
  image_url: string | null;
  source_product_title: string;
  source_type: "simple" | "variation";
};

type Group = {
  id: string;
  display_name: string;
  base_name: string;
  product_type: string;
  grouping_type: string;
  primary_category_slugs: string[];
  effective_category_slugs: string[];
  image_url: string | null;
  confidence: number;
  reasons: string[];
  warnings: string[];
  status: string;
  approved: boolean;
  reviewed: boolean;
  virtual_product_options: Option[];
};

async function callFn(body?: unknown) {
  const { data, error } = await supabase.functions.invoke("virtual-groups", body ? { body } : {});
  if (error) throw error;
  return data as any;
}
async function listGroups(status: string) {
  const url = `${import.meta.env.VITE_SUPABASE_URL || ""}/functions/v1/virtual-groups?status=${encodeURIComponent(status)}`;
  const res = await fetch(url, {
    headers: {
      apikey: (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "") as string,
      Authorization: `Bearer ${(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "") as string}`,
    },
  });
  if (!res.ok) throw new Error(`list failed: ${res.status}`);
  return (await res.json()) as { groups: Group[] };
}

function GroupCard({ g, onChanged }: { g: Group; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const act = async (action: "approve" | "reject" | "delete") => {
    setBusy(true);
    try {
      await callFn({ action, id: g.id });
      toast.success(`${action} ok`);
      onChanged();
    } catch (e: any) {
      toast.error(e?.message || "failed");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-start gap-4">
        {g.image_url ? (
          <img src={g.image_url} alt={g.display_name} className="w-20 h-20 object-contain rounded bg-muted" />
        ) : (
          <div className="w-20 h-20 rounded bg-muted" />
        )}
        <div className="flex-1">
          <CardTitle className="text-lg">{g.display_name}</CardTitle>
          <div className="flex flex-wrap gap-2 mt-1 text-xs">
            <Badge variant="outline">{g.product_type}</Badge>
            <Badge variant="outline">{g.grouping_type}</Badge>
            <Badge variant={g.confidence >= 0.7 ? "default" : "secondary"}>conf {(g.confidence * 100).toFixed(0)}%</Badge>
            <Badge variant="outline">{g.virtual_product_options.length} options</Badge>
            {g.status !== "suggested" && <Badge>{g.status}</Badge>}
          </div>
          {g.primary_category_slugs.length > 0 && (
            <div className="mt-1 text-xs text-muted-foreground">cats: {g.primary_category_slugs.join(", ")}</div>
          )}
          {g.reasons.length > 0 && (
            <div className="mt-1 text-xs text-muted-foreground">why: {g.reasons.join("; ")}</div>
          )}
          {g.warnings.length > 0 && (
            <div className="mt-1 text-xs text-amber-600">warn: {g.warnings.join("; ")}</div>
          )}
        </div>
        <div className="flex gap-2">
          {g.status !== "approved" && (
            <Button size="sm" disabled={busy} onClick={() => act("approve")}>Approve</Button>
          )}
          {g.status !== "rejected" && (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => act("reject")}>Reject</Button>
          )}
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => act("delete")}>Delete</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="text-sm w-full">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="text-left py-1 pr-3">Option</th>
                <th className="text-left py-1 pr-3">Source</th>
                <th className="text-left py-1 pr-3">Woo IDs</th>
                <th className="text-left py-1 pr-3">SKU</th>
                <th className="text-left py-1 pr-3">Price</th>
                <th className="text-left py-1 pr-3">Stock</th>
              </tr>
            </thead>
            <tbody>
              {g.virtual_product_options
                .slice()
                .sort((a, b) => a.position - b.position)
                .map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="py-1 pr-3 font-medium">{o.option_label}</td>
                    <td className="py-1 pr-3 text-xs text-muted-foreground">{o.source_product_title}</td>
                    <td className="py-1 pr-3 text-xs">
                      {o.woo_product_id}{o.woo_variation_id ? ` / var ${o.woo_variation_id}` : ""}
                    </td>
                    <td className="py-1 pr-3 text-xs">{o.sku || "—"}</td>
                    <td className="py-1 pr-3 text-xs">
                      {o.sale_price != null ? <><s>${o.price}</s> ${o.sale_price}</> : `$${o.price ?? "—"}`}
                    </td>
                    <td className="py-1 pr-3 text-xs">{o.stock_status || "—"}{o.stock_quantity != null ? ` (${o.stock_quantity})` : ""}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VirtualGroupsPage() {
  const [tab, setTab] = useState<string>("suggested");
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const refresh = async (status = tab) => {
    setLoading(true);
    try {
      const { groups } = await listGroups(status);
      setGroups(groups || []);
    } catch (e: any) {
      toast.error(e?.message || "load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(tab); /* eslint-disable-next-line */ }, [tab]);

  const runSuggest = async (product_type: "costume" | "latex_balloon", dry_run = false) => {
    setRunning(product_type + (dry_run ? "_dry" : ""));
    try {
      const r = await callFn({ action: "suggest", product_type, dry_run });
      toast.success(dry_run ? `Sample: ${r?.proposals?.length ?? 0} groups` : `Inserted ${r?.inserted ?? 0} new suggestions`);
      if (!dry_run) refresh("suggested");
    } catch (e: any) {
      toast.error(e?.message || "suggest failed");
    } finally { setRunning(null); }
  };

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter((g) =>
      g.display_name.toLowerCase().includes(q) ||
      g.virtual_product_options.some((o) => (o.sku || "").toLowerCase().includes(q)),
    );
  }, [groups, filter]);

  return (
    <div className="container py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Virtual product groups</h1>
        <p className="text-sm text-muted-foreground">
          Display-only grouping. WooCommerce stays the source of truth for SKU, price, stock and inventory. Approved groups will be wired into the storefront in the next pass.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => runSuggest("costume", true)} disabled={!!running} variant="outline">
          {running === "costume_dry" ? "Sampling…" : "Sample costumes"}
        </Button>
        <Button onClick={() => runSuggest("latex_balloon", true)} disabled={!!running} variant="outline">
          {running === "latex_balloon_dry" ? "Sampling…" : "Sample latex balloons"}
        </Button>
        <div className="w-px h-6 bg-border mx-2" />
        <Button onClick={() => runSuggest("costume")} disabled={!!running}>
          {running === "costume" ? "Generating…" : "Generate costume suggestions"}
        </Button>
        <Button onClick={() => runSuggest("latex_balloon")} disabled={!!running}>
          {running === "latex_balloon" ? "Generating…" : "Generate latex suggestions"}
        </Button>
        <div className="ml-auto w-64">
          <Input placeholder="Filter by name or SKU…" value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="suggested">Suggested</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4 space-y-3">
          {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {!loading && filtered.length === 0 && (
            <p className="text-sm text-muted-foreground">No groups. Click “Generate” above to create suggestions.</p>
          )}
          {filtered.map((g) => <GroupCard key={g.id} g={g} onChanged={() => refresh(tab)} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}