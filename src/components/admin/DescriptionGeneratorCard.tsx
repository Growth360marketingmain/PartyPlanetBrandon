import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Run = {
  id: string;
  status: string;
  products_synced: number;
  started_at: string;
  finished_at: string | null;
  error_message: string | null;
  duration_ms: number | null;
} | null;

type StatusResp = { run: Run; remaining: number | null };

function fmtAgo(iso: string | null): string {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const FN = "generate-product-descriptions";

export default function DescriptionGeneratorCard() {
  const [data, setData] = useState<StatusResp | null>(null);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState<string>("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const { data: res, error: err } = await supabase.functions.invoke(FN, { method: "GET" });
      if (err) throw err;
      setData(res as StatusResp);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {};
      const n = Number(limit);
      if (Number.isFinite(n) && n > 0) body.limit = Math.floor(n);
      const { error: err } = await supabase.functions.invoke(FN, { method: "POST", body });
      if (err) throw err;
      await load();
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setStarting(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (data?.run?.status !== "running") return;
    const t = setInterval(() => void load(), 5000);
    return () => clearInterval(t);
  }, [data?.run?.status]);

  const running = data?.run?.status === "running";

  return (
    <div className="rounded-md border p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">AI Product Descriptions</h2>
          <p className="text-sm text-muted-foreground">
            Generate short + long descriptions for products missing them, save to the database, and push back to WooCommerce.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={limit}
            onChange={(e) => setLimit(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="limit (optional)"
            className="w-32 rounded-md border px-3 py-1.5 text-sm bg-background"
            disabled={starting || running}
          />
          <button
            onClick={load}
            disabled={loading}
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50"
          >
            {loading ? "…" : "Refresh"}
          </button>
          <button
            onClick={start}
            disabled={starting || running}
            className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm disabled:opacity-50"
          >
            {running ? "Running…" : starting ? "Starting…" : "Start"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div className="rounded-md border p-3">
          <div className="text-xs text-muted-foreground">Remaining</div>
          <div className="text-lg font-semibold mt-0.5">
            {data?.remaining == null ? "—" : data.remaining.toLocaleString()}
          </div>
        </div>
        <div className="rounded-md border p-3">
          <div className="text-xs text-muted-foreground">Status</div>
          <div className="text-lg font-semibold mt-0.5">
            {data?.run?.status ?? "—"}
          </div>
        </div>
        <div className="rounded-md border p-3">
          <div className="text-xs text-muted-foreground">Processed (this run)</div>
          <div className="text-lg font-semibold mt-0.5">
            {data?.run?.products_synced?.toLocaleString() ?? "—"}
          </div>
        </div>
        <div className="rounded-md border p-3">
          <div className="text-xs text-muted-foreground">Started</div>
          <div className="text-lg font-semibold mt-0.5">{fmtAgo(data?.run?.started_at ?? null)}</div>
        </div>
      </div>

      {data?.run?.error_message && (
        <div className="rounded-md bg-yellow-500/10 border border-yellow-500/30 p-3 text-xs font-mono break-all">
          {data.run.error_message}
        </div>
      )}
      {error && <p className="text-sm text-destructive">❌ {error}</p>}
    </div>
  );
}