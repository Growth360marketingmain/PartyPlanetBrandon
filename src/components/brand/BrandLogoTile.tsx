import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Brand } from "@/config/brands";

type Props = {
  brand: Brand;
  size?: "default" | "lg";
};

const BrandLogoTile = ({ brand, size = "default" }: Props) => (
  <Link
    to={`/brand/${brand.slug}`}
    className="group relative block overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-foreground/30 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]"
  >
    <div
      className={[
        "relative flex items-center justify-center bg-gradient-to-br text-white",
        brand.accent,
        size === "lg" ? "aspect-[4/3]" : "aspect-[5/3]",
      ].join(" ")}
    >
      <span
        className={[
          "font-extrabold tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)]",
          size === "lg" ? "text-5xl sm:text-6xl" : "text-3xl sm:text-4xl",
        ].join(" ")}
        style={{ textShadow: "2px 2px 0 hsl(var(--foreground) / 0.18)" }}
      >
        {brand.monogram}
      </span>
      {brand.exclusive && (
        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground backdrop-blur">
          <Sparkles className="h-2.5 w-2.5" /> Exclusive
        </span>
      )}
      <ArrowUpRight className="absolute top-2.5 right-2.5 h-4 w-4 text-white/90 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
    <div className="p-3.5 sm:p-4">
      <h3 className="text-[14px] sm:text-[15px] font-semibold text-foreground leading-tight">
        {brand.name}
      </h3>
      <p className="mt-1 text-[12px] text-muted-foreground line-clamp-2 leading-snug">
        {brand.tagline}
      </p>
    </div>
  </Link>
);

export default BrandLogoTile;
