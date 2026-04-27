import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

type Props = {
  eyebrow?: string;
  title: string;
  body: string;
  cta?: { label: string; to: string };
  align?: "center" | "left";
};

const CollectionIntro = ({ eyebrow = "Editor's note", title, body, cta, align = "center" }: Props) => (
  <section className={`mt-14 max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
    <p className="text-[11px] uppercase tracking-[0.24em] text-sage font-semibold mb-3">{eyebrow}</p>
    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight leading-tight">
      {title}
    </h2>
    <p className="mt-4 text-base sm:text-lg text-foreground/70 leading-relaxed">{body}</p>
    {cta && (
      <Link
        to={cta.to}
        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-sage transition-colors"
      >
        {cta.label}
        <ArrowRight className="h-4 w-4" />
      </Link>
    )}
  </section>
);

export default CollectionIntro;