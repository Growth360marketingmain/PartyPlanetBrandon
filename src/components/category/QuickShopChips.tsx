import { Flame, Sparkles, Tag } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const CHIPS = [
  { key: "best", label: "Bestsellers", icon: Flame },
  { key: "new", label: "New In", icon: Sparkles },
  { key: "sale", label: "On Sale", icon: Tag },
] as const;

/**
 * Tiny pre-set filter chips on the L1 hero.
 * Toggles `?best=1`, `?new=1`, `?sale=1` — Category page reads these on mount.
 */
const QuickShopChips = () => {
  const [params, setParams] = useSearchParams();
  const toggle = (key: string) => {
    const next = new URLSearchParams(params);
    if (next.get(key) === "1") next.delete(key);
    else next.set(key, "1");
    setParams(next, { replace: true });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {CHIPS.map((c) => {
        const active = params.get(c.key) === "1";
        const Icon = c.icon;
        return (
          <button
            key={c.key}
            type="button"
            onClick={() => toggle(c.key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              active
                ? "bg-foreground text-background"
                : "bg-background/80 backdrop-blur-sm border border-header-border/60 text-foreground hover:border-foreground"
            }`}
          >
            <Icon className="h-3 w-3" />
            {c.label}
          </button>
        );
      })}
    </div>
  );
};

export default QuickShopChips;
