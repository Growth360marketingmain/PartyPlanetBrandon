import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Sparkles, Loader2, Lightbulb, ListChecks, ShoppingBag, Check, UtensilsCrossed, PartyPopper, Gift, Flower2, Table2, Users, Wallet, CalendarDays } from "lucide-react";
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
import { OCCASIONS, COLORS } from "@/lib/party-planner";
import { cn } from "@/lib/utils";
import heroImg from "@/assets/plan-party-hero.jpg";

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
    const t = setInterval(() => setStep((s) => Math.min(LOADING_STEPS.length - 1, s + 1)), 3000);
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

  const sectionIcon = (name: string) => {
    const n = name.toLowerCase();
    if (/table ?cover|cutlery|cloth/.test(n)) return Table2;
    if (/table|plate|cup|napkin/.test(n)) return UtensilsCrossed;
    if (/bouquet/.test(n)) return Flower2;
    if (/balloon/.test(n)) return PartyPopper;
    if (/favor|game/.test(n)) return Gift;
    return Sparkles;
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="AI Party Planner — Plan My Party | Party Planet Brandon"
        description="Tell us your occasion, guests, colors and budget. Our AI party planner builds a complete, coordinated basket of tableware, decorations, balloons, bouquets and favors from Party Planet Brandon."
      />
      <Header />
      <main>
        <section className="relative overflow-hidden border-b">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/[0.07] via-background to-background" />
          <div aria-hidden className="pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-primary/15 blur-[120px]" />
          <div aria-hidden className="pointer-events-none absolute -right-32 top-40 h-[26rem] w-[26rem] rounded-full bg-accent/25 blur-[120px]" />
          <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-24">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Plan my party" }]} />
            <div className="mt-8 grid items-center gap-12 lg:mt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-primary shadow-sm backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5" /> AI party planner
                </span>
                <h1 className="mt-6 text-[42px] font-extrabold leading-[0.98] tracking-[-0.035em] text-foreground sm:text-[64px] xl:text-[76px]">
                  Your whole party,{" "}
                  <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">planned in a minute.</span>
                </h1>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                  Tell us the occasion. We'll pull matching tableware, decorations, balloons, bouquets and favors
                  from our Brandon shelves — with enough for every guest.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button size="lg" className="h-14 rounded-full px-8 text-base shadow-xl shadow-primary/30" onClick={() => document.getElementById("pp-form")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
                    <Sparkles className="mr-2 h-4 w-4" /> Start planning
                  </Button>
                  <span className="text-sm text-muted-foreground">Free · No sign-up · Only in-stock items</span>
                </div>
                <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-border rounded-2xl border bg-card/70 py-4 shadow-sm backdrop-blur">
                  {[["6,000+", "items in stock"], ["~40s", "to a full plan"], ["1 click", "to add it all"]].map(([v, l]) => (
                    <div key={l} className="px-4 text-center">
                      <dt className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">{v}</dt>
                      <dd className="mt-0.5 text-xs text-muted-foreground">{l}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-primary/20 ring-1 ring-border">
                  <img src={heroImg} alt="A styled party table with matching plates, cups, napkins and balloons" width={1200} height={1408} className="aspect-[5/6] w-full object-cover lg:aspect-[4/5]" />
                </div>
                <div className="absolute -left-4 top-10 hidden rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur sm:block">
                  <p className="flex items-center gap-2 text-sm font-semibold"><UtensilsCrossed className="h-4 w-4 text-primary" /> Matching tableware</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Plates, cups & napkins from one design</p>
                </div>
                <div className="absolute -right-4 bottom-10 hidden rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur sm:block">
                  <p className="flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-primary" /> Sized for your guests</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Enough packs for everyone</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pp-form" className="relative scroll-mt-24 px-4 py-14 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-primary">Three quick steps</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-[44px] sm:leading-[1.05]">Tell us about your party</h2>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">You can change quantities or swap anything before adding to your cart.</p>
            </div>
            <form onSubmit={build} className="mt-10 overflow-hidden rounded-[2rem] border bg-card shadow-2xl shadow-primary/10">
              <div className="space-y-10 p-6 sm:p-10">
                <fieldset>
                  <legend className="flex items-center gap-3 text-lg font-bold text-foreground">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">1</span>
                    What are you celebrating?
                  </legend>
                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5" role="radiogroup" aria-label="Occasion">
                    {OCCASIONS.map((o) => (
                      <button key={o} type="button" role="radio" aria-checked={occasion === o} onClick={() => setOccasion(o)}
                        className={cn("min-h-[52px] rounded-2xl border px-3 py-3 text-[15px] font-semibold transition-all duration-200",
                          occasion === o ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "border-border bg-background text-foreground hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md")}>
                        {o}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="flex items-center gap-3 text-lg font-bold text-foreground">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">2</span>
                    The details
                  </legend>
                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="pp-guests" className="flex items-center gap-1.5 text-sm font-medium"><Users className="h-4 w-4 text-muted-foreground" /> Guests</Label>
                      <Input id="pp-guests" className="h-12 rounded-xl text-base" type="number" min={1} max={300} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pp-budget" className="flex items-center gap-1.5 text-sm font-medium"><Wallet className="h-4 w-4 text-muted-foreground" /> Budget</Label>
                      <Input id="pp-budget" className="h-12 rounded-xl text-base" type="number" min={0} inputMode="decimal" placeholder="Optional" value={budget} onChange={(e) => setBudget(e.target.value)} />
                    </div>
                    <div className="col-span-2 space-y-2 sm:col-span-1">
                      <Label htmlFor="pp-date" className="flex items-center gap-1.5 text-sm font-medium"><CalendarDays className="h-4 w-4 text-muted-foreground" /> Party date</Label>
                      <Input id="pp-date" className="h-12 rounded-xl text-base" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="flex items-center gap-3 text-lg font-bold text-foreground">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">3</span>
                    Colors & theme <span className="text-sm font-normal text-muted-foreground">(up to 3 colors)</span>
                  </legend>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {COLORS.map((c) => (
                      <button key={c} type="button" aria-pressed={colors.includes(c)} onClick={() => toggleColor(c)}
                        className={cn("inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                          colors.includes(c) ? "border-foreground bg-foreground text-background shadow-md" : "border-border bg-background hover:border-foreground/40")}>
                        {colors.includes(c) && <Check className="h-3.5 w-3.5" />}{c}
                      </button>
                    ))}
                  </div>
                  <div className="mt-6 space-y-2">
                    <Label htmlFor="pp-theme" className="text-sm font-medium">Anything else? <span className="font-normal text-muted-foreground">(optional)</span></Label>
                    <Textarea id="pp-theme" rows={2} maxLength={80} className="rounded-xl text-base" placeholder="e.g. it's a boy, elephants, 1st birthday, Bluey…"
                      value={theme} onChange={(e) => setTheme(e.target.value)} />
                  </div>
                </fieldset>
              </div>
              <div className="flex flex-col items-center gap-3 border-t bg-muted/40 px-6 py-6 sm:flex-row sm:justify-between sm:px-10">
                <p className="text-sm text-muted-foreground">Built from real, in-stock products at our Brandon store.</p>
                <Button type="submit" size="lg" className="h-14 w-full rounded-full px-10 text-base shadow-xl shadow-primary/30 sm:w-auto" disabled={loading}>
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Planning your party…</> : <><Sparkles className="mr-2 h-4 w-4" /> {plan ? "Plan again" : "Plan my party"}</>}
                </Button>
              </div>
              {error && <p className="px-6 pb-6 text-center text-sm font-medium text-destructive" role="alert">{error}</p>}
            </form>
          </div>
        </section>

        <div id="pp-plan-anchor" className="scroll-mt-24" />
        {(plan || loading) && (
          <section id="pp-plan" className="mx-auto max-w-6xl px-4 pb-32 pt-8 lg:py-10" aria-live="polite" aria-busy={loading}>
            <div className="rounded-3xl border bg-gradient-to-r from-primary/10 via-card to-accent/15 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                Your plan · {guests} guests{date ? ` · ${new Date(date + "T12:00:00").toLocaleDateString(undefined, { month: "long", day: "numeric" })}` : ""}
              </p>
              {plan?.title ? (
                <h2 className="mt-1.5 text-2xl sm:text-[34px] font-extrabold tracking-tight text-foreground">{plan.title}</h2>
              ) : (
                <div className="mt-2 h-9 w-2/3 animate-pulse rounded-lg bg-muted" />
              )}
              {plan?.summary ? (
                <p className="mt-2 max-w-3xl text-muted-foreground">{plan.summary}</p>
              ) : loading ? (
                <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> {LOADING_STEPS[step]}</p>
              ) : null}
              {!!plan?.palette?.length && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {plan.palette.map((p) => <span key={p} className="rounded-full bg-background px-3 py-1 text-xs font-semibold shadow-sm ring-1 ring-border">{p}</span>)}
                </div>
              )}
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_330px] lg:items-start">
              <div className="space-y-8">
                {(plan?.sections ?? []).map((s) => {
                  const visible = s.items.filter((i) => !removed.has(i.wooId));
                  if (!visible.length) return null;
                  const Icon = sectionIcon(s.name);
                  return (
                    <div key={s.name} className="animate-fade-in">
                      <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-foreground">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
                        {s.name}
                        <span className="text-sm font-normal text-muted-foreground">· {visible.length}</span>
                      </h3>
                      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {visible.map((i) => (
                          <li key={i.wooId} className="group flex flex-row overflow-hidden sm:flex-col rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-lg">
                            <Link to={`/product/${i.slug}`} className="relative block w-32 shrink-0 self-stretch overflow-hidden bg-muted sm:aspect-square sm:w-auto">
                              <ProductImage src={i.image} alt={i.name} className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105" />
                              <button type="button" aria-label={`Remove ${i.name}`}
                                onClick={(e) => { e.preventDefault(); setRemoved((r) => new Set(r).add(i.wooId)); }}
                                className="absolute left-1.5 top-1.5 inline-flex h-10 w-10 sm:left-auto sm:right-2 sm:top-2 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm hover:text-destructive">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </Link>
                            <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
                              <Link to={`/product/${i.slug}`} className="line-clamp-2 text-[15px] font-semibold leading-snug text-foreground hover:underline">{i.name}</Link>
                              {i.why && <p className="mt-1 line-clamp-3 text-[13px] text-muted-foreground">{i.why}</p>}
                              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 sm:pt-4">
                                <div>
                                  <p className="text-base font-bold tabular-nums">{money(i.price * q(i))}</p>
                                  <p className="text-[11px] text-muted-foreground">{money(i.price)} each</p>
                                </div>
                                {i.needsOptions ? (
                                  <Button asChild variant="outline" size="sm" className="h-11 rounded-full px-4 sm:h-9"><Link to={`/product/${i.slug}`}>Choose options</Link></Button>
                                ) : (
                                  <div className="inline-flex h-11 items-center rounded-full border bg-background sm:h-9">
                                    <button type="button" aria-label={`Fewer ${i.name}`} className="flex h-full w-11 items-center justify-center sm:w-9"
                                      onClick={() => setQty((m) => ({ ...m, [i.wooId]: Math.max(1, q(i) - 1) }))}><Minus className="h-3.5 w-3.5" /></button>
                                    <span className="min-w-[24px] text-center text-sm font-semibold tabular-nums">{q(i)}</span>
                                    <button type="button" aria-label={`More ${i.name}`} className="flex h-full w-11 items-center justify-center sm:w-9"
                                      onClick={() => setQty((m) => ({ ...m, [i.wooId]: q(i) + 1 }))}><Plus className="h-3.5 w-3.5" /></button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
                {loading && (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
                    {Array.from({ length: 3 }).map((_, k) => (
                      <div key={k} className="overflow-hidden rounded-2xl border bg-card">
                        <div className="aspect-square animate-pulse bg-muted" />
                        <div className="space-y-2 p-4"><div className="h-4 w-4/5 animate-pulse rounded bg-muted" /><div className="h-3 w-3/5 animate-pulse rounded bg-muted" /></div>
                      </div>
                    ))}
                  </div>
                )}
                {removed.size > 0 && (
                  <button type="button" className="text-sm font-medium text-primary underline" onClick={() => setRemoved(new Set())}>
                    Put back {removed.size} removed item{removed.size > 1 ? "s" : ""}
                  </button>
                )}
              </div>

              <aside className="space-y-4 lg:sticky lg:top-24">
                <div id="pp-total" className="scroll-mt-24 rounded-3xl border bg-card p-6 shadow-lg shadow-primary/5">
                  <p className="text-sm text-muted-foreground">{items.length} items{loading ? " so far" : ""}</p>
                  <p className="text-3xl font-extrabold tabular-nums">{money(total)}</p>
                  {budgetNum ? (
                    <>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                        <div className={cn("h-full rounded-full transition-all", total > budgetNum ? "bg-destructive" : "bg-primary")}
                          style={{ width: `${Math.min(100, (total / budgetNum) * 100)}%` }} />
                      </div>
                      <p className={cn("mt-1.5 text-sm", total > budgetNum ? "text-destructive" : "text-muted-foreground")}>
                        {total > budgetNum ? `${money(total - budgetNum)} over your ${money(budgetNum)} budget` : `${money(budgetNum - total)} left of your ${money(budgetNum)} budget`}
                      </p>
                    </>
                  ) : null}
                  <Button size="lg" className="mt-5 h-12 w-full shadow-lg shadow-primary/25" onClick={addAll} disabled={!ready.length || loading}>
                    <ShoppingBag className="mr-2 h-4 w-4" /> {loading ? "Finishing your plan…" : added ? "Added — add again" : `Add ${ready.length} items · ${money(readyTotal)}`}
                  </Button>
                  {items.some((i) => i.needsOptions) && (
                    <p className="mt-2 text-xs text-muted-foreground">Bouquets and items with options are added from their own page — tap "Choose options".</p>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">Latex balloons are sold by the bag; all balloon sales are final.</p>
                </div>
                {!!plan?.timeline?.length && (
                  <div className="rounded-3xl border bg-card p-6">
                    <h3 className="flex items-center gap-2 font-bold"><ListChecks className="h-4 w-4 text-primary" /> Prep timeline</h3>
                    <ol className="mt-3 space-y-3">
                      {plan.timeline.map((t, k) => (
                        <li key={t} className="flex gap-3 text-sm text-foreground/80">
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{k + 1}</span>{t}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {!!plan?.tips?.length && (
                  <div className="rounded-3xl border bg-card p-6">
                    <h3 className="flex items-center gap-2 font-bold"><Lightbulb className="h-4 w-4 text-primary" /> Hosting tips</h3>
                    <ul className="mt-3 space-y-2 text-sm text-foreground/80">{plan.tips.map((t) => <li key={t} className="flex gap-2"><Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{t}</li>)}</ul>
                  </div>
                )}
              </aside>
            </div>
          </section>
        )}
        {(plan || loading) && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.25)] backdrop-blur lg:hidden">
            <div className="mx-auto flex max-w-6xl items-center gap-3">
              <button type="button" className="min-w-0 text-left" onClick={() => document.getElementById("pp-total")?.scrollIntoView({ behavior: "smooth" })}>
                <p className="text-xs text-muted-foreground">{items.length} items{budgetNum ? ` · ${total > budgetNum ? "over" : "of"} ${money(budgetNum)}` : ""}</p>
                <p className={cn("text-xl font-extrabold tabular-nums", budgetNum && total > budgetNum ? "text-destructive" : "text-foreground")}>{money(total)}</p>
              </button>
              <Button size="lg" className="h-12 flex-1" onClick={addAll} disabled={!ready.length || loading}>
                <ShoppingBag className="mr-2 h-4 w-4" /> {loading ? "Planning…" : added ? "Added" : `Add ${ready.length} to cart`}
              </Button>
            </div>
          </div>
        )}
      </main>
      <Footer />
      {(plan || loading) && <div className="h-24 lg:hidden" aria-hidden />}
    </div>
  );
}
