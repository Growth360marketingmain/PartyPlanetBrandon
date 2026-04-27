import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Lock, Minus, Plus, ShoppingCart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type {
  LatexColor,
  LatexSelection,
  TopperOption,
  WeightOption,
} from "./LiveBouquetPreview";

import topperHB from "@/assets/balloon-builder/topper-happy-birthday.png";
import topperNumber from "@/assets/balloon-builder/topper-number.png";
import topperHeart from "@/assets/balloon-builder/topper-heart.png";
import topperGrad from "@/assets/balloon-builder/topper-graduation.png";
import weightStandardImg from "@/assets/balloon-builder/weight-standard.png";
import weightPremiumImg from "@/assets/balloon-builder/weight-premium.png";
import weightThemedImg from "@/assets/balloon-builder/weight-themed.png";

export const TOPPER_OPTIONS: TopperOption[] = [
  { id: "happy-birthday", name: "Happy Birthday", price: 0, image: topperHB },
  { id: "number", name: "Number Balloon", price: 4, image: topperNumber },
  { id: "heart", name: "Heart Balloon", price: 3, image: topperHeart },
  { id: "graduation", name: "Graduation", price: 5, image: topperGrad },
];

export const WEIGHT_OPTIONS: WeightOption[] = [
  { id: "standard", name: "Standard Weight", price: 0, image: weightStandardImg },
  { id: "premium", name: "Premium Foil Weight", price: 2, image: weightPremiumImg },
  { id: "themed", name: "Themed Weight", price: 4, image: weightThemedImg },
];

export const LATEX_OPTIONS: LatexColor[] = [
  {
    id: "gold",
    name: "Gold",
    fill: "#e7c46a",
    highlight: "#fff6d5",
    gradient:
      "radial-gradient(circle at 30% 30%, #fff6d5 0%, #e6b84a 35%, #c9972e 70%, #8a6a1f 100%)",
  },
  {
    id: "black",
    name: "Black",
    fill: "#1a1a1a",
    highlight: "#5a5a5a",
    gradient: "radial-gradient(circle at 30% 30%, #5a5a5a 0%, #1a1a1a 50%, #000 100%)",
  },
  {
    id: "white",
    name: "White",
    fill: "#f5f5f5",
    highlight: "#ffffff",
    ring: true,
    gradient:
      "radial-gradient(circle at 30% 30%, #ffffff 0%, #f4f4f4 50%, #d6d6d6 100%)",
  },
  {
    id: "ivory",
    name: "Ivory",
    fill: "#f5e9d7",
    highlight: "#fff8ec",
    gradient:
      "radial-gradient(circle at 30% 30%, #fff8ec 0%, #f5e9d7 45%, #d8c5a0 100%)",
  },
  {
    id: "pink",
    name: "Pink",
    fill: "#ec7aa7",
    highlight: "#ffd6e7",
    gradient:
      "radial-gradient(circle at 30% 30%, #ffd6e7 0%, #ff6fa5 45%, #cc2f6b 100%)",
  },
  {
    id: "rose-gold",
    name: "Rose Gold",
    fill: "#e6a597",
    highlight: "#ffd9cc",
    gradient:
      "radial-gradient(circle at 30% 30%, #ffd9cc 0%, #e6a597 45%, #b06a59 100%)",
  },
  {
    id: "red",
    name: "Red",
    fill: "#c43d3d",
    highlight: "#ff8a8a",
    gradient:
      "radial-gradient(circle at 30% 30%, #ff9a9a 0%, #c43d3d 50%, #6f1a1a 100%)",
  },
  {
    id: "blue",
    name: "Blue",
    fill: "#3b82f6",
    highlight: "#a8c8ff",
    gradient:
      "radial-gradient(circle at 30% 30%, #cfe0ff 0%, #3b82f6 50%, #14397a 100%)",
  },
  {
    id: "pastel-blue",
    name: "Pastel Blue",
    fill: "#bfe0f5",
    highlight: "#eaf6ff",
    gradient:
      "radial-gradient(circle at 30% 30%, #eaf6ff 0%, #bfe0f5 50%, #7fb3d1 100%)",
  },
  {
    id: "purple",
    name: "Purple",
    fill: "#8b5cf6",
    highlight: "#d4c2ff",
    gradient:
      "radial-gradient(circle at 30% 30%, #e6dcff 0%, #8b5cf6 50%, #432980 100%)",
  },
  {
    id: "green",
    name: "Green",
    fill: "#22c55e",
    highlight: "#b8f2cf",
    gradient:
      "radial-gradient(circle at 30% 30%, #d4f7e3 0%, #22c55e 50%, #0e6b32 100%)",
  },
  {
    id: "yellow",
    name: "Yellow",
    fill: "#facc15",
    highlight: "#fff2a8",
    gradient:
      "radial-gradient(circle at 30% 30%, #fff5b3 0%, #facc15 50%, #a98506 100%)",
  },
];

const BASE_PRICE = 17.99;
const TARGET_LATEX = 5;
const MAX_COLORS = 3;

type Props = {
  topper: TopperOption | null;
  latexSelections: LatexSelection[];
  weight: WeightOption | null;
  onTopperChange: (t: TopperOption) => void;
  onLatexSelectionsChange: (s: LatexSelection[]) => void;
  onWeightChange: (w: WeightOption) => void;
};

type ModalKind = "topper" | "colors" | "weight" | null;

const sumQty = (s: LatexSelection[]) => s.reduce((a, b) => a + b.qty, 0);

const BouquetCustomizer = ({
  topper,
  latexSelections,
  weight,
  onTopperChange,
  onLatexSelectionsChange,
  onWeightChange,
}: Props) => {
  const [openModal, setOpenModal] = useState<ModalKind>(null);
  const [quantity, setQuantity] = useState(1);
  const totalLatex = sumQty(latexSelections);
  const isValid = !!topper && totalLatex === TARGET_LATEX && !!weight;

  const total = useMemo(() => {
    const t = topper?.price ?? 0;
    const w = weight?.price ?? 0;
    return ((BASE_PRICE + t + w) * quantity).toFixed(2);
  }, [topper, weight, quantity]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Balloon Bouquets
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl leading-tight text-foreground">
          Custom Balloon Bouquet
        </h1>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-semibold text-foreground">${total}</span>
          <span className="text-[12px] text-muted-foreground">
            from ${BASE_PRICE.toFixed(2)} · 938 in stock
          </span>
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Customize your bouquet by selecting your topper, latex colors and quantities, and balloon weight.
        </p>
      </header>

      {/* Customize triggers */}
      <div className="flex flex-col gap-3">
        <TriggerCard
          step={1}
          label="Topper"
          ctaLabel={topper ? "Change topper" : "Select topper"}
          required={!topper}
          onClick={() => setOpenModal("topper")}
          preview={
            topper ? (
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-muted">
                  <img src={topper.image} alt="" className="h-full w-full object-contain p-1" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-foreground">{topper.name}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {topper.price > 0 ? `+$${topper.price.toFixed(2)}` : "Included"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-muted-foreground">Pick the foil centerpiece</p>
            )
          }
        />

        <TriggerCard
          step={2}
          label="Latex Balloons"
          ctaLabel={latexSelections.length ? "Edit latex" : "Select latex balloons"}
          required={totalLatex !== TARGET_LATEX}
          onClick={() => setOpenModal("colors")}
          preview={
            latexSelections.length ? (
              <div className="flex flex-wrap items-center gap-2">
                {latexSelections.map((s) => (
                  <span
                    key={s.color.id}
                    className="flex items-center gap-1.5 rounded-full border bg-card pl-1 pr-2 py-0.5 text-[12px] font-medium text-foreground"
                  >
                    <span
                      className={cn("h-5 w-5 rounded-full ring-1 ring-black/10", s.color.ring && "ring-black/20")}
                      style={{ background: s.color.gradient }}
                    />
                    {s.color.name} ×{s.qty}
                  </span>
                ))}
                <span
                  className={cn(
                    "ml-1 text-[11px] font-semibold",
                    totalLatex === TARGET_LATEX ? "text-primary" : "text-destructive",
                  )}
                >
                  {totalLatex}/{TARGET_LATEX}
                </span>
              </div>
            ) : (
              <p className="text-[13px] text-muted-foreground">
                Choose up to 3 colors — assign quantities (5 total)
              </p>
            )
          }
        />

        <TriggerCard
          step={3}
          label="Balloon Weight"
          ctaLabel={weight ? "Change weight" : "Select weight"}
          required={!weight}
          onClick={() => setOpenModal("weight")}
          preview={
            weight ? (
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-muted">
                  <img src={weight.image} alt="" className="h-full w-full object-contain p-1" />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-foreground">{weight.name}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {weight.price > 0 ? `+$${weight.price.toFixed(2)}` : "Included"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-muted-foreground">Anchors your bouquet</p>
            )
          }
        />

        {/* Locked transport bag */}
        <div className="flex items-center gap-3 rounded-[14px] border border-dashed border-border bg-muted/40 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card ring-1 ring-black/10">
            <Lock className="h-4 w-4 text-foreground/70" />
          </span>
          <div className="flex-1">
            <p className="text-[13px] font-semibold text-foreground">
              ✔ Transportation Bag Included
            </p>
            <p className="text-[12px] text-muted-foreground">
              Automatically included with every bouquet — cannot be removed.
            </p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <section className="rounded-[14px] border bg-card p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h2 className="text-[14px] font-semibold tracking-tight text-foreground">
            Your bouquet includes
          </h2>
        </div>
        <ul className="space-y-1.5 text-[13px]">
          <SummaryRow label="Topper" value={topper?.name ?? "Not selected"} done={!!topper} />
          <SummaryRow
            label="Latex"
            value={
              latexSelections.length
                ? latexSelections.map((s) => `${s.color.name} ×${s.qty}`).join(", ")
                : "Not selected"
            }
            done={totalLatex === TARGET_LATEX}
          />
          <SummaryRow label="Balloon Weight" value={weight?.name ?? "Not selected"} done={!!weight} />
          <SummaryRow label="Transport Bag" value="Included" done locked />
        </ul>
      </section>

      {/* Sticky add to cart */}
      <div className="sticky bottom-0 -mx-3 mt-1 border-t bg-background/95 px-3 py-3 backdrop-blur sm:static sm:mx-0 sm:rounded-[14px] sm:border sm:bg-card sm:p-4 sm:shadow-sm pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        {!isValid && (
          <p className="mb-2 text-center text-[12px] text-muted-foreground">
            {!topper
              ? "Pick a topper to continue."
              : totalLatex !== TARGET_LATEX
                ? `Latex balloons must total exactly 5 (currently ${totalLatex}).`
                : "Pick a balloon weight to continue."}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Total</p>
              <p className="text-xl font-semibold text-foreground">${total}</p>
            </div>
            <div className="flex items-center gap-1 rounded-full border bg-card px-1 py-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-foreground hover:bg-muted"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-foreground hover:bg-muted"
              >
                +
              </button>
            </div>
          </div>
          <Button
            size="lg"
            disabled={!isValid}
            onClick={() =>
              toast({
                title: "Added to cart",
                description: `Custom Balloon Bouquet × ${quantity} — $${total}`,
              })
            }
            className="min-h-12 sm:min-w-[240px]"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to cart
          </Button>
        </div>
      </div>

      {/* Topper modal */}
      <Dialog open={openModal === "topper"} onOpenChange={(o) => !o && setOpenModal(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Choose your topper</DialogTitle>
            <DialogDescription>The foil centerpiece for your bouquet.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TOPPER_OPTIONS.map((t) => {
              const active = topper?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onTopperChange(t);
                    setOpenModal(null);
                  }}
                  className={cn(
                    "group rounded-[14px] border bg-card p-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                    active ? "border-primary ring-2 ring-primary/40" : "border-border",
                  )}
                >
                  <div className="aspect-square w-full overflow-hidden rounded-[10px] bg-muted">
                    <img src={t.image} alt={t.name} className="h-full w-full object-contain p-2" />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <span className="text-[12px] font-semibold leading-tight text-foreground">
                      {t.name}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {t.price ? `+$${t.price.toFixed(2)}` : "Included"}
                  </p>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Latex modal — two-step */}
      <LatexModal
        open={openModal === "colors"}
        initial={latexSelections}
        onClose={() => setOpenModal(null)}
        onLiveChange={onLatexSelectionsChange}
        onConfirm={(s) => {
          onLatexSelectionsChange(s);
          setOpenModal(null);
        }}
      />

      {/* Weight modal */}
      <Dialog open={openModal === "weight"} onOpenChange={(o) => !o && setOpenModal(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Choose your balloon weight</DialogTitle>
            <DialogDescription>Anchors your bouquet so it stays put.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {WEIGHT_OPTIONS.map((w) => {
              const active = weight?.id === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    onWeightChange(w);
                    setOpenModal(null);
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-[14px] border bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md sm:flex-col sm:items-stretch sm:text-center",
                    active ? "border-primary ring-2 ring-primary/40" : "border-border",
                  )}
                >
                  <div className="aspect-square w-16 shrink-0 overflow-hidden rounded-[10px] bg-muted sm:w-full">
                    <img src={w.image} alt={w.name} className="h-full w-full object-contain p-2" />
                  </div>
                  <div className="flex-1 sm:mt-2">
                    <p className="text-[13px] font-semibold text-foreground">{w.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {w.price ? `+$${w.price.toFixed(2)}` : "Included"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ---------- Latex modal (two-step, qty-based) ---------- */

type LatexModalProps = {
  open: boolean;
  initial: LatexSelection[];
  onClose: () => void;
  onLiveChange: (s: LatexSelection[]) => void;
  onConfirm: (s: LatexSelection[]) => void;
};

const LatexModal = ({ open, initial, onClose, onLiveChange, onConfirm }: LatexModalProps) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [working, setWorking] = useState<LatexSelection[]>(initial);

  // Reset working copy whenever modal opens
  useEffect(() => {
    if (open) {
      setWorking(initial);
      setStep(initial.length ? 2 : 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Push working copy to parent for live preview
  useEffect(() => {
    if (open) onLiveChange(working);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [working, open]);

  const total = sumQty(working);
  const remaining = TARGET_LATEX - total;

  const toggleColor = (c: LatexColor) => {
    const exists = working.find((s) => s.color.id === c.id);
    if (exists) {
      setWorking(working.filter((s) => s.color.id !== c.id));
      return;
    }
    if (working.length >= MAX_COLORS) return;
    setWorking([...working, { color: c, qty: 1 }]);
  };

  const setQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setWorking(working.filter((s) => s.color.id !== id));
      return;
    }
    if (qty > TARGET_LATEX) return;
    setWorking(working.map((s) => (s.color.id === id ? { ...s, qty } : s)));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Pick your latex colors" : "Assign balloon quantities"}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Choose up to 3 colors. You'll set quantities next."
              : "Set how many balloons of each color. Total must equal 5."}
          </DialogDescription>
        </DialogHeader>

        {/* Stepper indicator */}
        <div className="mb-2 flex items-center gap-2 text-[12px]">
          <span className={cn("rounded-full px-2 py-0.5 font-semibold", step === 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
            1. Colors
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className={cn("rounded-full px-2 py-0.5 font-semibold", step === 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
            2. Quantities
          </span>
        </div>

        {step === 1 && (
          <>
            <p className="mb-2 text-[12px] font-medium text-muted-foreground">
              {working.length}/{MAX_COLORS} colors selected
            </p>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {LATEX_OPTIONS.map((c) => {
                const active = !!working.find((s) => s.color.id === c.id);
                const disabled = !active && working.length >= MAX_COLORS;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleColor(c)}
                    aria-pressed={active}
                    className={cn(
                      "group flex flex-col items-center gap-1.5 rounded-[12px] border bg-card p-2.5 transition-all",
                      active ? "border-primary ring-2 ring-primary/40 shadow-sm" : "border-border",
                      disabled ? "cursor-not-allowed opacity-40" : "hover:-translate-y-0.5 hover:shadow-sm",
                    )}
                  >
                    <span
                      className={cn(
                        "relative h-12 w-12 rounded-full ring-1 ring-black/10",
                        c.ring && "ring-black/20",
                      )}
                      style={{ background: c.gradient }}
                    >
                      {active && (
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </span>
                    <span className="text-[12px] font-medium text-foreground">{c.name}</span>
                  </button>
                );
              })}
            </div>
            <DialogFooter className="mt-4">
              <Button variant="ghost" onClick={() => setWorking([])} disabled={working.length === 0}>
                Clear
              </Button>
              <Button onClick={() => setStep(2)} disabled={working.length === 0}>
                Next: Set quantities
              </Button>
            </DialogFooter>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-2.5">
              {working.map((s) => (
                <div
                  key={s.color.id}
                  className="flex items-center gap-3 rounded-[12px] border bg-card p-3"
                >
                  <span
                    className={cn(
                      "h-10 w-10 shrink-0 rounded-full ring-1 ring-black/10",
                      s.color.ring && "ring-black/20",
                    )}
                    style={{ background: s.color.gradient }}
                  />
                  <p className="flex-1 text-[14px] font-semibold text-foreground">{s.color.name}</p>
                  <div className="flex items-center gap-1 rounded-full border bg-background px-1 py-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${s.color.name}`}
                      onClick={() => setQty(s.color.id, s.qty - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-foreground hover:bg-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">
                      {s.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${s.color.name}`}
                      onClick={() => setQty(s.color.id, s.qty + 1)}
                      disabled={total >= TARGET_LATEX}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-foreground hover:bg-muted disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div
              className={cn(
                "mt-4 flex items-center justify-between rounded-[12px] border px-4 py-3 text-[13px] font-semibold",
                total === TARGET_LATEX
                  ? "border-primary/30 bg-primary/5 text-primary"
                  : total > TARGET_LATEX
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : "border-border bg-muted/40 text-muted-foreground",
              )}
            >
              <span>
                {total} / {TARGET_LATEX} balloons selected
              </span>
              <span>
                {total === TARGET_LATEX
                  ? "Ready"
                  : total > TARGET_LATEX
                    ? `Remove ${total - TARGET_LATEX}`
                    : `Add ${remaining} more`}
              </span>
            </div>

            <DialogFooter className="mt-4">
              <Button variant="ghost" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => onConfirm(working)} disabled={total !== TARGET_LATEX}>
                Confirm selection
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

/* ---------- shared subcomponents ---------- */

type TriggerCardProps = {
  step: number;
  label: string;
  ctaLabel: string;
  required: boolean;
  preview: React.ReactNode;
  onClick: () => void;
};
const TriggerCard = ({ step, label, ctaLabel, required, preview, onClick }: TriggerCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex w-full items-center gap-4 rounded-[14px] border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
  >
    <div className="flex flex-1 items-center gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-semibold text-primary-foreground">
        {step}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          {required && (
            <span className="rounded-full bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-destructive">
              Required
            </span>
          )}
        </div>
        <div className="mt-1.5">{preview}</div>
      </div>
    </div>
    <span className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-primary">
      <span className="hidden sm:inline">{ctaLabel}</span>
      <ChevronRight className="h-4 w-4" />
    </span>
  </button>
);

type SummaryRowProps = { label: string; value: string; done: boolean; locked?: boolean };
const SummaryRow = ({ label, value, done, locked }: SummaryRowProps) => (
  <li className="flex items-start gap-2">
    <span
      className={cn(
        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
        done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      {locked ? <Lock className="h-2.5 w-2.5" /> : done ? <Check className="h-2.5 w-2.5" /> : null}
    </span>
    <span className="flex-1 text-foreground">
      <span className="font-semibold">{label}:</span>{" "}
      <span className={cn(done ? "text-foreground" : "text-muted-foreground")}>{value}</span>
    </span>
  </li>
);

export default BouquetCustomizer;
