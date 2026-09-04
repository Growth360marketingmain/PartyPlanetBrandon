export type LandingFaqItem = { q: string; a: string };

/** Accessible FAQ list used on SEO landing pages. */
const LandingFaq = ({ items, title = "Frequently asked questions" }: { items: LandingFaqItem[]; title?: string }) => (
  <section className="mt-10">
    <h2 className="text-[22px] sm:text-[24px] font-bold text-foreground">{title}</h2>
    <dl className="mt-4 divide-y divide-border/60 rounded-2xl border border-border/60 bg-card">
      {items.map((item) => (
        <div key={item.q} className="p-4 sm:p-5">
          <dt className="text-[15px] font-semibold text-foreground">{item.q}</dt>
          <dd className="mt-1.5 text-[15px] leading-relaxed text-foreground/75">{item.a}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default LandingFaq;
