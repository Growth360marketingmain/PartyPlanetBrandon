import { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

type Crumb = { label: string; to?: string };

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
};

const PageHero = ({ eyebrow, title, description, breadcrumbs, actions }: Props) => (
  <section className="rounded-2xl bg-gradient-to-br from-sage-soft/40 via-background to-background border border-border/60 px-5 py-8 sm:px-8 sm:py-10 mb-8">
    {breadcrumbs && breadcrumbs.length > 0 && (
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1 text-[12px] text-muted-foreground">
        {breadcrumbs.map((c, i) => {
          const last = i === breadcrumbs.length - 1;
          return (
            <span key={`${c.label}-${i}`} className="flex items-center gap-1">
              {c.to && !last ? (
                <Link to={c.to} className="hover:text-foreground">{c.label}</Link>
              ) : (
                <span className={last ? "text-foreground font-medium" : ""}>{c.label}</span>
              )}
              {!last && <ChevronRight className="h-3.5 w-3.5" />}
            </span>
          );
        })}
      </nav>
    )}
    {eyebrow && (
      <p className="text-[11px] uppercase tracking-[0.18em] text-sage font-semibold mb-2">{eyebrow}</p>
    )}
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-semibold text-foreground leading-tight">{title}</h1>
        {description && (
          <p className="mt-3 text-[15px] text-muted-foreground leading-relaxed">{description}</p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  </section>
);

export default PageHero;
