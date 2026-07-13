import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, RefreshCw, AlertTriangle, CheckCircle2 } from "lucide-react";

type CategoryDelta = {
  slug: string;
  name: string;
  parent_id: number | null;
  menu_count: number;
  shop_count: number;
  woo_count: number;
  delta_menu_vs_shop: number;
  delta_shop_vs_woo: number;
};

type AuditResponse = {
  ok: boolean;
  summary: {
    woo_total: number;
    woo_total_visible: number;
    local_total: number;
    local_total_visible: number;
    categories_checked: number;
    categories_flagged: number;
  };
  missing_locally: number[];
  extra_locally: number[];
  visibility_mismatch: Array<{ woo_id: number; woo: unknown; local: unknown }>;
  category_deltas: CategoryDelta[];
  category_deltas_flagged: CategoryDelta[];
  elapsed_ms: number;
  run_at: string;
};

type ParityHistoryRow = {
  id: string;
  run_at: string;
  source: string;
  ok: boolean;
  discrepancies: Record<string, unknown>;
  elapsed_ms: number | null;
};

export default function WooAudit() {
  const [data, setData] = useState<AuditResponse | null>(null);
  const [history, setHistory] = useState<ParityHistoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [reconciling, setReconciling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    const { data: rows, error: err } = await supabase
      .from("parity_checks")
      .select("id, run_at, source, ok, discrepancies, elapsed_ms")
      .order("run_at", { ascending: false })
      .limit(20);
    if (err) {
      console.warn("parity history load failed", err);
      return;
    }
    setHistory((rows ?? []) as ParityHistoryRow[]);
  };

  const runAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) throw new Error("Sign in as admin");
      const { data: resp, error: err } = await supabase.functions.invoke("woo-audit", {
        body: {},
      });
      if (err) throw err;
      setData(resp as AuditResponse);
      await loadHistory();
    } catch (e) {
      setError((e as Error).message ?? "Audit failed");
    } finally {
      setLoading(false);
    }
  };

  const runReconcile = async () => {
    setReconciling(true);
    setError(null);
    try {
      await supabase.functions.invoke("woo-reconcile-now", { body: {} });
      await runAudit();
    } catch (e) {
      setError((e as Error).message ?? "Reconcile failed");
    } finally {
      setReconciling(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const sortedDeltas = useMemo(() => {
    if (!data) return [] as CategoryDelta[];
    return [...data.category_deltas].sort((a, b) => {
      const aFlag = Math.abs(a.delta_menu_vs_shop) + Math.abs(a.delta_shop_vs_woo);
      const bFlag = Math.abs(b.delta_menu_vs_shop) + Math.abs(b.delta_shop_vs_woo);
      if (aFlag !== bFlag) return bFlag - aFlag;
      return a.name.localeCompare(b.name);
    });
  }, [data]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Woo vs Storefront Audit</h1>
          <p className="text-sm text-muted-foreground">
            Compares every WooCommerce product against the local mirror and the
            live storefront filters. Flags any drift so you can fix it.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={runReconcile} disabled={reconciling || loading}>
            {reconciling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Re-sync from Woo
          </Button>
          <Button onClick={runAudit} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {data ? "Re-run audit" : "Run audit"}
          </Button>
        </div>
      </header>

      {error && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-3 pt-6">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <p className="text-sm">{error}</p>
          </CardContent>
        </Card>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Woo products"
              main={data.summary.woo_total_visible}
              sub={`of ${data.summary.woo_total} total`}
            />
            <StatCard
              label="Local mirror"
              main={data.summary.local_total_visible}
              sub={`of ${data.summary.local_total} total`}
            />
            <StatCard
              label="Categories checked"
              main={data.summary.categories_checked}
              sub={`${data.summary.categories_flagged} flagged`}
              highlight={data.summary.categories_flagged > 0 ? "warn" : "ok"}
            />
            <StatCard
              label="Overall parity"
              main={data.ok ? "In sync" : "Drift"}
              sub={`${data.elapsed_ms} ms`}
              highlight={data.ok ? "ok" : "warn"}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Category counts (menu vs shop vs Woo)</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Menu</TableHead>
                    <TableHead className="text-right">Shop</TableHead>
                    <TableHead className="text-right">Woo</TableHead>
                    <TableHead className="text-right">Δ menu-shop</TableHead>
                    <TableHead className="text-right">Δ shop-woo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedDeltas.map((d) => {
                    const flagged =
                      d.delta_menu_vs_shop !== 0 || d.delta_shop_vs_woo !== 0;
                    return (
                      <TableRow key={d.slug} className={flagged ? "bg-destructive/5" : ""}>
                        <TableCell>
                          <div className="font-medium">{d.name}</div>
                          <div className="text-xs text-muted-foreground">/{d.slug}</div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{d.menu_count}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.shop_count}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.woo_count}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatDelta(d.delta_menu_vs_shop)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatDelta(d.delta_shop_vs_woo)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <DiffList
              title={`Missing locally (${data.missing_locally.length})`}
              ids={data.missing_locally}
              hint="Published in Woo, not in local mirror. Re-sync will pull them in."
            />
            <DiffList
              title={`Extra locally (${data.extra_locally.length})`}
              ids={data.extra_locally}
              hint="Present locally, no longer in Woo. Reconcile prunes them."
            />
          </div>

          {data.visibility_mismatch.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Visibility mismatch ({data.visibility_mismatch.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <pre className="text-xs">
                  {JSON.stringify(data.visibility_mismatch.slice(0, 25), null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent parity checks</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Discrepancies</TableHead>
                <TableHead className="text-right">ms</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
                    No parity checks recorded yet.
                  </TableCell>
                </TableRow>
              )}
              {history.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-xs">
                    {new Date(r.run_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs">{r.source}</TableCell>
                  <TableCell>
                    {r.ok ? (
                      <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/15">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> OK
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <AlertTriangle className="mr-1 h-3 w-3" /> Drift
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs">
                    <code>{JSON.stringify(r.discrepancies)}</code>
                  </TableCell>
                  <TableCell className="text-right text-xs tabular-nums">
                    {r.elapsed_ms ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  main,
  sub,
  highlight,
}: {
  label: string;
  main: number | string;
  sub?: string;
  highlight?: "ok" | "warn";
}) {
  const tone =
    highlight === "warn"
      ? "border-destructive"
      : highlight === "ok"
        ? "border-emerald-500/40"
        : "";
  return (
    <Card className={tone}>
      <CardContent className="pt-6">
        <div className="text-xs uppercase text-muted-foreground">{label}</div>
        <div className="mt-1 text-2xl font-semibold tabular-nums">{main}</div>
        {sub ? <div className="text-xs text-muted-foreground">{sub}</div> : null}
      </CardContent>
    </Card>
  );
}

function DiffList({
  title,
  ids,
  hint,
}: {
  title: string;
  ids: number[];
  hint: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-xs text-muted-foreground">{hint}</p>
        {ids.length === 0 ? (
          <p className="text-sm text-emerald-700">None.</p>
        ) : (
          <div className="max-h-56 overflow-y-auto rounded border bg-muted/40 p-2 text-xs">
            {ids.slice(0, 200).join(", ")}
            {ids.length > 200 ? `  … +${ids.length - 200} more` : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function formatDelta(n: number) {
  if (n === 0) return "0";
  return n > 0 ? `+${n}` : String(n);
}