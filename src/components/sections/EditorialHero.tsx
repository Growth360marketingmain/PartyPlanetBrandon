import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

type Crumb = { label: string; to?: string };

type Props = {
  variant?: "split" | "full-bleed" | "minimal";
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  /** Inline accent (HSL triplet, no hsl()). Falls back to sage. */
  accentHsl?: string;
  breadcrumbs?: Crumb[];
  productCount?: number;
  /** Right-side actions (chips, CTAs). */
  actions?: React.ReactNode;
  /** Centered Icon overlay for split layouts. */
  icon?: React.ComponentType<{ className?: string }>;
};

/**
 * Premium hero used at the top of every PLP. Three variants:
 *  - split       : copy left, image right (default for L1 categories)
 *  - full-bleed  : large image background with overlaid copy (collections)
 *  - minimal     : slim breadcrumb-led hero (L2/L3 subcategories)
 */
const EditorialHero = ({
  variant = "split",
  eyebrow,
  title,
  description,
  image,
  accentHsl = "145 55% 45%",
  breadcrumbs,
  productCount,
  actions,
  icon: Icon,
}: Props) => {
  const accent = `hsl(${accentHsl})`;

  const Crumbs = breadcrumbs && breadcrumbs.length > 0 ? (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-foreground/60 mb-4">
      {breadcrumbs.map((c, i) => (
        <span key={`${c.label}-${i}`} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3" />}
          {c.to && i < breadcrumbs.length - 1 ? (
            <Link to={c.to} className="hover:text-foreground transition-colors">{c.label}</Link>
          ) : (
            <span className={i === breadcrumbs.length - 1 ? "font-medium text-foreground" : ""}>{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  ) : null;

  if (variant === "minimal") {
    return (
      <section className="border-b border-header-border/60 pb-6 mb-6">
        {Crumbs}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {eyebrow && (
              <p className="text-[11px] uppercase tracking-[0.2em] text-sage font-semibold mb-1.5">{eyebrow}</p>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight leading-tight">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-foreground/70 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {productCount !== undefined && (
            <p className="text-sm text-foreground/60">
              <span className="font-semibold text-foreground">{productCount}</span> {productCount === 1 ? "item" : "items"}
            </p>
          )}
        </div>
        {actions && <div className="mt-5">{actions}</div>}
      </section>
    );
  }

  if (variant === "full-bleed") {
    return (
      <section className="relative overflow-hidden rounded-3xl editorial-shadow">
        {image ? (
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
        ) : (
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${accent}, hsl(var(--background)))` }} />
        )}
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(180deg, hsl(220 15% 8% / 0.10) 0%, hsl(220 15% 8% / 0.55) 100%)` }}
        />
        <div className="relative px-6 sm:px-12 lg:px-16 py-16 sm:py-24 lg:py-32 max-w-3xl text-white">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-white/70 mb-4">
              {breadcrumbs.map((c, i) => (
                <span key={`${c.label}-${i}`} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3 w-3" />}
                  {c.to && i < breadcrumbs.length - 1 ? (
                    <Link to={c.to} className="hover:text-white transition-colors">{c.label}</Link>
                  ) : (
                    <span className={i === breadcrumbs.length - 1 ? "font-medium text-white" : ""}>{c.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          {eyebrow && (
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/80 font-semibold mb-3">{eyebrow}</p>
          )}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-xl text-base sm:text-lg text-white/85 leading-relaxed">{description}</p>
          )}
          {actions && <div className="mt-6">{actions}</div>}
        </div>
      </section>
    );
  }

  // split (default)
  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-header-border/60"
      style={{ background: `linear-gradient(110deg, ${accent} 0%, hsl(var(--background)) 65%)` }}
    >
      <div className="relative grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 lg:gap-10 px-6 sm:px-10 lg:px-12 py-8 sm:py-10 lg:py-14">
        <div className="flex flex-col justify-center">
          {Crumbs}
          {eyebrow && (
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-background/80 backdrop-blur-sm border border-header-border/60 px-3 py-1.5 mb-5">
              {Icon && <Icon className="h-3.5 w-3.5 text-foreground" />}
              <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground/70">{eyebrow}</span>
            </div>
          )}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight leading-[1.05]">
            {title}.
          </h1>
          {description && (
            <p className="mt-4 max-w-xl text-base sm:text-lg text-foreground/70 leading-relaxed">{description}</p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {productCount !== undefined && (
              <span className="inline-flex items-center rounded-full bg-foreground text-background px-4 py-1.5 text-xs font-semibold">
                {productCount} {productCount === 1 ? "item" : "items"}
              </span>
            )}
            {actions}
          </div>
        </div>
        <div className="relative hidden lg:block">
          <div className="absolute inset-0 rounded-2xl overflow-hidden editorial-shadow">
            {image && (
              <img src={image} alt="" className="h-full w-full object-cover" loading="eager" />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, transparent 60%, ${accent} 100%)`,
                mixBlendMode: "multiply",
                opacity: 0.35,
              }}
            />
          </div>
          <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full blur-2xl opacity-60" style={{ background: accent }} aria-hidden />
        </div>
      </div>
    </section>
  );
};

export default EditorialHero;