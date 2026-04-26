import { useMemo, useState } from "react";
import { ShieldCheck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import SlotTile from "./SlotTile";
import { cn } from "@/lib/utils";

const BASE_PRICE = 17.99;
const MAX_LATEX = 5;

type Topper = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageBg: string; // simulated foil color
};

const TOPPERS: Topper[] = [
  { id: "happy-bday-gold", name: "Happy Birthday — Gold", description: "Round foil topper", price: 0, imageBg: "#e7c46a" },
  { id: "happy-bday-rose", name: "Happy Birthday — Rose", description: "Round foil topper", price: 0, imageBg: "#e8a3a3" },
  { id: "star-silver", name: "Foil Star — Silver", description: "Classic shape", price: 1, imageBg: "#cdd3da" },
  { id: "heart-red", name: "Foil Heart — Red", description: "Romantic shape", price: 1, imageBg: "#c43d3d" },
  { id: "number-foil", name: "Number Foil (Custom)", description: "Pick any digit", price: 4, imageBg: "#f0d27a" },
  { id: "character", name: "Mylar Character", description: "Themed character foil", price: 6, imageBg: "#a8c8e8" },
];

type LatexColor = { id: string; name: string; hex: string };

const LATEX_COLORS: LatexColor[] = [
  { id: "black", name: "Black", hex: "#1a1a1a" },
  { id: "gold", name: "Gold", hex: "#e7c46a" },
  { id: "ivory", name: "Ivory", hex: "#f5e9d7" },
];

type Weight = { id: string; name: string; description: string; price: number };

const WEIGHTS: Weight[] = [
  { id: "standard", name: "Standard Foil Weight", description: "Holds bouquet steady", price: 0 },
  { id: "heart", name: "Heart Weight", description: "Romantic shape", price: 2 },
  { id: "star", name: "Star Weight", description: "Premium shape", price: 2 },
];

type PickerKind = "topper" | "latex" | "weight";
type PickerState = { kind: PickerKind; slotIndex?: number } | null;

const BouquetCustomizer = () => {
  const [topper, setTopper] = useState<Topper | null>(null);
  const [latexSlots, setLatexSlots] = useState<(LatexColor | null)[]>(
    Array(MAX_LATEX).fill(null),
  );
  const [weight, setWeight] = useState<Weight | null>(null);
  const [picker, setPicker] = useState<PickerState>(null);

  const filledLatex = latexSlots.filter(Boolean).length;

  const total = useMemo(
    () => BASE_PRICE + (topper?.price ?? 0) + (weight?.price ?? 0),
    [topper, weight],
  );

  const isValid =
    topper !== null && weight !== null && filledLatex === MAX_LATEX;

  const setLatex = (idx: number, color: LatexColor) => {
    setLatexSlots((prev) => {
      const next = [...prev];
      next[idx] = color;
      return next;
    });
  };

  const handleAddToCart = () => {
    toast({
      title: "Added to cart",
      description: `Custom Balloon Bouquet — $${total.toFixed(2)}`,
    });
  };

  const closePicker = () => setPicker(null);

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Price */}
      <div>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Balloon Bouquets
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl leading-tight text-foreground">
          #1 Standard Bouquet
        </h1>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-foreground">
            ${total.toFixed(2)}
          </span>
          {(topper?.price || weight?.price) ? (
            <span className="text-sm text-muted-foreground">
              (base ${BASE_PRICE.toFixed(2)})
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-[12px] text-muted-foreground">938 in stock</p>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Build your custom bouquet — pick your topper, fill 5 latex balloons in
          your colors, and choose a weight. A clear transport bag is included.
        </p>
      </div>

      <Separator />

      {/* Slot Grid — Party Planet style */}
      <section aria-label="Bouquet builder">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {/* 1. Topper slot */}
          <SlotTile
            ariaLabel="Choose balloon topper"
            label="Topper"
            imageBg={topper?.imageBg ?? null}
            selectedName={topper?.name ?? null}
            onClick={() => setPicker({ kind: "topper" })}
          />

          {/* 2-6. Latex slots (5) */}
          {latexSlots.map((c, i) => (
            <SlotTile
              key={i}
              ariaLabel={`Latex balloon ${i + 1}`}
              label={`Latex #${i + 1}`}
              optional={false}
              imageBg={c?.hex ?? null}
              selectedName={c ? `Latex — ${c.name}` : null}
              onClick={() => setPicker({ kind: "latex", slotIndex: i })}
            />
          ))}

          {/* 7. Bag — locked, included */}
          <SlotTile
            ariaLabel="Clear transport bag included"
            label="Transport Bag"
            locked
            selectedName="Clear Transport Bag"
            imageBg="#e6f0f5"
          />
        </div>

        <p className="mt-3 text-center text-[12px] text-muted-foreground">
          {filledLatex} / {MAX_LATEX} latex balloons selected
        </p>
      </section>

      <Separator />

      {/* Weight picker (separate, since it's not a balloon slot) */}
      <section aria-labelledby="weight-heading">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="weight-heading" className="text-[14px] font-semibold tracking-tight">
            Balloon Weight <span className="text-destructive">*</span>
          </h2>
          <span className="text-[12px] text-muted-foreground">
            {weight ? weight.name : "Choose one"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {WEIGHTS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWeight(w)}
              aria-pressed={weight?.id === w.id}
              className={cn(
                "flex min-h-[60px] flex-col items-start gap-0.5 rounded-[12px] border bg-white px-3 py-2 text-left ring-1 ring-black/[0.06] transition-all",
                weight?.id === w.id
                  ? "border-primary ring-2 ring-primary/40"
                  : "border-transparent hover:-translate-y-0.5 hover:ring-black/15",
              )}
            >
              <span className="text-[13px] font-semibold leading-tight">{w.name}</span>
              <span className="text-[11px] text-muted-foreground leading-tight">
                {w.price > 0 ? `+$${w.price.toFixed(2)}` : "Included"}
              </span>
            </button>
          ))}
        </div>
      </section>

      <Separator />

      {/* Bag info */}
      <div className="flex items-start gap-3 rounded-[12px] bg-muted/40 px-3 py-3 ring-1 ring-black/[0.06]">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-black/10">
          <ShieldCheck className="h-4 w-4 text-foreground/70" />
        </span>
        <p className="text-[12px] leading-snug text-muted-foreground">
          <span className="font-semibold text-foreground">Clear Transport Bag</span> is
          automatically included with every bouquet for safe local pick-up &
          delivery. It cannot be removed.
        </p>
      </div>

      {/* Summary + CTA */}
      <div className="sticky bottom-0 -mx-3 sm:mx-0 mt-2 border-t bg-background/95 px-3 py-3 backdrop-blur sm:static sm:rounded-[12px] sm:border sm:bg-card sm:p-4 sm:shadow-sm pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        {!isValid && (
          <p className="mb-2 text-center text-[12px] text-muted-foreground">
            Please select a product for all items.
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Total</p>
            <p className="text-xl font-semibold text-foreground">${total.toFixed(2)}</p>
          </div>
          <Button
            size="lg"
            disabled={!isValid}
            onClick={handleAddToCart}
            className="min-h-12 flex-1 sm:flex-none sm:min-w-[200px]"
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            {isValid ? "Add to Cart" : "Complete bouquet"}
          </Button>
        </div>
      </div>

      {/* Picker dialog */}
      <Dialog open={picker !== null} onOpenChange={(o) => !o && closePicker()}>
        <DialogContent className="max-w-md">
          {picker?.kind === "topper" && (
            <>
              <DialogHeader>
                <DialogTitle>Choose your topper</DialogTitle>
                <DialogDescription>
                  This is the centerpiece foil balloon for your bouquet.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-2.5">
                {TOPPERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTopper(t);
                      closePicker();
                    }}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-[12px] border bg-white p-3 ring-1 ring-black/[0.06] transition-all hover:-translate-y-0.5 hover:ring-primary/40",
                      topper?.id === t.id && "ring-2 ring-primary",
                    )}
                  >
                    <span
                      aria-hidden
                      className="block h-14 w-14 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: t.imageBg }}
                    />
                    <span className="text-center text-[12px] font-semibold leading-tight">{t.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {t.price > 0 ? `+$${t.price.toFixed(2)}` : "Included"}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {picker?.kind === "latex" && (
            <>
              <DialogHeader>
                <DialogTitle>Choose latex color</DialogTitle>
                <DialogDescription>
                  Pick a color for balloon slot #{(picker.slotIndex ?? 0) + 1}.
                  3 colors available.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-2.5">
                {LATEX_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (picker.slotIndex !== undefined) setLatex(picker.slotIndex, c);
                      closePicker();
                    }}
                    className="flex flex-col items-center gap-2 rounded-[12px] border bg-white p-3 ring-1 ring-black/[0.06] transition-all hover:-translate-y-0.5 hover:ring-primary/40"
                  >
                    <span
                      aria-hidden
                      className="block h-14 w-14 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-[12px] font-semibold">{c.name}</span>
                  </button>
                ))}
              </div>
              {picker.slotIndex !== undefined && latexSlots[picker.slotIndex] && (
                <button
                  type="button"
                  onClick={() => {
                    if (picker.slotIndex !== undefined) {
                      setLatexSlots((prev) => {
                        const next = [...prev];
                        next[picker.slotIndex!] = null;
                        return next;
                      });
                    }
                    closePicker();
                  }}
                  className="mt-2 text-center text-[12px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                >
                  Clear this slot
                </button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BouquetCustomizer;
