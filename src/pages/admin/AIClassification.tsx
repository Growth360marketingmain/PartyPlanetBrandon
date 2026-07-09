import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Run = { id: string; status: string; sample_size: number; started_at: string; finished_at: string | null; notes: string };
type Stats = { total_published: number; needs_review: number; uncategorized: number };

const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
const FN = `https://${projectId}.supabase.co/functions/v1/classify-products-ai`;

export default function AIClassification() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [batchSize, setBatchSize] = useState(20);

  async function authHeaders() {
    const { data } = await supabase.auth.getSession();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data.session?.access_token || ""}`,
    };
  }

  async function refresh() {
    try {
      const h = await authHeaders();
      const [rRes, sRes] = await Promise.all([
        fetch(`${FN}?op=status`, { headers: h }),
        fetch(`${FN}?op=stats`, { headers: h }),
      ]);
      if (rRes.ok) setRuns((await rRes.json()).runs || []);
      if (sRes.ok) setStats(await sRes.json());
    } catch (e) {
      setMsg(String(e));
    }
  }

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  async function start(mode: "all" | "review" | "uncategorized") {
    if (!confirm(`Start AI reclassification (${mode})? This runs in the background and may take 15–60 minutes.`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const h = await authHeaders();
      const res = await fetch(`${FN}?op=start`, {
        method: "POST",
        headers: h,
        body: JSON.stringify({ mode, batch_size: batchSize }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || res.statusText);
      setMsg(`Started run ${j.run_id} (${mode})`);
      refresh();
    } catch (e) {
      setMsg(`Failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">AI Product Classification</h1>
        <p className="text-muted-foreground mt-1">
          Runs every product through an AI classifier to assign the correct primary category,
          subcategory, color, theme, occasion, audience, holiday and all filter facets. Overrides
          you set in the admin are preserved.
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Total published" value={stats.total_published} />
          <StatCard label="Needs review" value={stats.needs_review} />
          <StatCard label="Uncategorized in Woo" value={stats.uncategorized} />
        </div>
      )}

      <div className="border rounded-lg p-4 space-y-4">
        <div className="flex items-center gap-3">
          <label className="text-sm">Batch size</label>
          <input
            type="number"
            min={5}
            max={40}
            value={batchSize}
            onChange={(e) => setBatchSize(Math.max(5, Math.min(40, Number(e.target.value) || 20)))}
            className="border rounded px-2 py-1 w-20"
          />
          <span className="text-xs text-muted-foreground">products per AI call (5–40)</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            disabled={busy}
            onClick={() => start("review")}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground disabled:opacity-50"
          >
            Reclassify review queue ({stats?.needs_review ?? "…"})
          </button>
          <button
            disabled={busy}
            onClick={() => start("uncategorized")}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground disabled:opacity-50"
          >
            Reclassify Uncategorized ({stats?.uncategorized ?? "…"})
          </button>
          <button
            disabled={busy}
            onClick={() => start("all")}
            className="px-4 py-2 rounded-md border disabled:opacity-50"
          >
            Reclassify ALL products ({stats?.total_published ?? "…"})
          </button>
        </div>

        {msg && <div className="text-sm">{msg}</div>}
      </div>

      <div className="border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b font-semibold">Recent runs</div>
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-3 py-2">Started</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="text-right px-3 py-2">Processed</th>
              <th className="text-left px-3 py-2">Notes</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{new Date(r.started_at).toLocaleString()}</td>
                <td className="px-3 py-2">
                  <span className={
                    r.status === "completed" ? "text-green-600" :
                    r.status === "failed" ? "text-red-600" :
                    "text-amber-600"
                  }>{r.status}</span>
                </td>
                <td className="px-3 py-2 text-right">{r.sample_size}</td>
                <td className="px-3 py-2 text-muted-foreground">{r.notes}</td>
              </tr>
            ))}
            {!runs.length && (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-muted-foreground">No runs yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold mt-1">{value.toLocaleString()}</div>
    </div>
  );
}