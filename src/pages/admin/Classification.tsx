import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Item = {
  id: string;
  bucket: string;
  woo_id: number;
  product_name: string;
  current_categories: string[];
  current_tags: string[];
  current_attributes: { name: string; options: string[]; variation: boolean }[];
  current_variations: any[];
  recommended_categories: { slug: string; reason: string }[];
  recommended_attributes: Record<string, any>;
  recommended_filters: string[];
  recommended_variation_selectors: { name: string; options: string[]; source: string }[];
  multi_category: boolean;
  ai_used: boolean;
  confidence: number;
  needs_review: string[];
  status: string;
};
type Run = { id: string; status: string; sample_size: number; started_at: string; finished_at: string | null; notes: string };

const fmt = (v: unknown): string => {
  if (v == null || v === "") return "—";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

export default function AdminClassification() {
  const [run, setRun] = useState<Run | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [perBucket, setPerBucket] = useState(25);
  const [useAi, setUseAi] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applyProgress, setApplyProgress] = useState<{ page: number; total_pages: number; updated: number } | null>(null);
  const [minConf, setMinConf] = useState(0.6);
  const [applyAi, setApplyAi] = useState(false);
  const [queue, setQueue] = useState<any[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);
  const [totalQueued, setTotalQueued] = useState(0);
  const [queueSearch, setQueueSearch] = useState("");
  const [queueConfMax, setQueueConfMax] = useState(1);
  const [queueLimit, setQueueLimit] = useState(50);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const fnUrl = (op: string, extra = "") =>
    `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/classification-audit?op=${op}${extra}`;

  const applyUrl = (page: number, perPage = 200) =>
    `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/classification-apply?page=${page}&per_page=${perPage}&min_conf=${minConf}&ai=${applyAi ? 1 : 0}`;

  const headers = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  });

  const loadLatest = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(fnUrl("latest"), { headers: headers() });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
      setRun(data.run);
      setItems(data.items ?? []);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  const runAudit = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch(
        fnUrl("run", `&per_bucket=${perBucket}&ai=${useAi ? 1 : 0}`),
        { method: "POST", headers: headers() },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
      await loadLatest();
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setRunning(false);
    }
  };

  const setStatus = async (id: string, status: "approved" | "rejected" | "pending") => {
    await supabase.from("classification_audit").update({ status }).eq("id", id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  const applySiteWide = async () => {
    if (applying) return;
    if (!confirm(`Apply classification rules to ALL products?\n\n• Will only assign categories where confidence ≥ ${minConf}\n• Uncertain products go to the review queue\n• AI fallback: ${applyAi ? "ON" : "OFF"}\n• Original WooCommerce data is never overwritten`)) return;
    setApplying(true);
    setError(null);
    setApplyProgress(null);
    try {
      let page = 1;
      let totalUpdated = 0;
      // Chain until done
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const res = await fetch(applyUrl(page), { method: "POST", headers: headers() });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
        totalUpdated += Number(data.updated ?? 0);
        setApplyProgress({ page: data.page, total_pages: data.total_pages, updated: totalUpdated });
        if (data.done || !data.next_page) break;
        page = data.next_page;
      }
      await loadQueue();
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setApplying(false);
    }
  };

  const loadQueue = async () => {
    setQueueLoading(true);
    try {
      let q = supabase
        .from("classification_review_queue")
        .select("*", { count: "exact" })
        .eq("status", "pending")
        .lte("confidence", queueConfMax)
        .order("confidence", { ascending: true })
        .limit(queueLimit);
      if (queueSearch.trim()) {
        q = q.ilike("product_name", `%${queueSearch.trim()}%`);
      }
      const { data, count } = await q;
      setQueue(data ?? []);
      setTotalQueued(count ?? 0);
      setSelected(new Set());
    } finally {
      setQueueLoading(false);
    }
  };

  const resolveQueueItem = async (id: string, status: "approved" | "rejected") => {
    await supabase.from("classification_review_queue").update({ status }).eq("id", id);
    setQueue((prev) => prev.filter((q) => q.id !== id));
    setTotalQueued((n) => Math.max(0, n - 1));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleSelected = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelected(new Set(queue.map((q) => q.id)));
  };

  const clearSelection = () => setSelected(new Set());

  const bulkResolve = async (status: "approved" | "rejected") => {
    if (selected.size === 0 || bulkBusy) return;
    if (!confirm(`${status === "approved" ? "Approve" : "Reject"} ${selected.size} item(s)?`)) return;
    setBulkBusy(true);
    try {
      const ids = Array.from(selected);
      await supabase.from("classification_review_queue").update({ status }).in("id", ids);
      setQueue((prev) => prev.filter((q) => !selected.has(q.id)));
      setTotalQueued((n) => Math.max(0, n - ids.length));
      setSelected(new Set());
    } finally {
      setBulkBusy(false);
    }
  };

  useEffect(() => { loadLatest(); loadQueue(); }, []);

  const byBucket = useMemo(() => {
    const m = new Map<string, Item[]>();
    for (const i of items) {
      if (!m.has(i.bucket)) m.set(i.bucket, []);
      m.get(i.bucket)!.push(i);
    }
    return m;
  }, [items]);

  const stats = useMemo(() => {
    const total = items.length;
    const ai = items.filter((i) => i.ai_used).length;
    const multi = items.filter((i) => i.multi_category).length;
    const review = items.filter((i) => i.needs_review.length > 0).length;
    const approved = items.filter((i) => i.status === "approved").length;
    return { total, ai, multi, review, approved };
  }, [items]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-8 flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Catalog Classification Audit</h1>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              Site-wide product classification preview. Sampled across 13 catalog areas. Dictionary
              normalizer first; Lovable AI fallback for low-confidence products. Nothing is applied
              to the live catalog until you approve items here.
            </p>
          </div>
          <div className="flex items-end gap-3">
            <label className="text-sm">
              <div className="mb-1 text-muted-foreground">Per bucket</div>
              <input
                type="number" min={5} max={50} value={perBucket}
                onChange={(e) => setPerBucket(parseInt(e.target.value || "25", 10))}
                className="w-20 rounded-md border border-border bg-card px-2 py-1"
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} />
              Use AI fallback
            </label>
            <button
              onClick={runAudit} disabled={running}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {running ? "Running…" : "Run new audit"}
            </button>
            <button
              onClick={loadLatest} disabled={loading}
              className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {loading ? "Loading…" : "Reload"}
            </button>
            <div className="ml-2 flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm">
              <label className="flex items-center gap-1">
                Min conf
                <input
                  type="number" min={0} max={1} step={0.05} value={minConf}
                  onChange={(e) => setMinConf(Math.max(0, Math.min(1, parseFloat(e.target.value || "0.6"))))}
                  className="w-16 rounded-md border border-border bg-background px-2 py-1"
                />
              </label>
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={applyAi} onChange={(e) => setApplyAi(e.target.checked)} />
                AI fallback
              </label>
            </div>
            <button
              onClick={applySiteWide} disabled={applying}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              title="Apply rules to every product in the catalog (confidence-gated)"
            >
              {applying
                ? `Applying… ${applyProgress ? `page ${applyProgress.page}/${applyProgress.total_pages} · ${applyProgress.updated} updated` : ""}`
                : "Apply site-wide"}
            </button>
          </div>
        </header>

        <section className="mb-8 rounded-lg border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Review queue</h2>
              <p className="text-xs text-muted-foreground">
                Products where the system wasn't confident enough to auto-assign. WooCommerce data is never modified.
                Showing {queue.length} of {totalQueued} pending.
              </p>
            </div>
            <button
              onClick={loadQueue} disabled={queueLoading}
              className="rounded-md border border-border bg-background px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
            >
              {queueLoading ? "Loading…" : "Refresh queue"}
            </button>
          </div>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <label className="text-xs">
              <div className="mb-1 text-muted-foreground">Search name</div>
              <input
                type="search" value={queueSearch}
                onChange={(e) => setQueueSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadQueue()}
                placeholder="e.g. balloon, costume…"
                className="w-56 rounded-md border border-border bg-background px-2 py-1 text-sm"
              />
            </label>
            <label className="text-xs">
              <div className="mb-1 text-muted-foreground">Max confidence</div>
              <input
                type="number" min={0} max={1} step={0.05} value={queueConfMax}
                onChange={(e) => setQueueConfMax(Math.max(0, Math.min(1, parseFloat(e.target.value || "1"))))}
                className="w-20 rounded-md border border-border bg-background px-2 py-1 text-sm"
              />
            </label>
            <label className="text-xs">
              <div className="mb-1 text-muted-foreground">Limit</div>
              <select
                value={queueLimit}
                onChange={(e) => setQueueLimit(parseInt(e.target.value, 10))}
                className="rounded-md border border-border bg-background px-2 py-1 text-sm"
              >
                {[25, 50, 100, 200].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button
              onClick={loadQueue} disabled={queueLoading}
              className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >Apply</button>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{selected.size} selected</span>
              <button onClick={selectAllVisible} disabled={queue.length === 0}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-muted disabled:opacity-50">
                Select all visible
              </button>
              <button onClick={clearSelection} disabled={selected.size === 0}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-muted disabled:opacity-50">
                Clear
              </button>
              <button onClick={() => bulkResolve("approved")} disabled={selected.size === 0 || bulkBusy}
                className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-medium text-white disabled:opacity-50">
                Approve {selected.size || ""}
              </button>
              <button onClick={() => bulkResolve("rejected")} disabled={selected.size === 0 || bulkBusy}
                className="rounded-md bg-rose-500 px-3 py-1 text-xs font-medium text-white disabled:opacity-50">
                Reject {selected.size || ""}
              </button>
            </div>
          </div>
          {queue.length === 0 && !queueLoading && (
            <p className="text-sm text-muted-foreground">No pending review items. Run "Apply site-wide" to populate.</p>
          )}
          <div className="space-y-3">
            {queue.map((q) => (
              <article key={q.id} className="rounded-md border border-border bg-background p-4">
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={selected.has(q.id)}
                      onChange={() => toggleSelected(q.id)}
                      className="mt-1"
                    />
                    <div>
                      <h3 className="text-sm font-medium">{q.product_name}</h3>
                      <div className="text-xs text-muted-foreground">
                        ID {q.woo_id} · current: {fmt(q.current_categories)} · conf {Math.round((q.confidence ?? 0) * 100)}%
                        {q.ai_used && " · AI consulted"}
                      </div>
                    </div>
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => resolveQueueItem(q.id, "approved")}
                      className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-medium text-white"
                    >Approve</button>
                    <button
                      onClick={() => resolveQueueItem(q.id, "rejected")}
                      className="rounded-md bg-rose-500 px-3 py-1 text-xs font-medium text-white"
                    >Reject</button>
                  </div>
                </div>
                <div className="grid gap-2 text-xs md:grid-cols-2">
                  <div>
                    <div className="font-semibold uppercase tracking-wide text-muted-foreground">Proposed slugs</div>
                    <ul>
                      {(q.proposed_derived_slugs ?? []).map((p: any, i: number) => (
                        <li key={i}>
                          <span className="font-mono">{p.slug}</span> · {Math.round((p.confidence ?? 0) * 100)}% · <span className="text-muted-foreground">{p.source}</span> — {p.reason}
                        </li>
                      ))}
                      {(!q.proposed_derived_slugs || q.proposed_derived_slugs.length === 0) && <li className="italic">none</li>}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold uppercase tracking-wide text-muted-foreground">Reasons</div>
                    <ul>{(q.reasons ?? []).map((r: string, i: number) => <li key={i}>· {r}</li>)}</ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {applyProgress && !applying && (
          <div className="mb-6 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800">
            Applied to {applyProgress.updated} products across {applyProgress.total_pages} pages.
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {run && (
          <section className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              { k: "Sampled", v: stats.total },
              { k: "Multi-category", v: stats.multi },
              { k: "AI-assisted", v: stats.ai },
              { k: "Needs review", v: stats.review },
              { k: "Approved", v: stats.approved },
            ].map((s) => (
              <div key={s.k} className="rounded-lg border border-border bg-card p-4">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">{s.k}</div>
                <div className="mt-1 text-2xl font-semibold">{s.v}</div>
              </div>
            ))}
          </section>
        )}

        {run && (
          <p className="mb-6 text-xs text-muted-foreground">
            Run started {new Date(run.started_at).toLocaleString()} · {run.notes}
          </p>
        )}

        <section className="space-y-10">
          {Array.from(byBucket.entries()).map(([bucket, items]) => (
            <div key={bucket}>
              <h2 className="mb-4 text-xl font-semibold">
                {bucket}{" "}
                <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
              </h2>
              <div className="space-y-4">
                {items.map((it) => (
                  <article key={it.id} className="rounded-lg border border-border bg-card p-5">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-medium">{it.product_name}</h3>
                        <div className="mt-1 text-xs text-muted-foreground">
                          ID {it.woo_id} · current: {fmt(it.current_categories)}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {it.multi_category && <span className="rounded-full bg-blue-500/15 px-2 py-1 text-blue-700">multi-category</span>}
                        {it.ai_used && <span className="rounded-full bg-purple-500/15 px-2 py-1 text-purple-700">AI</span>}
                        <span className={`rounded-full px-2 py-1 ${it.confidence >= 0.6 ? "bg-emerald-500/15 text-emerald-700" : it.confidence >= 0.3 ? "bg-amber-500/15 text-amber-700" : "bg-rose-500/15 text-rose-700"}`}>
                          confidence {Math.round((it.confidence ?? 0) * 100)}%
                        </span>
                        <button
                          onClick={() => setStatus(it.id, it.status === "approved" ? "pending" : "approved")}
                          className={`rounded-md px-3 py-1 text-xs font-medium ${it.status === "approved" ? "bg-emerald-500 text-white" : "border border-border bg-background hover:bg-muted"}`}
                        >
                          {it.status === "approved" ? "Approved ✓" : "Approve"}
                        </button>
                        <button
                          onClick={() => setStatus(it.id, it.status === "rejected" ? "pending" : "rejected")}
                          className={`rounded-md px-3 py-1 text-xs font-medium ${it.status === "rejected" ? "bg-rose-500 text-white" : "border border-border bg-background hover:bg-muted"}`}
                        >
                          {it.status === "rejected" ? "Rejected ✗" : "Reject"}
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-md border border-border bg-background p-3">
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">From WooCommerce</h4>
                        <dl className="space-y-1 text-sm">
                          <div><dt className="inline text-muted-foreground">Tags: </dt><dd className="inline">{fmt(it.current_tags)}</dd></div>
                          {it.current_attributes.map((a, i) => (
                            <div key={i}>
                              <dt className="inline text-muted-foreground">{a.name}{a.variation ? " (var)" : ""}: </dt>
                              <dd className="inline">{fmt(a.options)}</dd>
                            </div>
                          ))}
                          <div><dt className="inline text-muted-foreground">Variations: </dt><dd className="inline">{Array.isArray(it.current_variations) ? it.current_variations.length : 0}</dd></div>
                        </dl>
                      </div>

                      <div className="rounded-md border border-border bg-background p-3">
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Recommended categories</h4>
                        <ul className="space-y-1 text-sm">
                          {it.recommended_categories.map((c) => (
                            <li key={c.slug} className="flex justify-between gap-2">
                              <span className="font-mono">{c.slug}</span>
                              <span className="text-muted-foreground">{c.reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-md border border-border bg-background p-3">
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Normalized attributes</h4>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                          {Object.entries(it.recommended_attributes).map(([k, v]) => (
                            <div key={k} className="contents">
                              <dt className="text-muted-foreground">{k}</dt>
                              <dd>{fmt(v)}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div className="rounded-md border border-border bg-background p-3">
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Filters & variations</h4>
                        <div className="text-sm">
                          <div className="mb-2"><span className="text-muted-foreground">Filters: </span>{fmt(it.recommended_filters)}</div>
                          <div>
                            <div className="text-muted-foreground">Variation selectors:</div>
                            {it.recommended_variation_selectors.length === 0 && <div className="italic">none</div>}
                            <ul>
                              {it.recommended_variation_selectors.map((v, i) => (
                                <li key={i}>
                                  <span className="font-medium">{v.name}</span> · {v.options.join(", ")}{" "}
                                  <span className="text-xs text-muted-foreground">[{v.source}]</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>

                    {it.needs_review.length > 0 && (
                      <div className="mt-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-800">
                        <span className="font-semibold">Needs review: </span>
                        {it.needs_review.join(" · ")}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>

        {!run && !loading && (
          <p className="text-sm text-muted-foreground">No audit run yet. Click "Run new audit" to start.</p>
        )}
      </div>
    </main>
  );
}