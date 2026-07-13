import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Loader2, RefreshCw, Activity, Webhook } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

type SyncState = {
  phase: string;
  next_page: number;
  total_pages: number | null;
  last_run_at: string | null;
  last_success_at: string | null;
  last_error: string | null;
  failed_pages: number[];
  updated_at: string;
};

type SyncRun = {
  id: string;
  kind: string;
  status: string;
  products_synced: number;
  categories_synced: number;
  duration_ms: number | null;
  error_message: string | null;
  started_at: string;
  finished_at: string | null;
};

type Counts = {
  products: number;
  categories: number;
  publishedProducts: number;
};

type WebhookTopicStatus = {
  topic: string;
  configured: boolean;
  active_count: number;
  inactive_count: number;
  duplicate: boolean;
  ids: number[];
};

type WebhookCoverage = {
  ok: boolean;
  error?: string;
  expected_delivery_url: string;
  total_store_webhooks?: number;
  total_ours?: number;
  required?: WebhookTopicStatus[];
  optional?: WebhookTopicStatus[];
  missing?: string[];
  duplicates?: string[];
  other_endpoints?: string[];
};

const phaseColor = (phase: string) => {
  if (phase === "done") return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
  if (phase === "running" || phase === "syncing") return "bg-blue-500/15 text-blue-700 dark:text-blue-400";
  if (phase === "error") return "bg-red-500/15 text-red-700 dark:text-red-400";
  return "bg-muted text-muted-foreground";
};

const statusBadge = (status: string) => {
  if (status === "success") return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20">success</Badge>;
  if (status === "error" || status === "failed") return <Badge variant="destructive">{status}</Badge>;
  if (status === "running") return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400">running</Badge>;
  return <Badge variant="secondary">{status}</Badge>;
};

const fmtTime = (ts: string | null) => (ts ? formatDistanceToNow(new Date(ts), { addSuffix: true }) : "—");

export default function SyncStatus() {
  const [state, setState] = useState<SyncState | null>(null);
  const [runs, setRuns] = useState<SyncRun[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [testResult, setTestResult] = useState<{ ok: boolean; status?: number; response_preview?: string; error?: string; tested_woo_id?: number } | null>(null);
  const [testing, setTesting] = useState(false);
  const [coverage, setCoverage] = useState<WebhookCoverage | null>(null);
  const [checkingCoverage, setCheckingCoverage] = useState(false);

  const loadAll = useCallback(async () => {
    const [s, r, p, c, pp] = await Promise.all([
      supabase.from("sync_state").select("*").eq("id", 1).maybeSingle(),
      supabase.from("sync_runs").select("*").order("started_at", { ascending: false }).limit(25),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("woo_categories").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }).eq("status", "publish"),
    ]);
    if (s.data) setState(s.data as SyncState);
    if (r.data) setRuns(r.data as SyncRun[]);
    setCounts({
      products: p.count ?? 0,
      categories: c.count ?? 0,
      publishedProducts: pp.count ?? 0,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
    const channel = supabase
      .channel("admin-sync-status")
      .on("postgres_changes", { event: "*", schema: "public", table: "sync_state" }, () => loadAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "sync_runs" }, () => loadAll())
      .subscribe();
    const id = setInterval(() => setTick((t) => t + 1), 15_000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(id);
    };
  }, [loadAll]);

  // Re-render relative timestamps every 15s without refetching.
  void tick;

  const trigger = async (fn: "woo-sync-runner" | "woo-sync") => {
    setTriggering(fn);
    try {
      await supabase.functions.invoke(fn, { body: {} });
    } finally {
      setTriggering(null);
      loadAll();
    }
  };

  const testWebhook = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("woo-webhook-test", { body: {} });
      if (error) throw error;
      setTestResult(data);
      if (data?.ok) toast.success(`Webhook OK — status ${data.status}`);
      else toast.error(`Webhook test failed — status ${data?.status ?? "?"}`);
    } catch (e: any) {
      setTestResult({ ok: false, error: e?.message ?? String(e) });
      toast.error("Webhook test failed");
    } finally {
      setTesting(false);
      loadAll();
    }
  };

  const checkCoverage = useCallback(async () => {
    setCheckingCoverage(true);
    try {
      const { data, error } = await supabase.functions.invoke("woo-webhook-status", { body: {} });
      if (error) throw error;
      setCoverage(data as WebhookCoverage);
    } catch (e: any) {
      setCoverage({
        ok: false,
        error: e?.message ?? String(e),
        expected_delivery_url: "",
      });
      toast.error("Failed to load webhook coverage");
    } finally {
      setCheckingCoverage(false);
    }
  }, []);

  useEffect(() => {
    checkCoverage();
  }, [checkCoverage]);

  const recent = runs.slice(0, 10);
  const last24h = runs.filter((r) => new Date(r.started_at).getTime() > Date.now() - 24 * 3600_000);
  const successes = last24h.filter((r) => r.status === "success").length;
  const failures = last24h.filter((r) => r.status === "error" || r.status === "failed").length;
  const webhookRuns = last24h.filter((r) => r.kind === "webhook").length;

  return (
    <div className="container max-w-6xl py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-2">
            <Activity className="w-7 h-7" /> Sync Status
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time view of WooCommerce product, price, and inventory updates.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => loadAll()}>
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={testWebhook} disabled={testing}>
            {testing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Activity className="w-4 h-4 mr-2" />}
            Test webhook
          </Button>
          <Button variant="outline" size="sm" onClick={checkCoverage} disabled={checkingCoverage}>
            {checkingCoverage ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Webhook className="w-4 h-4 mr-2" />}
            Recheck webhook coverage
          </Button>
          <Button size="sm" onClick={() => trigger("woo-sync-runner")} disabled={triggering !== null}>
            {triggering === "woo-sync-runner" ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Run sync batch
          </Button>
        </div>
      </div>

      {testResult && (
        <Card className={`p-4 ${testResult.ok ? "border-emerald-500/40 bg-emerald-500/5" : "border-red-500/40 bg-red-500/5"}`}>
          <div className="flex items-start gap-2">
            {testResult.ok ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="font-medium text-sm">
                Webhook test {testResult.ok ? "passed" : "failed"}
                {testResult.status ? ` · HTTP ${testResult.status}` : ""}
                {testResult.tested_woo_id ? ` · product ${testResult.tested_woo_id}` : ""}
              </div>
              {(testResult.response_preview || testResult.error) && (
                <pre className="text-xs text-muted-foreground mt-2 whitespace-pre-wrap break-all font-mono">
                  {testResult.error ?? testResult.response_preview}
                </pre>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Webhook coverage */}
      <Card className="p-0 overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Webhook className="w-4 h-4 shrink-0" />
            <div className="font-medium">WooCommerce webhook coverage</div>
            {coverage && !coverage.error && (
              coverage.ok
                ? <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20">all required topics active</Badge>
                : <Badge variant="destructive">{(coverage.missing?.length ?? 0) + (coverage.duplicates?.length ?? 0)} issue(s)</Badge>
            )}
          </div>
          {coverage?.expected_delivery_url && (
            <code className="text-[10px] text-muted-foreground truncate max-w-full">
              {coverage.expected_delivery_url}
            </code>
          )}
        </div>
        <div className="p-4 space-y-3">
          {!coverage ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" /> Checking webhooks configured in WooCommerce…
            </div>
          ) : coverage.error ? (
            <div className="text-sm text-red-600 dark:text-red-400 break-all">{coverage.error}</div>
          ) : (
            <>
              <div className="text-xs text-muted-foreground">
                Reading from WooCommerce: {coverage.total_ours ?? 0} of {coverage.total_store_webhooks ?? 0} webhooks point at this site.
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Required topics</div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {coverage.required?.map((t) => <TopicRow key={t.topic} t={t} required />)}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 mt-2">
                  Optional (require WP Webhooks plugin)
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {coverage.optional?.map((t) => <TopicRow key={t.topic} t={t} />)}
                </div>
              </div>

              {(coverage.missing?.length ?? 0) > 0 && (
                <div className="rounded-md border border-red-500/40 bg-red-500/5 p-3 text-xs">
                  <div className="font-medium text-red-700 dark:text-red-400 mb-1">
                    Missing — add these in WooCommerce → Settings → Advanced → Webhooks
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5 font-mono">
                    {coverage.missing?.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              )}

              {(coverage.duplicates?.length ?? 0) > 0 && (
                <div className="rounded-md border border-amber-500/40 bg-amber-500/5 p-3 text-xs">
                  <div className="font-medium text-amber-700 dark:text-amber-400 mb-1">
                    Duplicate active webhooks — delete extras to avoid double-processing
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5 font-mono">
                    {coverage.duplicates?.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </Card>

      {loading && !state ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {/* Status cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Current phase</div>
              <div className="mt-2 flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-sm font-medium ${phaseColor(state?.phase ?? "idle")}`}>
                  {state?.phase ?? "idle"}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mt-3">
                Updated {fmtTime(state?.updated_at ?? null)}
              </div>
            </Card>

            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Pages progress</div>
              <div className="mt-2 text-2xl font-semibold">
                {state?.total_pages ? `${Math.min(state.next_page - 1, state.total_pages)}/${state.total_pages}` : "—"}
              </div>
              {state?.total_pages ? (
                <div className="mt-2 h-2 bg-muted rounded overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{
                      width: `${Math.min(100, ((state.next_page - 1) / state.total_pages) * 100)}%`,
                    }}
                  />
                </div>
              ) : null}
            </Card>

            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Last success</div>
              <div className="mt-2 text-base font-medium">{fmtTime(state?.last_success_at ?? null)}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Last attempt {fmtTime(state?.last_run_at ?? null)}
              </div>
            </Card>

            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Catalog totals</div>
              <div className="mt-2 text-2xl font-semibold">{counts?.products.toLocaleString() ?? "—"}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {counts?.publishedProducts.toLocaleString() ?? 0} published · {counts?.categories ?? 0} categories
              </div>
            </Card>
          </div>

          {/* Activity summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Webhooks (24h)</div>
              <div className="mt-1 text-2xl font-semibold">{webhookRuns}</div>
              <div className="text-xs text-muted-foreground">live updates from Woo</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Successes (24h)</div>
              <div className="mt-1 text-2xl font-semibold text-emerald-600 dark:text-emerald-400">{successes}</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Failures (24h)</div>
              <div className={`mt-1 text-2xl font-semibold ${failures > 0 ? "text-red-600 dark:text-red-400" : ""}`}>
                {failures}
              </div>
            </Card>
          </div>

          {/* Error banner */}
          {state?.last_error ? (
            <Card className="p-4 border-red-500/40 bg-red-500/5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">Last error</div>
                  <div className="text-xs text-muted-foreground break-all mt-1 font-mono">
                    {state.last_error}
                  </div>
                  {state.failed_pages?.length > 0 && (
                    <div className="text-xs text-muted-foreground mt-2">
                      Failed pages: {state.failed_pages.join(", ")}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ) : null}

          {/* Recent runs */}
          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-3 border-b flex items-center justify-between">
              <div className="font-medium">Recent sync activity</div>
              <div className="text-xs text-muted-foreground">Live · auto-updates</div>
            </div>
            <div className="divide-y">
              {recent.length === 0 ? (
                <div className="p-6 text-sm text-muted-foreground text-center">No sync activity yet.</div>
              ) : (
                recent.map((r) => (
                  <div key={r.id} className="px-4 py-3 grid grid-cols-12 gap-2 items-center text-sm">
                    <div className="col-span-3 sm:col-span-2 flex items-center gap-2">
                      {r.status === "success" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : r.status === "running" ? (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-500 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                      )}
                      <span className="font-mono text-xs uppercase">{r.kind}</span>
                    </div>
                    <div className="col-span-3 sm:col-span-2">{statusBadge(r.status)}</div>
                    <div className="col-span-3 sm:col-span-3 text-xs text-muted-foreground">
                      {r.products_synced > 0 && <span>{r.products_synced} products </span>}
                      {r.categories_synced > 0 && <span>{r.categories_synced} cats </span>}
                      {r.duration_ms != null && <span>· {(r.duration_ms / 1000).toFixed(1)}s</span>}
                    </div>
                    <div className="col-span-3 sm:col-span-3 text-xs text-muted-foreground">
                      {fmtTime(r.started_at)}
                    </div>
                    <div className="col-span-12 sm:col-span-2 text-xs text-red-600 dark:text-red-400 truncate">
                      {r.error_message ?? ""}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
function TopicRow({ t, required }: { t: { topic: string; active_count: number; inactive_count: number; duplicate: boolean }; required?: boolean }) {
  const ok = t.active_count > 0 && !t.duplicate;
  const missing = t.active_count === 0;
  return (
    <div className="flex items-center gap-2 text-xs border rounded-md px-2 py-1.5">
      {ok ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
      ) : missing ? (
        <AlertCircle className={`w-3.5 h-3.5 shrink-0 ${required ? "text-red-500" : "text-muted-foreground"}`} />
      ) : (
        <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
      )}
      <code className="font-mono truncate flex-1">{t.topic}</code>
      {t.duplicate && <Badge variant="secondary" className="text-[10px]">dup ×{t.active_count}</Badge>}
      {t.inactive_count > 0 && <Badge variant="outline" className="text-[10px]">{t.inactive_count} inactive</Badge>}
      {missing && required && <Badge variant="destructive" className="text-[10px]">missing</Badge>}
    </div>
  );
}
