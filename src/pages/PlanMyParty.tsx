import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Sparkles, Loader2, Lightbulb, ListChecks, ShoppingBag, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { ProductImage } from "@/components/shop/ProductImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/lib/woo";
import { supabase } from "@/integrations/supabase/client";
import { OCCASIONS, COLORS } from "@/lib/party-planner";
import { cn } from "@/lib/utils";

type PlanItem = {
  wooId: number; slug: string; name: string; image: string; price: number;
  categorySlugs: string[]; quantity: number; why: string; needsOptions: boolean;
};
type Plan = {
  title: string; summary: string; palette: string[];
  sections: Array<{ name: string; items: PlanItem[] }>;
  tips: string[]; timeline: string[];
};

const LOADING_STEPS = [
  "Reading your party details…",
  "Searching thousands of in-stock items…",
  "Matching plates, cups and napkins from the same design…",
  "Picking decorations and balloons in your colors…",
  "Checking quantities for every guest…",
  "Putting the finishing touches on your plan…",
];

const money = (n: number) => `$${n.toFixed(2)}`;
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function PlanMyParty() {
  const { addItem, open } = useCart();
  const [occasion, setOccasion] = useState("Birthday");
  const [guests, setGuests] = useState(20);
  const [colors, setColors] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [theme, setTheme] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(LOADING_STEPS.length - 1, s + 1)), 6000);
    return () => clearInterval(t);
  }, [loading]);

  const toggleColor = (c: string) =>
    setColors((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : cs.length >= 3 ? cs : [...cs, c]));

  const build = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setAdded(false); setPlan(null); setQty({}); setRemoved(new Set());
    requestAnimationFrame(() => document.getElementById("pp-plan-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    try {
      const res = await fetch(`https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/party-planner`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ occasion, guests, colors, budget: budget ? Number(budget) : null, date: date || null, theme }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "The planner couldn't build a plan just now. Please try again.");
      }
      // Newline-delimited updates: the plan fills in as it's written.
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const msg = JSON.parse(line);
          if (msg.type === "error") throw new Error(msg.error);
          if (msg.plan) setPlan(msg.plan as Plan);
          if (msg.type === "done") finished = true;
        }
      }
      if (!finished) throw new Error("The planner stopped early. Please try again.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const items = useMemo(
    () => (plan?.sections ?? []).flatMap((s) => s.items).filter((i) => !removed.has(i.wooId)),
    [plan, removed],
  );
  const q = (i: PlanItem) => qty[i.wooId] ?? i.quantity;
  const ready = items.filter((i) => !i.needsOptions);
  const total = Math.round(items.reduce((t, i) => t + i.price * q(i), 0) * 100) / 100;
  const readyTotal = Math.round(ready.reduce((t, i) => t + i.price * q(i), 0) * 100) / 100;
  const budgetNum = budget ? Number(budget) : null;

  const addAll = () => {
    for (const i of ready) {
      addItem({
        productId: String(i.wooId), slug: i.slug, name: i.name, image: i.image, price: i.price,
        quantity: q(i), category: i.categorySlugs[0], categorySlugs: i.categorySlugs,
      });
    }
    setAdded(true);
    open();
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="AI Party Planner — Plan My Party | Party Planet Brandon"
        description="Tell us your occasion, guests, colors and budget. Our AI party planner builds a complete, coordinated basket of tableware, decorations, balloons, bouquets and favors from Party Planet Brandon."
      />
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Plan my party" }]} />

        <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> AI party planner
            </span>
            <h1 className="mt-3 text-[30px] sm:text-[40px] font-extrabold leading-tight tracking-tight text-foreground">
              Your whole party, planned in a minute.
            </h1>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Tell us about your celebration. We'll pick matching plates, cups, napkins, table covers, decorations,
              balloons, bouquets and favors from what's on our shelves right now — with enough for every guest.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-foreground/80">
              {["Coordinated designs that actually match", "Quantities worked out for your guest count", "Hosting tips and a prep timeline", "Edit anything, then add it all to your cart"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {t}</li>
              ))}
            </ul>
          </div>

          <form onSubmit={build} className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6 shadow-sm">
            <div>
              <Label className="text-sm font-semibold">What are you celebrating?</Label>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Occasion">
                {OCCASIONS.map((o) => (
                  <button key={o} type="button" role="radio" aria-checked={occasion === o} onClick={() => setOccasion(o)}
                    className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                      occasion === o ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:border-primary/50")}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pp-guests">Guests</Label>
                <Input id="pp-guests" type="number" min={1} max={300} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pp-budget">Budget (optional)</Label>
                <Input id="pp-budget" type="number" min={0} inputMode="decimal" placeholder="$100" value={budget} onChange={(e) => setBudget(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pp-date">Party date</Label>
                <Input id="pp-date" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
            <div>
              <Label className="text-sm font-semibold">Colors <span className="font-normal text-muted-foreground">(up to 3, optional)</span></Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button key={c} type="button" aria-pressed={colors.includes(c)} onClick={() => toggleColor(c)}
                    className={cn("rounded-full border px-3 py-1 text-sm transition",
                      colors.includes(c) ? "border-foreground bg-foreground text-background" : "border-input bg-background hover:border-foreground/40")}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pp-theme">Anything else? <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Textarea id="pp-theme" rows={2} maxLength={80} placeholder="e.g. it's a boy, jungle theme, elephants, 1st birthday, Bluey…"
                value={theme} onChange={(e) => setTheme(e.target.value)} />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Planning your party…</> : <><Sparkles className="mr-2 h-4 w-4" /> {plan ? "Plan again" : "Plan my party"}</>}
            </Button>
            {loading && <p className="text-center text-sm text-muted-foreground" aria-live="polite">{LOADING_STEPS[step]}</p>}
            {error && <p className="text-center text-sm font-medium text-destructive" role="alert">{error}</p>}
          </form>
        </div>

        {plan && (
          <section id="pp-plan" className="mt-12 scroll-mt-24" aria-live="polite">
            <div className="rounded-2xl border bg-card p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your plan · {guests} guests{date ? ` · ${new Date(date + "T12:00:00").toLocaleDateString(undefined, { month: "long", day: "numeric" })}` : ""}</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-foreground">{plan.title}</h2>
              <p className="mt-2 max-w-3xl text-muted-foreground">{plan.summary}</p>
              {plan.palette.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {plan.palette.map((p) => <span key={p} className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{p}</span>)}
                </div>
              )}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
              <div className="space-y-6">
                {plan.sections.map((s) => {
                  const visible = s.items.filter((i) => !removed.has(i.wooId));
                  if (!visible.length) return null;
                  return (
                    <div key={s.name}>
                      <h3 className="mb-2 text-lg font-semibold text-foreground">{s.name}</h3>
                      <ul className="divide-y rounded-2xl border bg-card">
                        {visible.map((i) => (
                          <li key={i.wooId} className="flex flex-wrap items-center gap-4 p-4">
                            <Link to={`/product/${i.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                              <ProductImage src={i.image} alt={i.name} className="h-full w-full object-cover" />
                            </Link>
                            <div className="min-w-0 flex-1 basis-48">
                              <Link to={`/product/${i.slug}`} className="line-clamp-2 font-medium text-foreground hover:underline">{i.name}</Link>
                              {i.why && <p className="mt-0.5 text-sm text-muted-foreground">{i.why}</p>}
                              <p className="mt-1 text-sm font-medium">{money(i.price)} each</p>
                            </div>
                            {i.needsOptions ? (
                              <Button asChild variant="outline" size="sm"><Link to={`/product/${i.slug}`}>Choose options</Link></Button>
                            ) : (
                              <div className="inline-flex h-10 items-center rounded-full border">
                                <button type="button" aria-label={`Fewer ${i.name}`} className="px-3"
                                  onClick={() => setQty((m) => ({ ...m, [i.wooId]: Math.max(1, q(i) - 1) }))}><Minus className="h-3.5 w-3.5" /></button>
                                <span className="min-w-[28px] text-center text-sm font-semibold tabular-nums">{q(i)}</span>
                                <button type="button" aria-label={`More ${i.name}`} className="px-3"
                                  onClick={() => setQty((m) => ({ ...m, [i.wooId]: q(i) + 1 }))}><Plus className="h-3.5 w-3.5" /></button>
                              </div>
                            )}
                            <p className="w-20 text-right font-semibold tabular-nums">{money(i.price * q(i))}</p>
                            <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${i.name}`}
                              onClick={() => setRemoved((r) => new Set(r).add(i.wooId))}><Trash2 className="h-4 w-4" /></Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
                {removed.size > 0 && (
                  <button type="button" className="text-sm font-medium text-primary underline" onClick={() => setRemoved(new Set())}>
                    Put back {removed.size} removed item{removed.size > 1 ? "s" : ""}
                  </button>
                )}
              </div>

              <aside className="space-y-4 lg:sticky lg:top-24">
                <div className="rounded-2xl border bg-card p-5">
                  <p className="text-sm text-muted-foreground">{items.length} items</p>
                  <p className="text-2xl font-bold tabular-nums">{money(total)}</p>
                  {budgetNum ? (
                    <p className={cn("text-sm", total > budgetNum ? "text-destructive" : "text-muted-foreground")}>
                      {total > budgetNum ? `${money(total - budgetNum)} over your ${money(budgetNum)} budget` : `Within your ${money(budgetNum)} budget`}
                    </p>
                  ) : null}
                  <Button size="lg" className="mt-4 w-full" onClick={addAll} disabled={!ready.length}>
                    <ShoppingBag className="mr-2 h-4 w-4" /> {added ? "Added — add again" : `Add ${ready.length} items · ${money(readyTotal)}`}
                  </Button>
                  {items.some((i) => i.needsOptions) && (
                    <p className="mt-2 text-xs text-muted-foreground">Bouquets and items with options are added from their own page — tap "Choose options".</p>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">Latex balloons are sold by the bag; all balloon sales are final.</p>
                </div>
                {plan.timeline.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h3 className="flex items-center gap-2 font-semibold"><ListChecks className="h-4 w-4 text-primary" /> Prep timeline</h3>
                    <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-foreground/80">{plan.timeline.map((t) => <li key={t}>{t}</li>)}</ol>
                  </div>
                )}
                {plan.tips.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h3 className="flex items-center gap-2 font-semibold"><Lightbulb className="h-4 w-4 text-primary" /> Hosting tips</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-foreground/80">{plan.tips.map((t) => <li key={t}>{t}</li>)}</ul>
                  </div>
                )}
              </aside>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
