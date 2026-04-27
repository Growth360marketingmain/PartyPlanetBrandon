import { Leaf, Recycle, Sprout } from "lucide-react";

const items = [
  { icon: Leaf, title: "Plant-based latex", body: "Biodegradable balloons made from natural rubber." },
  { icon: Recycle, title: "Recycled paper", body: "FSC-certified paper goods across our party range." },
  { icon: Sprout, title: "Carbon-aware shipping", body: "We offset the footprint of every order." },
];

const EcoStorySection = () => (
  <section className="mt-16 section-band rounded-3xl px-6 sm:px-10 py-12 text-center">
    <p className="text-[11px] uppercase tracking-[0.24em] text-sage font-semibold mb-3">Sustainability</p>
    <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
      Better parties. Better planet.
    </h2>
    <p className="mt-3 mx-auto max-w-2xl text-sm sm:text-base text-foreground/70 leading-relaxed">
      Every product we stock is reviewed for material origin, packaging, and end-of-life impact.
      Look for the leaf icon to filter our most planet-friendly picks.
    </p>
    <ul className="mt-8 grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className="rounded-2xl bg-card border border-header-border/60 p-5 text-left">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage text-sage-foreground">
            <Icon className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-xs text-foreground/60 leading-relaxed">{body}</p>
        </li>
      ))}
    </ul>
  </section>
);

export default EcoStorySection;