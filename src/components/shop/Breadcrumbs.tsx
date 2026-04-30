import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export interface Crumb {
  label: string;
  href?: string;
}

export const Breadcrumbs = ({ items }: { items: Crumb[] }) => (
  <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-foreground/60">
    {items.map((c, i) => {
      const last = i === items.length - 1;
      return (
        <span key={`${c.label}-${i}`} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-50" aria-hidden />}
          {c.href && !last ? (
            <Link to={c.href} className="hover:text-foreground transition-colors">
              {c.label}
            </Link>
          ) : (
            <span className={last ? "text-foreground font-medium" : ""}>{c.label}</span>
          )}
        </span>
      );
    })}
  </nav>
);

export default Breadcrumbs;