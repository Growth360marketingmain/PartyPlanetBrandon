import { useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2, RefreshCw, Search, Eye, EyeOff, Wand2, Check, X } from "lucide-react";
import { toast } from "sonner";

type CoverageRow = {
  category_id: number;
  category_name: string;
  category_path: string;
  product_count: number;
  visible_on_frontend: boolean;
  visible_in_main_nav: boolean;
  visible_in_mega_menu: boolean;
  force_visible: boolean;
  force_hidden: boolean;
  minimum_products_required: number;
  status: "good" | "low_coverage" | "empty" | "hidden" | "needs_review";
  pending_assignments: number;
  approved_assignments: number;
  aliases: { id: string; alias_term: string }[];
};

type Suggestion = {
  woo_product_id: number;
  name: string;
  score: number;
  matched_terms: string[];
  main_image_url?: string | null;
  price?: string | null;
};

const STATUS_STYLES: Record<CoverageRow["status"], string> = {
  good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  low_coverage: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  empty: "bg-red-500/15 text-red-700 dark:text-red-400",
  hidden: "bg-muted text-muted-foreground",
  needs_review: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
};

async function callAdmin<T = any>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke("category-coverage-admin", {
    body: { action, ...payload },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as T;
}

export default function CategoryCoverage() {
  const [rows, setRows] = useState<CoverageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CoverageRow["status"]>("all");

  const [activeCategory, setActiveCategory] = useState<CoverageRow | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [newAlias, setNewAlias] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await callAdmin<{ rows: CoverageRow[] }>("list");
      setRows(data.rows ?? []);
    } catch (e: any) {
      toast.error("Failed to load", { description: e.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await callAdmin("refresh");
      toast.success("Coverage refreshed");
      await load();
    } catch (e: any) {
      toast.error("Refresh failed", { description: e.message });
    } finally {
      setRefreshing(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return r.category_path.toLowerCase().includes(q) || r.category_name.toLowerCase().includes(q);
    });
  }, [rows, search, statusFilter]);

  const stats = useMemo(() => {
    const s = { good: 0, low: 0, empty: 0, hidden: 0 };
    for (const r of rows) {
      if (r.status === "good") s.good++;
      else if (r.status === "low_coverage") s.low++;
      else if (r.status === "empty") s.empty++;
      else if (r.status === "hidden" || r.force_hidden) s.hidden++;
    }
    return s;
  }, [rows]);

  const openSuggestions = async (cat: CoverageRow) => {
    setActiveCategory(cat);
    setSelected(new Set());
    setSuggestions([]);
    setLoadingSuggestions(true);
    try {
      const data = await callAdmin<{ suggestions: Suggestion[] }>("suggest", {
        category_id: cat.category_id,
      });
      setSuggestions(data.suggestions ?? []);
    } catch (e: any) {
      toast.error("Failed to load suggestions", { description: e.message });
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const approveSelected = async () => {
    if (!activeCategory || !selected.size) return;
    try {
      await callAdmin("approve", {
        category_id: activeCategory.category_id,
        woo_product_ids: Array.from(selected),
      });
      toast.success(`Approved ${selected.size} products`);
      setSuggestions((prev) => prev.filter((s) => !selected.has(s.woo_product_id)));
      setSelected(new Set());
      await load();
    } catch (e: any) {
      toast.error("Approve failed", { description: e.message });
    }
  };

  const approveAll = async () => {
    if (!activeCategory || !suggestions.length) return;
    const ids = suggestions.map((s) => s.woo_product_id);
    try {
      await callAdmin("approve", { category_id: activeCategory.category_id, woo_product_ids: ids });
      toast.success(`Approved ${ids.length} products`);
      setSuggestions([]);
      setSelected(new Set());
      await load();
    } catch (e: any) {
      toast.error("Approve failed", { description: e.message });
    }
  };

  const rejectOne = async (woo_product_id: number) => {
    if (!activeCategory) return;
    try {
      await callAdmin("reject", { category_id: activeCategory.category_id, woo_product_ids: [woo_product_id] });
      setSuggestions((prev) => prev.filter((s) => s.woo_product_id !== woo_product_id));
    } catch (e: any) {
      toast.error("Reject failed", { description: e.message });
    }
  };

  const toggleForce = async (cat: CoverageRow, key: "force_visible" | "force_hidden", value: boolean) => {
    try {
      const action = key === "force_visible" ? "set_force_visible" : "set_force_hidden";
      await callAdmin(action, { category_id: cat.category_id, value });
      await load();
    } catch (e: any) {
      toast.error("Update failed", { description: e.message });
    }
  };

  const updateMin = async (cat: CoverageRow, value: number) => {
    try {
      await callAdmin("set_min_products", { category_id: cat.category_id, value });
      await load();
    } catch (e: any) {
      toast.error("Update failed", { description: e.message });
    }
  };

  const addAlias = async () => {
    if (!activeCategory || !newAlias.trim()) return;
    try {
      await callAdmin("add_alias", { category_id: activeCategory.category_id, term: newAlias.trim() });
      setNewAlias("");
      toast.success("Alias added");
      await load();
      // refresh local activeCategory aliases
      const fresh = (await callAdmin<{ rows: CoverageRow[] }>("list")).rows.find(
        (r) => r.category_id === activeCategory.category_id,
      );
      if (fresh) setActiveCategory(fresh);
    } catch (e: any) {
      toast.error("Failed to add alias", { description: e.message });
    }
  };

  const removeAlias = async (alias_id: string) => {
    try {
      await callAdmin("remove_alias", { alias_id });
      const fresh = (await callAdmin<{ rows: CoverageRow[] }>("list")).rows.find(
        (r) => r.category_id === activeCategory?.category_id,
      );
      if (fresh) setActiveCategory(fresh);
      await load();
    } catch (e: any) {
      toast.error("Failed to remove alias", { description: e.message });
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6 max-w-7xl">
      <header className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Category Coverage</h1>
          <p className="text-muted-foreground mt-1">
            Hide empty categories and assign products across multiple frontend categories
            without touching WooCommerce.
          </p>
        </div>
        <Button onClick={refresh} disabled={refreshing} variant="outline">
          {refreshing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Recalculate
        </Button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Good", value: stats.good, key: "good" },
          { label: "Low coverage", value: stats.low, key: "low_coverage" },
          { label: "Empty", value: stats.empty, key: "empty" },
          { label: "Hidden", value: stats.hidden, key: "hidden" },
        ].map((s) => (
          <Card
            key={s.key}
            className="p-4 cursor-pointer hover:bg-accent/40 transition-colors"
            onClick={() => setStatusFilter(statusFilter === (s.key as any) ? "all" : (s.key as any))}
          >
            <div className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</div>
            <div className="text-2xl font-bold mt-1">{s.value}</div>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="flex gap-2 items-center flex-wrap">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Badge variant="outline">{filtered.length} of {rows.length}</Badge>
          {statusFilter !== "all" && (
            <Button size="sm" variant="ghost" onClick={() => setStatusFilter("all")}>Clear filter</Button>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading coverage…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-3 py-3">Status</th>
                  <th className="text-right px-3 py-3">Products</th>
                  <th className="text-right px-3 py-3">Min</th>
                  <th className="text-center px-3 py-3">Visible</th>
                  <th className="text-center px-3 py-3">Force show</th>
                  <th className="text-center px-3 py-3">Force hide</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.category_id} className="border-t hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="font-medium">{r.category_name}</div>
                      <div className="text-xs text-muted-foreground">{r.category_path}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge className={STATUS_STYLES[r.status]} variant="secondary">
                        {r.status.replace("_", " ")}
                      </Badge>
                      {r.pending_assignments > 0 && (
                        <div className="text-xs text-blue-600 mt-1">{r.pending_assignments} pending</div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.product_count}</td>
                    <td className="px-3 py-2.5 text-right">
                      <Input
                        type="number"
                        min={0}
                        value={r.minimum_products_required}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setRows((prev) => prev.map((x) => x.category_id === r.category_id ? { ...x, minimum_products_required: v } : x));
                        }}
                        onBlur={(e) => updateMin(r, Number(e.target.value))}
                        className="h-8 w-16 text-right"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {r.visible_on_frontend ? (
                        <Eye className="h-4 w-4 text-emerald-600 inline" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-muted-foreground inline" />
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Switch
                        checked={r.force_visible}
                        onCheckedChange={(v) => toggleForce(r, "force_visible", v)}
                      />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Switch
                        checked={r.force_hidden}
                        onCheckedChange={(v) => toggleForce(r, "force_hidden", v)}
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button size="sm" variant="outline" onClick={() => openSuggestions(r)}>
                        <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                        Find matches
                      </Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                      No categories match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog open={!!activeCategory} onOpenChange={(o) => { if (!o) setActiveCategory(null); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{activeCategory?.category_name}</DialogTitle>
            <div className="text-xs text-muted-foreground">{activeCategory?.category_path}</div>
          </DialogHeader>

          {activeCategory && (
            <>
              <section className="space-y-2">
                <div className="text-sm font-semibold">Aliases</div>
                <p className="text-xs text-muted-foreground">
                  Terms used to match products to this category from titles, tags, and descriptions.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(activeCategory.aliases ?? []).map((a) => (
                    <Badge key={a.id} variant="secondary" className="gap-1.5">
                      {a.alias_term}
                      <button onClick={() => removeAlias(a.id)} className="hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {(activeCategory.aliases ?? []).length === 0 && (
                    <span className="text-xs text-muted-foreground">No aliases yet.</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add alias (e.g. tablecloth)"
                    value={newAlias}
                    onChange={(e) => setNewAlias(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") addAlias(); }}
                  />
                  <Button size="sm" onClick={addAlias}>Add</Button>
                </div>
              </section>

              <section className="space-y-2 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">Suggested products</div>
                    <p className="text-xs text-muted-foreground">
                      Matches found by alias + name rules. Approve to surface them in this category.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {selected.size > 0 && (
                      <Button size="sm" onClick={approveSelected}>
                        <Check className="h-3.5 w-3.5 mr-1.5" /> Approve {selected.size}
                      </Button>
                    )}
                    {suggestions.length > 0 && (
                      <Button size="sm" variant="secondary" onClick={approveAll}>
                        Approve all ({suggestions.length})
                      </Button>
                    )}
                  </div>
                </div>

                {loadingSuggestions ? (
                  <div className="py-8 flex items-center justify-center text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" /> Finding matches…
                  </div>
                ) : suggestions.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-6 text-center">
                    No suggestions. Add more aliases to find products.
                  </p>
                ) : (
                  <ul className="divide-y rounded-md border">
                    {suggestions.map((s) => {
                      const checked = selected.has(s.woo_product_id);
                      return (
                        <li key={s.woo_product_id} className="flex items-center gap-3 px-3 py-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setSelected((prev) => {
                                const next = new Set(prev);
                                if (e.target.checked) next.add(s.woo_product_id);
                                else next.delete(s.woo_product_id);
                                return next;
                              });
                            }}
                            className="h-4 w-4"
                          />
                          {s.main_image_url ? (
                            <img src={s.main_image_url} alt="" className="h-10 w-10 rounded object-cover bg-muted" />
                          ) : (
                            <div className="h-10 w-10 rounded bg-muted" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{s.name}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              {(s.matched_terms ?? []).slice(0, 4).join(", ")}
                            </div>
                          </div>
                          <Badge variant="outline" className="tabular-nums">{Number(s.score).toFixed(2)}</Badge>
                          <Button size="sm" variant="ghost" onClick={() => rejectOne(s.woo_product_id)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveCategory(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}