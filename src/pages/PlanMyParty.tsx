import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, RefreshCw, Trash2, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { ProductImage } from "@/components/shop/ProductImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart, isMylarBalloon, type Product } from "@/lib/woo";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";
import { isCallToOrder } from "@/config/callToOrderProducts";
import { SLOTS, OCCASIONS, COLORS, buildPartyPlan, type PlanSlot } from "@/lib/party-planner";

type Answers = { occasion: string; date: string; guests: number; color: string; budget: string };

/** Only simple, in-stock items can go straight into the cart from a plan. */
const addable = (p: Product) =>
  p.inStock &&
  !p.isVirtualGroup &&
  !(p.variants?.length) &&
  (p.sizes?.length ?? 0) <= 1 &&
  !isMylarBalloon(p as any) &&
  !isCustomizableBouquet(p as any) &&
  !isCallToOrder(p.slug) &&
  (p.salePrice ?? p.price) > 0;

function SlotFetcher({ slot, term, occasion, color, onResult }: {
  slot: PlanSlot; term: string; occasion: string; color: string;
  onResult: (slot: PlanSlot, list: Product[], loading: boolean) => void;
}) {
  const colored = color !== "Any";
  const withColor = useDbProducts(colored
    ? { search: `${occasion} ${term}`, facets: { color_family: [color] }, inStockOnly: true, perPage: 16, sort: "popular" }
    : { perPage: 0 });
  const plain = useDbProducts({ search: `${occasion} ${term}`, inStockOnly: true, perPage: 16, sort: "popular" });
  const generic = useDbProducts({ search: term, inStockOnly: true, perPage: 16, sort: "popular" });

  useEffect(() => {
    const pick = (rows: typeof plain.rows) => rows.map((r) => dbRowToProduct(r)).filter(addable);
    const lists = [colored ? pick(withColor.rows) : [], pick(plain.rows), pick(generic.rows)];
    const list = lists.find((l) => l.length) ?? [];
    onResult(slot, list.slice(0, 8), withColor.loading || plain.loading || generic.loading);
  }, [slot, colored, withColor.rows, withColor.loading, plain.rows, plain.loading, generic.rows, generic.loading, onResult]);
  return null;
}

const money = (n: number) => `$${n.toFixed(2)}`;

export default function PlanMyParty() {
  const { addItem, open } = useCart();
  const [a, setA] = useState<Answers>({ occasion: "Birthday", date: "", guests: 16, color: "Any", budget: "" });
  const [submitted, setSubmitted] = useState<Answers | null>(null);
  const [candidates, setCandidates] = useState<Partial<Record<PlanSlot, Product[]>>>({});
  const [loading, setLoading] = useState<Partial<Record<PlanSlot, boolean>>>({});
  const [picks, setPicks] = useState<Partial<Record<PlanSlot, number>>>({});
  const [qty, setQty] = useState<Partial<Record<PlanSlot, number>>>({});
  const [removed, setRemoved] = useState<Set<PlanSlot>>(new Set());

  const onResult = useCallback((slot: PlanSlot, list: Product[], isLoading: boolean) => {
    setCandidates((c) => ({ ...c, [slot]: list }));
    setLoading((l) => ({ ...l, [slot]: isLoading }));
  }, []);

  const budget = submitted?.budget ? Number(submitted.budget) : null;
  const filtered = useMemo(() => {
    const out: Partial<Record<PlanSlot, Product[]>> = {};
    for (const s of SLOTS) if (!removed.has(s.slot)) out[s.slot] = candidates[s.slot];
    return out;
  }, [candidates, removed]);
  const base = useMemo(
    () => buildPartyPlan({ guests: submitted?.guests ?? 1, budget }, filtered, picks),
    [submitted, budget, filtered, picks],
  );
  const lines = base.lines.map((l) => ({ ...l, quantity: qty[l.slot] ?? l.quantity }));
  const total = Math.round(lines.reduce((t, l) => t + (l.product.salePrice ?? l.product.price) * l.quantity, 0) * 100) / 100;
  const stillLoading = submitted && SLOTS.some((s) => loading[s.slot] !== false);

  const start = (e: React.FormEvent) => {
    e.preventDefault();
    setCandidates({}); setLoading({}); setPicks({}); setQty({}); setRemoved(new Set());
    setSubmitted({ ...a, guests: Math.max(1, Math.min(500, Number(a.guests) || 1)) });
  };

  const addAll = () => {
    for (const l of lines) {
      addItem({
        productId: l.product.id, slug: l.product.slug, name: l.product.name,
        image: l.product.images[0] ?? "", price: l.product.salePrice ?? l.product.price,
        quantity: l.quantity, category: l.product.category, categorySlugs: l.product.categorySlugs,
      });
    }
    open();
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Plan My Party — Party Planet Brandon"
        description="Tell us the occasion, guest count, colors and budget and get a ready-to-edit basket of plates, cups, napkins, decorations and balloons from Party Planet Brandon."
      />
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Plan my party" }]} />
        <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">Plan my party</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Answer a few quick questions and we'll put together a basket you can edit. Prefer to look around?{" "}
          <Link to="/shop" className="font-medium text-primary underline underline-offset-4">Browse the shop</Link>.
        </p>

        <form onSubmit={start} className="mt-6 grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1.5">
            <Label htmlFor="pp-occasion">Occasion</Label>
            <select id="pp-occasion" value={a.occasion} onChange={(e) => setA({ ...a, occasion: e.target.value })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pp-date">Party date</Label>
            <Input id="pp-date" type="date" min={today} value={a.date} onChange={(e) => setA({ ...a, date: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pp-guests">Guests</Label>
            <Input id="pp-guests" type="number" min={1} max={500} value={a.guests}
              onChange={(e) => setA({ ...a, guests: Number(e.target.value) })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pp-color">Main color</Label>
            <select id="pp-color" value={a.color} onChange={(e) => setA({ ...a, color: e.target.value })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              {COLORS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pp-budget">Budget (optional)</Label>
            <Input id="pp-budget" type="number" min={0} inputMode="decimal" placeholder="$" value={a.budget}
              onChange={(e) => setA({ ...a, budget: e.target.value })} />
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              <Sparkles className="mr-2 h-4 w-4" /> {submitted ? "Update my plan" : "Build my plan"}
            </Button>
          </div>
        </form>

        {submitted && SLOTS.map((s) => (
          <SlotFetcher key={`${s.slot}-${submitted.occasion}-${submitted.color}`} slot={s.slot} term={s.term}
            occasion={submitted.occasion} color={submitted.color} onResult={onResult} />
        ))}

        {submitted && (
          <section className="mt-8" aria-live="polite">
            <h2 className="text-xl font-semibold text-foreground">
              Your {submitted.occasion.toLowerCase()} plan for {submitted.guests} guests
              {submitted.date ? ` · ${new Date(submitted.date + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : ""}
            </h2>
            {stillLoading && !lines.length ? (
              <p className="mt-4 text-muted-foreground">Finding matching items…</p>
            ) : !lines.length ? (
              <p className="mt-4 text-muted-foreground">We couldn't find ready-to-ship matches. Try another color or occasion.</p>
            ) : (
              <ul className="mt-4 divide-y rounded-2xl border bg-card">
                {lines.map((l) => {
                  const slot = SLOTS.find((s) => s.slot === l.slot)!;
                  const count = candidates[l.slot]?.length ?? 0;
                  const price = l.product.salePrice ?? l.product.price;
                  return (
                    <li key={l.slot} className="flex flex-wrap items-center gap-4 p-4">
                      <Link to={`/product/${l.product.slug}`} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <ProductImage src={l.product.images[0]} alt={l.product.name} className="h-full w-full object-cover" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{slot.label}</p>
                        <Link to={`/product/${l.product.slug}`} className="line-clamp-2 font-medium text-foreground hover:underline">{l.product.name}</Link>
                        <p className="text-sm text-muted-foreground">{money(price)} each</p>
                      </div>
                      <div className="inline-flex h-10 items-center rounded-full border">
                        <button type="button" aria-label={`Fewer ${slot.label}`} className="px-3"
                          onClick={() => setQty((q) => ({ ...q, [l.slot]: Math.max(1, l.quantity - 1) }))}><Minus className="h-3.5 w-3.5" /></button>
                        <span className="min-w-[28px] text-center text-sm font-semibold tabular-nums">{l.quantity}</span>
                        <button type="button" aria-label={`More ${slot.label}`} className="px-3"
                          onClick={() => setQty((q) => ({ ...q, [l.slot]: l.quantity + 1 }))}><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <p className="w-20 text-right font-semibold tabular-nums">{money(price * l.quantity)}</p>
                      <div className="flex gap-1">
                        {count > 1 && (
                          <Button type="button" variant="ghost" size="icon" aria-label={`Swap ${slot.label}`}
                            onClick={() => { setPicks((p) => ({ ...p, [l.slot]: (p[l.slot] ?? 0) + 1 })); setQty((q) => ({ ...q, [l.slot]: undefined })); }}>
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        )}
                        <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${slot.label}`}
                          onClick={() => setRemoved((r) => new Set(r).add(l.slot))}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {lines.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4">
                <div>
                  <p className="text-lg font-bold tabular-nums">Total {money(total)}</p>
                  {budget ? (
                    <p className={total > budget ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
                      {total > budget ? `${money(total - budget)} over your ${money(budget)} budget` : `Within your ${money(budget)} budget`}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">Ships or free pickup in Brandon. Latex balloons come by the bag and are final sale.</p>
                </div>
                <Button size="lg" onClick={addAll}>Add all to cart</Button>
              </div>
            )}
            {removed.size > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                Removed: {[...removed].map((r) => SLOTS.find((s) => s.slot === r)!.label).join(", ")}.{" "}
                <button type="button" className="font-medium text-primary underline" onClick={() => setRemoved(new Set())}>Put them back</button>
              </p>
            )}
            <p className="mt-6 text-sm text-muted-foreground">
              Want balloons that wow? <Link to="/shop/balloon-bouquets" className="font-medium text-primary underline">Add a bouquet</Link> with scheduled local delivery.
            </p>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
