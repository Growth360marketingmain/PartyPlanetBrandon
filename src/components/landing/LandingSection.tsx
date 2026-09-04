import type { ReactNode } from "react";

/** Shared section wrapper for SEO landing pages. */
const LandingSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-8">
    <h2 className="text-[22px] sm:text-[24px] font-bold text-foreground">{title}</h2>
    <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-foreground/80">{children}</div>
  </section>
);

export default LandingSection;
