import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

type Props = {
  eyebrow?: string;
  title: string;
  body: string;
  image: string;
  cta?: { label: string; to: string };
  /** Place image on the right (default) or left. */
  reverse?: boolean;
};

const ImageTextBlock = ({ eyebrow, title, body, image, cta, reverse = false }: Props) => (
  <section className="mt-16">
    <div className={`grid items-center gap-8 lg:gap-12 lg:grid-cols-2 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl editorial-shadow">
        <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
      </div>
      <div className="max-w-xl">
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.22em] text-sage font-semibold mb-3">{eyebrow}</p>
        )}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight leading-tight">
          {title}
        </h2>
        <p className="mt-4 text-base text-foreground/70 leading-relaxed">{body}</p>
        {cta && (
          <Link
            to={cta.to}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            {cta.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  </section>
);

export default ImageTextBlock;