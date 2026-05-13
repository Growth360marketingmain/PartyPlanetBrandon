import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type SampleItem = {
  bucket: string;
  woo_id: number;
  title: string;
  categories: string[];
  woo_attributes: { name: string; options: string[] }[];
  woo_tags: string[];
  normalized: Record<string, unknown>;
  confidence: number;
  unmapped: { kind: string; raw: string }[];
};

type AuditResponse = { ok: boolean; sample_size: number; sample: SampleItem[] };

const fmt = (v: unknown): string => {
  if (v == null || v === "") return "—";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  return String(v);
};

export default function AdminAudit() {
  const [data, setData] = useState<AuditResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<
    { id: number; name: string; slug: string; product_count: number; descendant_product_count: number }[]
  >([]);
  const [selectedCat, setSelectedCat] = useState<string>("");
  const [productSyncing, setProductSyncing] = useState(false);
  const [productMsg, setProductMsg] = useState<string | null>(null);

  const loadCategories = async () => {
    const { data, error } = await supabase
      .from("woo_categories")
      .select("id,name,slug,product_count,descendant_product_count")
      .order("name", { ascending: true });

    if (error) {
      setError(error.message);
      setCategories([]);
      return;
    }

    setCategories((data ?? []) as any);
  };

  const callSync = async (params: Record<string, string>) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("You must be logged in as an admin.");
    const qs = new URLSearchParams(params).toString();
    const url = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/woo-sync?${qs}`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
    return json;
  };

  const syncProductsForCategory = async () => {
    if (!selectedCat) {
      setProductMsg("❌ Pick a category first.");
      return;
    }
    setProductSyncing(true);
    setProductMsg(`Starting sync for category ${selectedCat}…`);
    try {
      let page = 1;
      let totalSynced = 0;
      const t0 = Date.now();
      while (true) {
        setProductMsg(`Syncing category ${selectedCat} — page ${page}… (${totalSynced} so far)`);
        const json = await callSync({
          kind: "products",
          category: selectedCat,
          page: String(page),
          per_page: "50",
        });
        totalSynced += json.products_synced ?? 0;
        if (json.done || !json.next_page) break;
        page = json.next_page;
      }
      // Recompute counts so the catalog reflects the new data
      await callSync({ kind: "recompute" });
      setProductMsg(`✅ Synced ${totalSynced} products for category ${selectedCat} in ${Date.now() - t0}ms`);
    } catch (e: any) {
      setProductMsg(`❌ ${e?.message ?? String(e)}`);
    } finally {
      setProductSyncing(false);
    }
  };

  const syncCategories = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("You must be logged in as an admin.");
      const url = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/woo-sync?kind=categories`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
      setSyncMsg(`✅ Synced ${json.categories_synced ?? 0} categories in ${json.duration_ms}ms`);
    } catch (e: any) {
      setSyncMsg(`❌ ${e?.message ?? String(e)}`);
    } finally {
      setSyncing(false);
    }
  };

  const run = async (accessToken: string) => {
    setLoading(true);
    setError(null);
    try {
      // Read-only sample audit. Never trigger the orchestrator from page load.
      const url = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/woo-sync?kind=sample-audit`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
      setData(json as AuditResponse);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_e, nextSession) => {
      if (!active) return;
      setSession(nextSession);
    });

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!active) return;
      setSession(initialSession);
      setAuthReady(true);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;

    let cancelled = false;

    const initAudit = async () => {
      if (!session?.access_token) {
        if (cancelled) return;
        setCheckingAccess(false);
        setIsAdmin(false);
        setData(null);
        setCategories([]);
        setError("You're not signed in on this preview. Please sign in here to use the audit.");
        return;
      }

      setCheckingAccess(true);
      setError(null);

      const { data: roles, error: roleError } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .limit(1);

      if (cancelled) return;

      if (roleError) {
        setCheckingAccess(false);
        setIsAdmin(null);
        setError(roleError.message);
        return;
      }

      const hasAdminRole = (roles?.length ?? 0) > 0;
      setIsAdmin(hasAdminRole);

      if (!hasAdminRole) {
        setCheckingAccess(false);
        setData(null);
        setCategories([]);
        setError("This account is signed in, but it does not have admin access.");
        return;
      }

      await Promise.all([
        loadCategories(),
        run(session.access_token),
      ]);

      if (!cancelled) setCheckingAccess(false);
    };

    initAudit();

    return () => {
      cancelled = true;
    };
  }, [authReady, session]);

  const byBucket = useMemo(() => {
    const m = new Map<string, SampleItem[]>();
    for (const it of data?.sample ?? []) {
      const k = it.bucket || "Other";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(it);
    }
    return m;
  }, [data]);

  const unmappedSummary = useMemo(() => {
    const m = new Map<string, Map<string, number>>();
    for (const it of data?.sample ?? []) {
      for (const u of it.unmapped) {
        if (!m.has(u.kind)) m.set(u.kind, new Map());
        const inner = m.get(u.kind)!;
        inner.set(u.raw, (inner.get(u.raw) ?? 0) + 1);
      }
    }
    return Array.from(m.entries()).map(([kind, vals]) => ({
      kind,
      values: Array.from(vals.entries()).sort((a, b) => b[1] - a[1]),
    }));
  }, [data]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-8 flex items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Catalog Normalization Audit</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sample of products run through the dictionary-driven normalizer.
              Review unmapped values before applying to the full catalog.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={syncCategories}
              disabled={syncing || checkingAccess || !isAdmin}
              className="rounded-md border border-border bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {syncing ? "Syncing…" : "Sync Categories"}
            </button>
            <button
              onClick={() => session?.access_token && run(session.access_token)}
              disabled={loading || checkingAccess || !session?.access_token || !isAdmin}
              className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {loading ? "Running…" : "Re-run audit"}
            </button>
          </div>
        </header>

        {syncMsg && (
          <div className="mb-4 rounded-md border border-border bg-card p-3 text-sm">{syncMsg}</div>
        )}

        <section className="mb-6 rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Sync products by category
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="min-w-[260px] rounded-md border border-border bg-background px-3 py-2 text-sm"
              disabled={productSyncing || checkingAccess || !isAdmin}
            >
              <option value="">Select a category…</option>
              {categories
                .filter((c) => (c.product_count ?? 0) + (c.descendant_product_count ?? 0) > 0)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.slug} ({c.product_count}
                    {c.descendant_product_count > c.product_count
                      ? ` / ${c.descendant_product_count} w/ subs`
                      : ""}
                    )
                  </option>
                ))}
            </select>
            <button
              onClick={syncProductsForCategory}
              disabled={productSyncing || !selectedCat || checkingAccess || !isAdmin}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {productSyncing ? "Syncing…" : "Sync Products"}
            </button>
          </div>
          {productMsg && (
            <div className="mt-3 rounded-md border border-border bg-background p-3 text-sm">{productMsg}</div>
          )}
        </section>

        {checkingAccess && (
          <div className="mb-6 rounded-md border border-border bg-card p-4 text-sm text-muted-foreground">
            Checking your admin access…
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {data && (
          <>
            <section className="mb-10 rounded-lg border border-border bg-card p-5">
              <h2 className="mb-3 text-lg font-semibold">Unmapped values ({unmappedSummary.reduce((n, g) => n + g.values.length, 0)})</h2>
              {unmappedSummary.length === 0 ? (
                <p className="text-sm text-muted-foreground">No unmapped values in this sample. ✅</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {unmappedSummary.map((g) => (
                    <div key={g.kind} className="rounded-md border border-border bg-background p-3">
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g.kind}</div>
                      <ul className="space-y-1 text-sm">
                        {g.values.map(([raw, n]) => (
                          <li key={raw} className="flex justify-between gap-2">
                            <span className="font-mono">{raw}</span>
                            <span className="text-muted-foreground">×{n}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-10">
              {Array.from(byBucket.entries()).map(([bucket, items]) => (
                <div key={bucket}>
                  <h2 className="mb-4 text-xl font-semibold">{bucket} <span className="text-sm font-normal text-muted-foreground">({items.length})</span></h2>
                  <div className="space-y-4">
                    {items.map((it) => (
                      <article key={`${bucket}-${it.woo_id}`} className="rounded-lg border border-border bg-card p-5">
                        <div className="mb-3 flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-base font-medium">{it.title}</h3>
                            <div className="mt-1 text-xs text-muted-foreground">
                              ID {it.woo_id} · {it.categories.filter((c) => c.toLowerCase() !== "uncategorized").join(" / ") || "Needs review"}
                            </div>
                          </div>
                          <div className="text-xs">
                            <span className={`rounded-full px-2 py-1 ${it.confidence >= 0.6 ? "bg-emerald-500/15 text-emerald-700" : it.confidence >= 0.3 ? "bg-amber-500/15 text-amber-700" : "bg-rose-500/15 text-rose-700"}`}>
                              confidence {Math.round(it.confidence * 100)}%
                            </span>
                          </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Raw from WooCommerce</h4>
                            <dl className="space-y-1 text-sm">
                              <div><dt className="inline text-muted-foreground">Tags: </dt><dd className="inline">{fmt(it.woo_tags)}</dd></div>
                              {it.woo_attributes.map((a) => (
                                <div key={a.name}><dt className="inline text-muted-foreground">{a.name}: </dt><dd className="inline">{fmt(a.options)}</dd></div>
                              ))}
                            </dl>
                          </div>

                          <div>
                            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Normalized</h4>
                            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                              {Object.entries(it.normalized).map(([k, v]) => (
                                <div key={k} className="contents">
                                  <dt className="text-muted-foreground">{k}</dt>
                                  <dd>{fmt(v)}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </div>

                        {it.unmapped.length > 0 && (
                          <div className="mt-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
                            <div className="text-xs font-semibold uppercase tracking-wide text-amber-700">Unmapped</div>
                            <ul className="mt-1 text-sm">
                              {it.unmapped.map((u, i) => (
                                <li key={i}><span className="text-muted-foreground">{u.kind}:</span> <span className="font-mono">{u.raw}</span></li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}