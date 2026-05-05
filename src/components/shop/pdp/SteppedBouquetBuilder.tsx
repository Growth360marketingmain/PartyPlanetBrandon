import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, X, Sparkles, ShoppingBasket, Scale, Wand2, CircleDot } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import SlotPickerModal from "./SlotPickerModal";

/**
 * Per-bouquet rule-driven stepped builder.
 *
 * Steps (gated, in order):
 *   1. Topper          (rule.topper_count picks, foil products)
 *   2. Latex           (rule.latex_count picks, max rule.max_latex_colors color families)
 *   3. Weight          (rule.weight_count pick)
 *   4. Bag             (mandatory, count + price from rule, not removable)
 *   5. Treatment       (yes/no)
 */

export type SteppedSelection = {
  topper: SlotItem[];
  latex: SlotItem[];
  weight: SlotItem[];
  bag: SlotItem | null;       // resolved automatically from rule.bag_woo_product_id (if set)
  treatment: boolean | null;  // null = not chosen yet
};

export const emptySteppedSelection: SteppedSelection = {
  topper: [], latex: [], weight: [], bag: null, treatment: null,
};

type Props = {
  rule: BouquetRule;
  selection: SteppedSelection;
  onChange: (s: SteppedSelection) => void;
};

type ItemKind = "topper" | "latex" | "weight";

// Default builder category slugs (used when a bouquet doesn't curate explicit woo_ids).
const BUILDER_CATEGORY_SLUGS: Record<ItemKind, string[]> = {
  topper: ["standard-bouquet-toppers", "super-shape-bouquet-toppers"],
  latex: ["latex-balloons-builder"],
  weight: ["balloon-weights", "balloon-weights-bouquet"],
};

async function fetchProducts(opts: { kind: ItemKind; curatedIds?: number[] }): Promise<SlotItem[]> {
  // Curated list takes precedence — fetches by woo_id regardless of catalog
  // visibility so admin-hidden builder products still show up here.
  if (opts.curatedIds && opts.curatedIds.length > 0) {
    const { data } = await supabase
      .from("products")
      .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family")
      .in("woo_id", opts.curatedIds);
    const byId = new Map((data ?? []).map((p: any) => [Number(p.woo_id), p]));
    return opts.curatedIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map(toSlotItem);
  }

  // Fallback: pull from the dedicated builder categories. These categories hold
  // products that may be hidden from storefront catalog, so we don't filter by
  // catalog_visibility here.
  const slugs = BUILDER_CATEGORY_SLUGS[opts.kind];
  let q = supabase
    .from("products")
    .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family")
    .eq("status", "publish")
    .overlaps("category_slugs", slugs)
    .order("name", { ascending: true })
    .limit(300);
  const { data } = await q;
  return (data ?? []).map(toSlotItem);
}

function toSlotItem(p: any): SlotItem {
  return {
    id: String(p.id),
    woo_id: Number(p.woo_id),
    name: String(p.name ?? ""),
    image: p.main_image_url ?? null,
    price: p.price != null ? Number(p.price) : null,
    sku: p.sku ?? null,
    ...({ color_family: Array.isArray(p.color_family) ? p.color_family : [] } as object),
  } as SlotItem;
}

export default function SteppedBouquetBuilder({ rule, selection, onChange }: Props) {
  const [items, setItems] = useState<Record<ItemKind, SlotItem[]>>({ topper: [], latex: [], weight: [] });
  const [loading, setLoading] = useState(true);
  const [picker, setPicker] = useState<ItemKind | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [t, l, w] = await Promise.all([
        fetchProducts({ kind: "topper", curatedIds: rule.topper_woo_ids }),
        fetchProducts({ kind: "latex", curatedIds: rule.latex_woo_ids }),
        fetchProducts({ kind: "weight", curatedIds: rule.weight_woo_ids }),
      ]);
      setItems({ topper: t, latex: l, weight: w });
      setLoading(false);
    })();
  }, [rule.topper_woo_ids, rule.latex_woo_ids, rule.weight_woo_ids]);

  const set = (patch: Partial<SteppedSelection>) => onChange({ ...selection, ...patch });

  // Distinct color families currently chosen for latex
  const usedColors = useMemo(() => {
    const set = new Set<string>();
    for (const it of selection.latex) {
      const fams = ((it as any).color_family ?? []) as string[];
      const fam = fams[0];
      if (fam) set.add(fam);
    }
    return set;
  }, [selection.latex]);

  const stepDone = {
    topper: selection.topper.length >= rule.topper_count,
    latex: selection.latex.length >= rule.latex_count,
    weight: selection.weight.length >= rule.weight_count,
    treatment: selection.treatment !== null,
  };

  const addPick = (kind: ItemKind, item: SlotItem) => {
    const max = kind === "topper" ? rule.topper_count : kind === "latex" ? rule.latex_count : rule.weight_count;
    const current = selection[kind];
    if (kind === "latex") {
      const fam = (((item as any).color_family ?? []) as string[])[0];
      if (fam && !usedColors.has(fam) && usedColors.size >= rule.max_latex_colors) {
        return; // would exceed color limit
      }
    }
    const next = [...current, item].slice(0, max);
    set({ [kind]: next } as any);
    // Auto-close once full
    if (next.length >= max) setPicker(null);
  };

  // Pool readiness — a step can't proceed if the curated pool is smaller than required.
  const poolReady = {
    topper: items.topper.length >= rule.topper_count,
    latex: items.latex.length >= rule.latex_count,
    weight: items.weight.length >= rule.weight_count,
  };
  const poolWarning = !loading && (!poolReady.topper || !poolReady.latex || !poolReady.weight);

  const removePick = (kind: ItemKind, index: number) => {
    const next = [...selection[kind]];
    next.splice(index, 1);
    set({ [kind]: next } as any);
  };

  return (
    <div className="space-y-3">
      {loading && (
        <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-cream/40 p-4 text-[12.5px] text-foreground/60">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading balloons…
        </div>
      )}

      {poolWarning && (
        <div className="rounded-2xl border border-amber-300/60 bg-amber-50 p-3 text-[12px] text-amber-900">
          This bouquet isn't fully configured yet — not enough builder products are available.
          {!poolReady.topper && ` Toppers: ${items.topper.length}/${rule.topper_count}.`}
          {!poolReady.latex && ` Latex: ${items.latex.length}/${rule.latex_count}.`}
          {!poolReady.weight && ` Weights: ${items.weight.length}/${rule.weight_count}.`}
        </div>
      )}

      {/* STEP 1 — Topper */}
      <Step
        n={1}
        title="Pick your topper"
        subtitle={`${selection.topper.length}/${rule.topper_count} · The star of your bouquet`}
        icon={<Sparkles className="h-4 w-4" />}
        done={stepDone.topper}
        active
      >
        <PickGrid
          picks={selection.topper}
          max={rule.topper_count}
          onAdd={() => setPicker("topper")}
          onRemove={(i) => removePick("topper", i)}
          placeholder="Choose topper"
        />
      </Step>

      {/* STEP 2 — Latex */}
      <Step
        n={2}
        title="Pick your latex balloons"
        subtitle={`${selection.latex.length}/${rule.latex_count} balloons · up to ${rule.max_latex_colors} colors`}
        icon={<CircleDot className="h-4 w-4" />}
        done={stepDone.latex}
        active={stepDone.topper}
      >
        {usedColors.size > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] text-foreground/60">
            <span className="font-semibold uppercase tracking-[0.14em]">Colors used</span>
            {[...usedColors].map((c) => (
              <span key={c} className="rounded-full bg-foreground/5 px-2 py-0.5 text-[10.5px] capitalize">
                {c}
              </span>
            ))}
            <span className="ml-auto text-[10.5px] text-foreground/45">
              {usedColors.size}/{rule.max_latex_colors} colors
            </span>
          </div>
        )}
        <PickGrid
          picks={selection.latex}
          max={rule.latex_count}
          onAdd={() => setPicker("latex")}
          onRemove={(i) => removePick("latex", i)}
          placeholder="Add latex balloon"
        />
      </Step>

      {/* STEP 3 — Weight */}
      <Step
        n={3}
        title="Pick your balloon weight"
        subtitle={`${selection.weight.length}/${rule.weight_count} · Anchors your bouquet`}
        icon={<Scale className="h-4 w-4" />}
        done={stepDone.weight}
        active={stepDone.latex}
      >
        <PickGrid
          picks={selection.weight}
          max={rule.weight_count}
          onAdd={() => setPicker("weight")}
          onRemove={(i) => removePick("weight", i)}
          placeholder="Choose weight"
        />
      </Step>

      {/* STEP 4 — Bag (mandatory) */}
      <Step
        n={4}
        title="Transport bag — included"
        subtitle={`${rule.bag_count} bag${rule.bag_count === 1 ? "" : "s"} · +$${(rule.bag_unit_price * rule.bag_count).toFixed(2)} · Required`}
        icon={<ShoppingBasket className="h-4 w-4" />}
        done
        active={stepDone.weight}
      >
        <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-cream/40 px-3.5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--logo-pink)/0.12)] text-[hsl(var(--logo-pink))]">
              <ShoppingBasket className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-[12.5px] font-semibold">Balloon transport bag × {rule.bag_count}</p>
              <p className="text-[11px] text-foreground/60">Keeps your bouquet photo-ready in transit.</p>
            </div>
          </div>
          <span className="rounded-full bg-foreground/5 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/65">
            Mandatory
          </span>
        </div>
      </Step>

      {/* STEP 5 — Treatment */}
      <Step
        n={5}
        title="Hi-Float treatment"
        subtitle={
          rule.treatment_enabled
            ? `Untreated: 6–8 hrs · Treated: up to 3 days${rule.treatment_per_balloon_price ? ` · +$${rule.treatment_per_balloon_price.toFixed(2)} per latex balloon` : ""} · Latex only`
            : "Not available for this bouquet"
        }
        icon={<Wand2 className="h-4 w-4" />}
        done={stepDone.treatment}
        active={stepDone.weight}
      >
        {rule.treatment_enabled ? (
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: false, label: "No treatment", sub: "6–8 hours float" },
              { key: true, label: "Add Hi-Float", sub: "Up to 3 days" },
            ].map((opt) => {
              const selected = selection.treatment === opt.key;
              return (
                <button
                  key={String(opt.key)}
                  type="button"
                  onClick={() => set({ treatment: opt.key })}
                  className={
                    "rounded-xl border p-3 text-left transition-all " +
                    (selected
                      ? "border-foreground bg-foreground text-background shadow-sm"
                      : "border-border-subtle bg-background hover:border-foreground/40")
                  }
                >
                  <p className="text-[12.5px] font-semibold">{opt.label}</p>
                  <p className={"mt-0.5 text-[10.5px] " + (selected ? "text-background/75" : "text-foreground/55")}>
                    {opt.sub}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] text-foreground/55">Skip — included as standard.</p>
        )}
      </Step>

      <SlotPickerModal
        open={!!picker}
        title={
          picker === "topper" ? "Choose a topper"
            : picker === "latex" ? "Choose a latex balloon"
              : picker === "weight" ? "Choose a balloon weight" : ""
        }
        items={picker ? items[picker] : []}
        selectedId={null}
        onClose={() => setPicker(null)}
        onPick={(item) => picker && addPick(picker, item)}
      />
    </div>
  );
}

/* --- helpers --- */

function Step({
  n, title, subtitle, icon, done, active, children,
}: {
  n: number; title: string; subtitle: string; icon: React.ReactNode;
  done?: boolean; active?: boolean; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const muted = !active && !done;
  return (
    <div
      className={
        "overflow-hidden rounded-2xl border transition-all " +
        (done
          ? "border-sage/40 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.35),transparent)]"
          : muted
            ? "border-border-subtle bg-cream/30 opacity-60"
            : "border-foreground/30 bg-background shadow-sm")
      }
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div
          className={
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " +
            (done ? "bg-sage text-sage-foreground" : "bg-foreground text-background")
          }
        >
          {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : n}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold tracking-[-0.005em]">
            <span className="text-foreground/55">{icon}</span>
            {title}
          </p>
          <p className="mt-0.5 text-[11px] text-foreground/60">{subtitle}</p>
        </div>
        <ChevronDown
          className={"h-4 w-4 text-foreground/45 transition-transform " + (open ? "rotate-180" : "")}
        />
      </button>
      {open && <div className="border-t border-border-subtle/60 bg-background/50 p-3 sm:p-4">{children}</div>}
    </div>
  );
}

function PickGrid({
  picks, max, onAdd, onRemove, placeholder,
}: {
  picks: SlotItem[]; max: number; onAdd: () => void; onRemove: (i: number) => void; placeholder: string;
}) {
  const slots = Array.from({ length: max });
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {slots.map((_, i) => {
        const item = picks[i];
        if (!item) {
          return (
            <button
              key={i}
              type="button"
              onClick={onAdd}
              className="group flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border-subtle bg-cream/30 p-2 text-center text-foreground/55 transition-all hover:border-foreground/40 hover:bg-background"
            >
              <Plus className="h-4 w-4" />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.1em]">{placeholder}</span>
            </button>
          );
        }
        return (
          <div
            key={i}
            className="group relative aspect-square overflow-hidden rounded-xl border border-foreground/30 bg-background"
          >
            {item.image ? (
              <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" />
            ) : (
              <div className="flex h-full items-center justify-center text-[10px] text-foreground/40">No image</div>
            )}
            <button
              type="button"
              aria-label="Remove"
              onClick={() => onRemove(i)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground/85 text-background opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** Validate that all required steps are complete. */
export function isSteppedSelectionComplete(rule: BouquetRule, sel: SteppedSelection) {
  return (
    sel.topper.length >= rule.topper_count &&
    sel.latex.length >= rule.latex_count &&
    sel.weight.length >= rule.weight_count &&
    (rule.treatment_enabled ? sel.treatment !== null : true)
  );
}

/** Convert selection to cart customization metadata. */
export function steppedSelectionToCartMeta(rule: BouquetRule, sel: SteppedSelection) {
  const meta: Array<{ key: string; label: string; value: string }> = [];
  if (sel.topper.length) meta.push({ key: "topper", label: "Topper", value: sel.topper.map((i) => i.name).join(", ") });
  if (sel.latex.length) meta.push({ key: "latex", label: "Latex balloons", value: sel.latex.map((i) => i.name).join(", ") });
  if (sel.weight.length) meta.push({ key: "weight", label: "Weight", value: sel.weight.map((i) => i.name).join(", ") });
  meta.push({ key: "bag", label: `Transport bag × ${rule.bag_count}`, value: `+$${(rule.bag_unit_price * rule.bag_count).toFixed(2)} (required)` });
  if (rule.treatment_enabled) {
    meta.push({ key: "treatment", label: "Treatment", value: sel.treatment ? "Hi-Float (up to 3 days)" : "None (6–8 hours)" });
  }
  return meta;
}

/** Compute extras price from selection. */
export function steppedExtras(rule: BouquetRule, sel: SteppedSelection) {
  const bagTotal = rule.bag_unit_price * rule.bag_count;
  // Only latex balloons can be Hi-Float treated.
  const treatableBalloons = sel.latex.length;
  const treatmentTotal = sel.treatment && rule.treatment_enabled
    ? rule.treatment_flat_price + rule.treatment_per_balloon_price * treatableBalloons
    : 0;
  return { bagTotal, treatmentTotal, total: bagTotal + treatmentTotal };
}