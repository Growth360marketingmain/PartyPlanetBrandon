import { useMemo, useState } from "react";
import { ShieldCheck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import SlotTile from "./SlotTile";
import { cn } from "@/lib/utils";

import topperGold from "@/assets/products/topper-happy-bday-gold.png";
import topperRose from "@/assets/products/topper-happy-bday-rose.png";
import topperStar from "@/assets/products/topper-star-silver.png";
import topperHeart from "@/assets/products/topper-heart-red.png";
import topperNumber from "@/assets/products/topper-number-foil.png";
import topperChar from "@/assets/products/topper-character.png";
import latexBlack from "@/assets/products/latex-black.png";
import latexGold from "@/assets/products/latex-gold.png";
import latexIvory from "@/assets/products/latex-ivory.png";
import weightStandard from "@/assets/products/weight-standard.png";
import weightHeart from "@/assets/products/weight-heart.png";
import weightStar from "@/assets/products/weight-star.png";

const BASE_PRICE = 17.99;
const MAX_LATEX = 5;

type Topper = { id: string; name: string; price: number; image: string; swatch: string };
const TOPPERS: Topper[] = [
  { id: "hb-gold", name: "Happy Birthday — Gold", price: 0, image: topperGold, swatch: "#e7c46a" },
  { id: "hb-rose", name: "Happy Birthday — Rose", price: 0, image: topperRose, swatch: "#e8a3a3" },
  { id: "star-silver", name: "Foil Star — Silver", price: 1, image: topperStar, swatch: "#cdd3da" },
  { id: "heart-red", name: "Foil Heart — Red", price: 1, image: topperHeart, swatch: "#c43d3d" },
  { id: "number", name: "Number Foil (Custom)", price: 4, image: topperNumber, swatch: "#f0d27a" },
  { id: "character", name: "Mylar Character", price: 6, image: topperChar, swatch: "#a8c8e8" },
];

type LatexColor = { id: string; name: string; hex: string; image: string };
const LATEX_COLORS: LatexColor[] = [
  { id: "black", name: "Black", hex: "#1a1a1a", image: latexBlack },
  { id: "gold", name: "Gold", hex: "#e7c46a", image: latexGold },
  { id: "ivory", name: "Ivory", hex: "#f5e9d7", image: latexIvory },
];

type Weight = { id: string; name: string; price: number; image: string };
const WEIGHTS: Weight[] = [
  { id: "standard", name: "Standard Foil Weight", price: 0, image: weightStandard },
  { id: "heart", name: "Heart Weight", price: 2, image: weightHeart },
  { id: "star", name: "Star Weight", price: 2, image: weightStar },
];

type PickerState = { kind: "topper" | "latex" | "weight"; slotIndex?: number } | null;

const BouquetCustomizer = () => {
  const [topper, setTopper] = useState<Topper | null>(null);
  const [latexSlots, setLatexSlots] = useState<(LatexColor | null)[]>(Array(MAX_LATEX).fill(null));
  const [weight, setWeight] = useState<Weight | null>(null);
  const [picker, setPicker] = useState<PickerState>(null);

  const filledLatex = latexSlots.filter(Boolean).length;
  const total = useMemo(() => BASE_PRICE + (topper?.price ?? 0) + (weight?.price ?? 0), [topper, weight]);
  const isValid = topper !== null && weight !== null && filledLatex === MAX_LATEX;

  const setLatex = (idx: number, color: LatexColor) => {
    setLatexSlots((prev) => { const n = [...prev]; n[idx] = color; return n; });
  };

  const closePicker = () => setPicker(null);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Balloon Bouquets</p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl leading-tight text-foreground">#1 Standard Bouquet</h1>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-foreground">${total.toFixed(2)}</span>
          {(topper?.price || weight?.price) ? (
            <span className="text-sm text-muted-foreground">(base ${BASE_PRICE.toFixed(2)})</span>
          ) : null}
        </div>
        <p className="mt-2 text-[12px] text-muted-foreground">938 in stock</p>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Build your custom bouquet — pick your topper, fill 5 latex balloons in your colors, and choose a weight. A clear transport bag is included.
        </p>
      </div>

      <Separator />

      <section aria-label="Bouquet builder">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <SlotTile
            ariaLabel="Choose balloon topper"
            label="Topper"
            imageSrc={topper?.image ?? null}
            selectedName={topper?.name ?? null}
            onClick={() => setPicker({ kind: "topper" })}
          />
          {latexSlots.map((c, i) => (
            <SlotTile
              key={i}
              ariaLabel={`Latex balloon ${i + 1}`}
              label={`Latex #${i + 1}`}
              imageSrc={c?.image ?? null}
              selectedName={c ? `Latex — ${c.name}` : null}
              onClick={() => setPicker({ kind: "latex", slotIndex: i })}
            />
          ))}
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

      <section aria-labelledby="weight-heading">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="weight-heading" className="text-[14px] font-semibold tracking-tight">
            Balloon Weight <span className="text-destructive">*</span>
          </h2>
          <span className="text-[12px] text-muted-foreground">{weight ? weight.name : "Choose one"}</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {WEIGHTS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setPicker({ kind: "weight" })}
              aria-pressed={weight?.id === w.id}
              className={cn(
                "flex min-h-[110px] flex-col items-center gap-1 rounded-[12px] border bg-white p-2 text-center ring-1 ring-black/[0.06] transition-all",
                weight?.id === w.id ? "border-primary ring-2 ring-primary/40" : "border-transparent hover:-translate-y-0.5 hover:ring-black/15",
              )}
            >
              <img src={w.image} alt="" className="h-12 w-12 object-contain" />
              <span className="text-[12px] font-semibold leading-tight">{w.name}</span>
              <span className="text-[11px] text-muted-foreground">{w.price > 0 ? `+$${w.price.toFixed(2)}` : "Included"}</span>
            </button>
          ))}
        </div>
      </section>

      <Separator />

      <div className="flex items-start gap-3 rounded-[12px] bg-muted/40 px-3 py-3 ring-1 ring-black/[0.06]">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-black/10">
          <ShieldCheck className="h-4 w-4 text-foreground/70" />
        </span>
        <p className="text-[12px] leading-snug text-muted-foreground">
          <span className="font-semibold text-foreground">Clear Transport Bag</span> is automatically included with every bouquet for safe pick-up & delivery. It cannot be removed.
        </p>
      </div>

      <div className="sticky bottom-0 -mx-3 sm:mx-0 mt-2 border-t bg-background/95 px-3 py-3 backdrop-blur sm:static sm:rounded-[12px] sm:border sm:bg-card sm:p-4 sm:shadow-sm pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        {!isValid && <p className="mb-2 text-center text-[12px] text-muted-foreground">Please select a product for all items.</p>}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Total</p>
            <p className="text-xl font-semibold text-foreground">${total.toFixed(2)}</p>
          </div>
          <Button
            size="lg"
            disabled={!isValid}
            onClick={() => toast({ title: "Added to cart", description: `Custom Balloon Bouquet — $${total.toFixed(2)}` })}
            className="min-h-12 flex-1 sm:flex-none sm:min-w-[200px]"
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            {isValid ? "Add to Cart" : "Complete bouquet"}
          </Button>
        </div>
      </div>

      <Dialog open={picker !== null} onOpenChange={(o) => !o && closePicker()}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {picker?.kind === "topper" && (
            <>
              <DialogHeader>
                <DialogTitle>Choose your topper</DialogTitle>
                <DialogDescription>The centerpiece foil balloon for your bouquet.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {TOPPERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setTopper(t); closePicker(); }}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-[12px] border bg-white p-3 ring-1 ring-black/[0.06] transition-all hover:-translate-y-0.5 hover:ring-primary/40",
                      topper?.id === t.id && "ring-2 ring-primary",
                    )}
                  >
                    <img src={t.image} alt={t.name} className="h-24 w-24 object-contain" />
                    <span className="text-center text-[12px] font-semibold leading-tight">{t.name}</span>
                    <span className="text-[11px] text-muted-foreground">{t.price > 0 ? `+$${t.price.toFixed(2)}` : "Included"}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {picker?.kind === "latex" && (
            <>
              <DialogHeader>
                <DialogTitle>Choose latex color</DialogTitle>
                <DialogDescription>Pick a color for slot #{(picker.slotIndex ?? 0) + 1}.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-3">
                {LATEX_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { if (picker.slotIndex !== undefined) setLatex(picker.slotIndex, c); closePicker(); }}
                    className="flex flex-col items-center gap-2 rounded-[12px] border bg-white p-3 ring-1 ring-black/[0.06] transition-all hover:-translate-y-0.5 hover:ring-primary/40"
                  >
                    <img src={c.image} alt={c.name} className="h-24 w-24 object-contain" />
                    <span className="text-[12px] font-semibold">{c.name}</span>
                  </button>
                ))}
              </div>
              {picker.slotIndex !== undefined && latexSlots[picker.slotIndex] && (
                <button
                  type="button"
                  onClick={() => {
                    setLatexSlots((prev) => { const n = [...prev]; n[picker.slotIndex!] = null; return n; });
                    closePicker();
                  }}
                  className="mt-2 text-center text-[12px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                >
                  Clear this slot
                </button>
              )}
            </>
          )}

          {picker?.kind === "weight" && (
            <>
              <DialogHeader>
                <DialogTitle>Choose your weight</DialogTitle>
                <DialogDescription>Keeps the bouquet anchored and looking great.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-3">
                {WEIGHTS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => { setWeight(w); closePicker(); }}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-[12px] border bg-white p-3 ring-1 ring-black/[0.06] transition-all hover:-translate-y-0.5 hover:ring-primary/40",
                      weight?.id === w.id && "ring-2 ring-primary",
                    )}
                  >
                    <img src={w.image} alt={w.name} className="h-24 w-24 object-contain" />
                    <span className="text-center text-[12px] font-semibold leading-tight">{w.name}</span>
                    <span className="text-[11px] text-muted-foreground">{w.price > 0 ? `+$${w.price.toFixed(2)}` : "Included"}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BouquetCustomizer;
