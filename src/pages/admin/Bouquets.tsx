import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Save, Loader2, Search } from "lucide-react";
import type { BouquetRule, BouquetReview } from "@/lib/bouquet-rules";

/* ------------------------------ types ------------------------------ */

type BouquetProduct = {
  id: string;
  woo_id: number;
  name: string;
  slug: string;
  main_image_url: string | null;
  short_description: string | null;
};

type BagProduct = {
  woo_id: number;
  name: string;
  price: number | null;
};

type BuilderCandidate = {
  woo_id: number;
  name: string;
  price: number | null;
  image: string | null;
  balloon_type: string | null;
  category_slugs: string[];
};

type Slot = { id: string; slot_key: string; label: string };

const COLOR_FAMILIES = [
  "white","black","silver","gold","red","pink","peach","orange","yellow",
  "green","mint","teal","blue","navy","purple","lavender","brown",
];
const BALLOON_TYPES = ["latex", "foil", "bubble", "specialty"];

/* ------------------------------ page ------------------------------ */

export default function AdminBouquets() {
  const [bouquets, setBouquets] = useState<BouquetProduct[]>([]);
  const [rulesByWooId, setRulesByWooId] = useState<Record<number, BouquetRule>>({});
  const [bagOptions, setBagOptions] = useState<BagProduct[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [builderCandidates, setBuilderCandidates] = useState<BuilderCandidate[]>([]);
  const [activeWooId, setActiveWooId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Load bouquets, rules, slots, bag options
  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ data: prodRows }, { data: ruleRows }, { data: slotRows }, { data: bagRows }] =
        await Promise.all([
          supabase
            .from("products")
            .select("id,woo_id,name,slug,main_image_url,short_description,category_slugs")
            .contains("category_slugs", ["bouquets"])
            .eq("status", "publish")
            .order("name", { ascending: true })
            .limit(200),
          supabase.from("bouquet_rules").select("*"),
          supabase
            .from("bouquet_slots")
            .select("id,slot_key,label,position")
            .eq("enabled", true)
            .order("position", { ascending: true }),
          supabase
            .from("products")
            .select("woo_id,name,price")
            .or("name.ilike.%transport bag%,name.ilike.%balloon bag%,name.ilike.%bouquet bag%")
            .eq("status", "publish")
            .order("name", { ascending: true })
            .limit(50),
        ]);

      // Builder-only candidates: hidden from catalog, tagged builder-only,
      // OR in any of the dedicated builder categories.
      const BUILDER_CATEGORY_SLUGS = [
        "standard-bouquet-toppers",
        "super-shape-bouquet-toppers",
        "latex-balloons-builder",
        "balloon-weights",
        "balloon-weights-bouquet",
      ];
      const { data: candRows } = await supabase
        .from("products")
        .select("woo_id,name,price,main_image_url,balloon_type,catalog_visibility,tags_norm,category_slugs")
        .eq("status", "publish")
        .or(
          `catalog_visibility.eq.hidden,tags_norm.cs.{builder-only},category_slugs.ov.{${BUILDER_CATEGORY_SLUGS.join(",")}}`,
        )
        .order("name", { ascending: true })
        .limit(1000);
      setBuilderCandidates(
        (candRows ?? []).map((p: any) => ({
          woo_id: Number(p.woo_id),
          name: String(p.name),
          price: p.price != null ? Number(p.price) : null,
          image: p.main_image_url ?? null,
          balloon_type: p.balloon_type ?? null,
          category_slugs: Array.isArray(p.category_slugs) ? p.category_slugs : [],
        })),
      );

      const ruleMap: Record<number, BouquetRule> = {};
      for (const r of ruleRows ?? []) {
        ruleMap[Number((r as any).woo_product_id)] = r as unknown as BouquetRule;
      }
      setRulesByWooId(ruleMap);
      setBouquets((prodRows ?? []) as any);
      setSlots((slotRows ?? []) as any);
      setBagOptions(
        (bagRows ?? []).map((b: any) => ({
          woo_id: Number(b.woo_id),
          name: String(b.name),
          price: b.price != null ? Number(b.price) : null,
        })),
      );
      if (!activeWooId && prodRows?.length) setActiveWooId(Number((prodRows[0] as any).woo_id));
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bouquets;
    return bouquets.filter(
      (b) => b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q),
    );
  }, [search, bouquets]);

  const active = bouquets.find((b) => b.woo_id === activeWooId);
  const activeRule = activeWooId != null ? rulesByWooId[activeWooId] ?? null : null;

  const upsertLocalRule = (rule: BouquetRule) => {
    setRulesByWooId((prev) => ({ ...prev, [rule.woo_product_id]: rule }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="font-display text-2xl font-medium tracking-tight">Bouquet Rules</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Configure builder constraints, mandatory transport bag, treatment pricing, and content for each bouquet.
        </p>

        {loading ? (
          <div className="mt-12 flex items-center gap-2 text-sm text-foreground/60">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading bouquets…
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[280px_1fr]">
            {/* List */}
            <aside className="rounded-lg border border-border-subtle bg-background">
              <div className="border-b border-border-subtle p-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search bouquets…"
                    className="w-full rounded-md border border-border-subtle bg-background py-1.5 pl-8 pr-2 text-sm focus:border-foreground/60 focus:outline-none"
                  />
                </div>
              </div>
              <ul className="max-h-[70vh] overflow-y-auto">
                {filtered.map((b) => {
                  const has = !!rulesByWooId[b.woo_id];
                  const isActive = b.woo_id === activeWooId;
                  return (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => setActiveWooId(b.woo_id)}
                        className={
                          "flex w-full items-center gap-3 border-b border-border-subtle px-3 py-2 text-left text-sm transition-colors " +
                          (isActive ? "bg-foreground/5" : "hover:bg-foreground/[0.03]")
                        }
                      >
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded bg-cream/40">
                          {b.main_image_url && (
                            <img src={b.main_image_url} alt="" className="h-full w-full object-contain" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[12.5px] font-medium">{b.name}</p>
                          <p className="text-[10.5px] text-foreground/50">
                            {has ? "Configured" : "Not configured"}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* Editor */}
            <main>
              {active ? (
                <BouquetEditor
                  key={active.woo_id}
                  product={active}
                  rule={activeRule}
                  slots={slots}
                  bagOptions={bagOptions}
                  builderCandidates={builderCandidates}
                  onSaved={upsertLocalRule}
                />
              ) : (
                <p className="text-sm text-foreground/60">Select a bouquet to configure.</p>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ editor ------------------------------ */

function BouquetEditor({
  product,
  rule,
  slots,
  bagOptions,
  builderCandidates,
  onSaved,
}: {
  product: BouquetProduct;
  rule: BouquetRule | null;
  slots: Slot[];
  bagOptions: BagProduct[];
  builderCandidates: BuilderCandidate[];
  onSaved: (r: BouquetRule) => void;
}) {
  const empty: BouquetRule = {
    id: "",
    woo_product_id: product.woo_id,
    product_slug: product.slug,
    allowed_slot_keys: slots.map((s) => s.slot_key),
    max_balloons: 9,
    min_balloons: 0,
    allowed_color_families: [],
    allowed_balloon_types: ["latex", "foil"],
    notes: null,
    bag_woo_product_id: null,
    bag_count: 1,
    bag_unit_price: 1,
    bag_required: true,
    topper_count: 1,
    latex_count: 5,
    weight_count: 1,
    max_latex_colors: 3,
    topper_woo_ids: [],
    latex_woo_ids: [],
    weight_woo_ids: [],
    treatment_enabled: true,
    treatment_flat_price: 0,
    treatment_per_balloon_price: 1.5,
    treatment_label: "Hi-Float treatment",
    treatment_helper:
      "Treated balloons stay afloat up to 3 days. Untreated last 6–8 hours.",
    description_md: null,
    what_you_get: [],
    reviews: [],
    content_status: "draft",
    content_generated_at: null,
    enabled: true,
    template_slug: null,
    star_count: 0,
    star_woo_ids: [],
    topper_pick_mode: "single",
    topper_pool_labels: [],
    bag_included: false,
    fulfillment_modes: ["pickup", "delivery"],
    require_local_only: true,
    topper_category_slugs: [],
    star_category_slugs: [],
    weight_category_slugs: [],
    latex_color_families: [],
    latex_category_slugs: [],
  };
  const [form, setForm] = useState<BouquetRule>(rule ?? empty);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const set = <K extends keyof BouquetRule>(k: K, v: BouquetRule[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const toggleArr = (key: "allowed_slot_keys" | "allowed_color_families" | "allowed_balloon_types", v: string) => {
    setForm((f) => {
      const arr = new Set(f[key]);
      if (arr.has(v)) arr.delete(v);
      else arr.add(v);
      return { ...f, [key]: Array.from(arr) };
    });
  };

  const save = async () => {
    // Validate curated builder products meet required counts.
    const shortfalls: string[] = [];
    if (form.topper_woo_ids.length < form.topper_count)
      shortfalls.push(`Toppers: ${form.topper_woo_ids.length}/${form.topper_count} selected`);
    if (form.latex_woo_ids.length < form.latex_count)
      shortfalls.push(`Latex: ${form.latex_woo_ids.length}/${form.latex_count} selected`);
    if (form.weight_woo_ids.length < form.weight_count)
      shortfalls.push(`Weights: ${form.weight_woo_ids.length}/${form.weight_count} selected`);
    if (shortfalls.length) {
      setMsg(`Cannot save — not enough builder products. ${shortfalls.join(" · ")}`);
      return;
    }
    setSaving(true);
    setMsg(null);
    const payload = {
      woo_product_id: form.woo_product_id,
      product_slug: form.product_slug,
      allowed_slot_keys: form.allowed_slot_keys,
      max_balloons: form.max_balloons,
      min_balloons: form.min_balloons,
      allowed_color_families: form.allowed_color_families,
      allowed_balloon_types: form.allowed_balloon_types,
      notes: form.notes,
      bag_woo_product_id: form.bag_woo_product_id,
      bag_count: form.bag_count,
      topper_woo_ids: form.topper_woo_ids,
      latex_woo_ids: form.latex_woo_ids,
      weight_woo_ids: form.weight_woo_ids,
      treatment_enabled: form.treatment_enabled,
      treatment_flat_price: form.treatment_flat_price,
      treatment_per_balloon_price: form.treatment_per_balloon_price,
      treatment_label: form.treatment_label,
      treatment_helper: form.treatment_helper,
      description_md: form.description_md,
      what_you_get: form.what_you_get,
      reviews: form.reviews,
      content_status: form.content_status,
      content_generated_at: form.content_generated_at,
      enabled: form.enabled,
    };
    const { data, error } = await supabase
      .from("bouquet_rules")
      .upsert(payload, { onConflict: "woo_product_id" })
      .select("*")
      .maybeSingle();
    setSaving(false);
    if (error) {
      setMsg(`Save failed: ${error.message}`);
      return;
    }
    setMsg("Saved.");
    if (data) {
      const saved = data as unknown as BouquetRule;
      setForm(saved);
      onSaved(saved);
    }
  };

  const generateContent = async () => {
    setGenerating(true);
    setMsg(null);
    const { data, error } = await supabase.functions.invoke("bouquet-generate-content", {
      body: {
        productName: product.name,
        shortDescription: product.short_description,
        maxBalloons: form.max_balloons,
        includesTransportBag: !!form.bag_woo_product_id,
        notes: form.notes,
      },
    });
    setGenerating(false);
    if (error || (data as any)?.error) {
      setMsg(`AI failed: ${error?.message ?? (data as any)?.error}`);
      return;
    }
    const d = data as { description_md: string; what_you_get: string[]; reviews: BouquetReview[] };
    setForm((f) => ({
      ...f,
      description_md: d.description_md,
      what_you_get: d.what_you_get,
      reviews: d.reviews,
      content_status: "draft",
      content_generated_at: new Date().toISOString(),
    }));
    setMsg("Drafted — review and save to publish.");
  };

  return (
    <div className="space-y-6 rounded-lg border border-border-subtle bg-background p-5">
      <header className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-3">
          {product.main_image_url && (
            <img src={product.main_image_url} alt="" className="h-12 w-12 rounded object-contain" />
          )}
          <div>
            <h2 className="font-display text-lg font-medium">{product.name}</h2>
            <p className="text-[11.5px] text-foreground/50">
              Woo ID {product.woo_id} · /{product.slug}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12.5px] font-semibold text-background hover:opacity-90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
      </header>
      {msg && <p className="text-[12px] text-foreground/70">{msg}</p>}

      {/* Builder constraints */}
      <Section title="Builder constraints">
        <Field label="Allowed slots">
          <div className="flex flex-wrap gap-1.5">
            {slots.map((s) => (
              <Chip
                key={s.id}
                active={form.allowed_slot_keys.includes(s.slot_key)}
                onClick={() => toggleArr("allowed_slot_keys", s.slot_key)}
              >
                {s.label}
              </Chip>
            ))}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Max balloons">
            <NumInput value={form.max_balloons ?? ""} onChange={(v) => set("max_balloons", v)} />
          </Field>
          <Field label="Min balloons">
            <NumInput value={form.min_balloons ?? ""} onChange={(v) => set("min_balloons", v)} />
          </Field>
        </div>
        <Field label="Allowed balloon types">
          <div className="flex flex-wrap gap-1.5">
            {BALLOON_TYPES.map((t) => (
              <Chip
                key={t}
                active={form.allowed_balloon_types.includes(t)}
                onClick={() => toggleArr("allowed_balloon_types", t)}
              >
                {t}
              </Chip>
            ))}
          </div>
        </Field>
        <Field label="Allowed color families (empty = all)">
          <div className="flex flex-wrap gap-1.5">
            {COLOR_FAMILIES.map((c) => (
              <Chip
                key={c}
                active={form.allowed_color_families.includes(c)}
                onClick={() => toggleArr("allowed_color_families", c)}
              >
                {c}
              </Chip>
            ))}
          </div>
        </Field>
        <Field label="Notes (internal)">
          <textarea
            value={form.notes ?? ""}
            onChange={(e) => set("notes", e.target.value)}
            rows={2}
            className="w-full rounded-md border border-border-subtle p-2 text-sm"
          />
        </Field>
      </Section>

      {/* Builder products (curated, hidden from storefront) */}
      <Section title="Builder products (toppers, latex, weights)">
        <p className="text-[12px] text-foreground/60">
          Pick the exact builder-only products allowed in each slot. These products should be marked
          <strong> Catalog visibility: Hidden</strong> in WooCommerce so they don't appear in the shop.
          Anything hidden or tagged <code>builder-only</code> shows up below.
        </p>
        <CuratedPicker
          label="Toppers (foil)"
          candidates={builderCandidates.filter(
            (c) =>
              c.category_slugs.includes("standard-bouquet-toppers") ||
              c.category_slugs.includes("super-shape-bouquet-toppers") ||
              c.balloon_type === "foil" ||
              /topper|foil/i.test(c.name),
          )}
          selected={form.topper_woo_ids}
          onChange={(ids) => set("topper_woo_ids", ids)}
        />
        <CuratedPicker
          label="Latex balloons"
          candidates={builderCandidates.filter(
            (c) =>
              c.category_slugs.includes("latex-balloons-builder") ||
              c.balloon_type === "latex" ||
              /latex/i.test(c.name),
          )}
          selected={form.latex_woo_ids}
          onChange={(ids) => set("latex_woo_ids", ids)}
        />
        <CuratedPicker
          label="Weights / anchors"
          candidates={builderCandidates.filter(
            (c) =>
              c.category_slugs.includes("balloon-weights") ||
              c.category_slugs.includes("balloon-weights-bouquet") ||
              /weight|anchor/i.test(c.name),
          )}
          selected={form.weight_woo_ids}
          onChange={(ids) => set("weight_woo_ids", ids)}
        />
      </Section>

      {/* Bag */}
      <Section title="Mandatory transport bag">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_120px]">
          <Field label="Bag product (Woo)">
            <select
              value={form.bag_woo_product_id ?? ""}
              onChange={(e) =>
                set("bag_woo_product_id", e.target.value ? Number(e.target.value) : null)
              }
              className="w-full rounded-md border border-border-subtle bg-background p-2 text-sm"
            >
              <option value="">— None (no bag enforced) —</option>
              {bagOptions.map((b) => (
                <option key={b.woo_id} value={b.woo_id}>
                  {b.name} {b.price != null ? `($${b.price.toFixed(2)})` : ""}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-foreground/50">
              The selected bag is added automatically to every cart line for this bouquet.
            </p>
          </Field>
          <Field label="Bags needed">
            <NumInput value={form.bag_count} onChange={(v) => set("bag_count", v ?? 1)} />
          </Field>
        </div>
      </Section>

      {/* Treatment */}
      <Section title="Hi-Float treatment">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.treatment_enabled}
            onChange={(e) => set("treatment_enabled", e.target.checked)}
          />
          Offer treatment toggle on this bouquet
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Flat surcharge ($)">
            <NumInput
              step="0.01"
              value={form.treatment_flat_price}
              onChange={(v) => set("treatment_flat_price", v ?? 0)}
            />
          </Field>
          <Field label="Per-balloon surcharge ($)">
            <NumInput
              step="0.01"
              value={form.treatment_per_balloon_price}
              onChange={(v) => set("treatment_per_balloon_price", v ?? 0)}
            />
          </Field>
        </div>
        <Field label="Helper text shown to customer">
          <input
            value={form.treatment_helper}
            onChange={(e) => set("treatment_helper", e.target.value)}
            className="w-full rounded-md border border-border-subtle p-2 text-sm"
          />
        </Field>
      </Section>

      {/* Content */}
      <Section title="Description, what you get & reviews">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={generateContent}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-md border border-foreground bg-background px-3 py-1.5 text-[12.5px] font-semibold hover:bg-foreground/5 disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {form.description_md ? "Regenerate with AI" : "Generate with AI"}
          </button>
          <select
            value={form.content_status}
            onChange={(e) => set("content_status", e.target.value as any)}
            className="rounded-md border border-border-subtle p-1.5 text-[12px]"
          >
            <option value="draft">Draft</option>
            <option value="approved">Approved (publish)</option>
          </select>
        </div>
        <Field label="Description (markdown)">
          <textarea
            value={form.description_md ?? ""}
            onChange={(e) => set("description_md", e.target.value)}
            rows={6}
            className="w-full rounded-md border border-border-subtle p-2 text-sm font-mono"
          />
        </Field>
        <Field label="What you get (one bullet per line)">
          <textarea
            value={form.what_you_get.join("\n")}
            onChange={(e) =>
              set("what_you_get", e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))
            }
            rows={5}
            className="w-full rounded-md border border-border-subtle p-2 text-sm"
          />
        </Field>
        <Field label="Reviews">
          <div className="space-y-2">
            {form.reviews.map((r, i) => (
              <div key={i} className="rounded-md border border-border-subtle p-2 text-sm">
                <div className="grid grid-cols-[1fr_70px_120px] gap-2">
                  <input
                    value={r.author}
                    onChange={(e) => {
                      const next = [...form.reviews];
                      next[i] = { ...r, author: e.target.value };
                      set("reviews", next);
                    }}
                    placeholder="Author"
                    className="rounded border border-border-subtle p-1 text-[12.5px]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={r.rating}
                    onChange={(e) => {
                      const next = [...form.reviews];
                      next[i] = { ...r, rating: Number(e.target.value) };
                      set("reviews", next);
                    }}
                    className="rounded border border-border-subtle p-1 text-[12.5px]"
                  />
                  <input
                    value={r.date}
                    onChange={(e) => {
                      const next = [...form.reviews];
                      next[i] = { ...r, date: e.target.value };
                      set("reviews", next);
                    }}
                    placeholder="YYYY-MM-DD"
                    className="rounded border border-border-subtle p-1 text-[12.5px]"
                  />
                </div>
                <input
                  value={r.title}
                  onChange={(e) => {
                    const next = [...form.reviews];
                    next[i] = { ...r, title: e.target.value };
                    set("reviews", next);
                  }}
                  placeholder="Title"
                  className="mt-1 w-full rounded border border-border-subtle p-1 text-[12.5px]"
                />
                <textarea
                  value={r.body}
                  onChange={(e) => {
                    const next = [...form.reviews];
                    next[i] = { ...r, body: e.target.value };
                    set("reviews", next);
                  }}
                  rows={2}
                  className="mt-1 w-full rounded border border-border-subtle p-1 text-[12.5px]"
                />
                <button
                  type="button"
                  className="mt-1 text-[11px] text-destructive hover:underline"
                  onClick={() => set("reviews", form.reviews.filter((_, j) => j !== i))}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                set("reviews", [
                  ...form.reviews,
                  { author: "", rating: 5, title: "", body: "", date: new Date().toISOString().slice(0, 10) },
                ])
              }
              className="text-[12px] font-medium text-foreground/70 hover:text-foreground hover:underline"
            >
              + Add review
            </button>
          </div>
        </Field>
      </Section>
    </div>
  );
}

/* ------------------------------ ui bits ------------------------------ */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/55">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[12px] font-medium text-foreground/70">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors " +
        (active
          ? "border-foreground bg-foreground text-background"
          : "border-border-subtle text-foreground/70 hover:border-foreground/50")
      }
    >
      {children}
    </button>
  );
}

function NumInput({
  value,
  onChange,
  step = "1",
}: {
  value: number | string;
  onChange: (v: number | null) => void;
  step?: string;
}) {
  return (
    <input
      type="number"
      step={step}
      value={value}
      onChange={(e) => {
        const v = e.target.value;
        onChange(v === "" ? null : Number(v));
      }}
      className="w-full rounded-md border border-border-subtle bg-background p-2 text-sm"
    />
  );
}

function CuratedPicker({
  label,
  candidates,
  selected,
  onChange,
}: {
  label: string;
  candidates: BuilderCandidate[];
  selected: number[];
  onChange: (ids: number[]) => void;
}) {
  const [q, setQ] = useState("");
  const selectedSet = new Set(selected);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return candidates;
    return candidates.filter((c) => c.name.toLowerCase().includes(t));
  }, [q, candidates]);
  const toggle = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  };
  return (
    <div className="rounded-md border border-border-subtle p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold">{label}</p>
        <p className="text-[11px] text-foreground/55">
          {selected.length} selected · {candidates.length} available
        </p>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(candidates.map((c) => c.woo_id))}
          className="rounded border border-foreground bg-foreground px-2 py-0.5 text-[11px] font-semibold text-background hover:opacity-90"
        >
          Select entire category
        </button>
        <button
          type="button"
          onClick={() => onChange([])}
          className="rounded border border-border-subtle px-2 py-0.5 text-[11px] font-medium text-foreground/70 hover:border-foreground/50"
        >
          Clear all
        </button>
        <span className="text-[10.5px] text-foreground/45">
          Tip: leave empty to auto-use the entire builder category (new products included automatically).
        </span>
      </div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={`Search ${label.toLowerCase()}…`}
        className="mb-2 w-full rounded border border-border-subtle p-1.5 text-[12px]"
      />
      {candidates.length === 0 ? (
        <p className="text-[11.5px] text-foreground/50">
          No builder-only products found yet. In WooCommerce, set Catalog visibility to Hidden
          and/or add the <code>builder-only</code> tag, then re-sync.
        </p>
      ) : (
        <div className="max-h-60 overflow-y-auto rounded border border-border-subtle">
          {filtered.map((c) => {
            const on = selectedSet.has(c.woo_id);
            return (
              <label
                key={c.woo_id}
                className={
                  "flex cursor-pointer items-center gap-2 border-b border-border-subtle/60 px-2 py-1.5 text-[12px] last:border-0 " +
                  (on ? "bg-foreground/5" : "hover:bg-foreground/[0.03]")
                }
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(c.woo_id)}
                  className="h-3.5 w-3.5"
                />
                <div className="h-7 w-7 shrink-0 overflow-hidden rounded bg-cream/40">
                  {c.image && (
                    <img src={c.image} alt="" className="h-full w-full object-contain" />
                  )}
                </div>
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                <span className="shrink-0 text-[11px] text-foreground/50">
                  {c.price != null ? `$${c.price.toFixed(2)}` : ""}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}