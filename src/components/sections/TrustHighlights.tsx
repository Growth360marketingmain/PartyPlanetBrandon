import { Truck, ShieldCheck, Leaf, Headphones, type LucideIcon } from "lucide-react";

type Item = { icon: LucideIcon; title: string; body: string };

const DEFAULTS: Item[] = [
  { icon: Truck, title: "Free shipping over $50", body: "Fast dispatch from local warehouses." },
  { icon: ShieldCheck, title: "30-day easy returns", body: "Hassle-free returns on every order." },
  { icon: Leaf, title: "Eco-friendly packaging", body: "Recycled and recyclable materials." },
  { icon: Headphones, title: "Real human support", body: "Mon–Sat, by chat, email or phone." },
];

const TrustHighlights = ({ items = DEFAULTS }: { items?: Item[] }) => (
  <section className="mt-16 rounded-3xl border border-header-border/60 bg-card px-6 sm:px-10 py-8">
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className="flex gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-soft/60 text-sage">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="mt-0.5 text-xs text-foreground/60 leading-relaxed">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default TrustHighlights;