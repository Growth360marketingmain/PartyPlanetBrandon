import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { categoryHref } from "@/config/categories";
import { recommendCategories, type Recommendation } from "@/lib/categoryRecommender";
import {
  clearTagPreferences,
  hasAnyPreferences,
  loadTagPreferences,
} from "@/lib/userTagPreferences";

/**
 * Dynamic "Recommended for you" strip shown above the sub-category grid.
 *
 * - Reads tag scores from localStorage (set by the filter sidebar).
 * - Pivots them through the product index to surface the best-matching
 *   category branches.
 * - Hides itself entirely when the user has no recorded preferences,
 *   so first-time visitors never see an empty rec strip.
 * - Listens to `pp:tagPrefs` events so the strip updates live when the
 *   user toggles filters in another part of the app (or the Sheet).
 */
const MegaMenuRecommended = ({ onNavigate }: { onNavigate: () => void }) => {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [hasPrefs, setHasPrefs] = useState(false);

  useEffect(() => {
    const recompute = () => {
      const prefs = loadTagPreferences();
      setHasPrefs(hasAnyPreferences(prefs));
      setRecs(recommendCategories(prefs, 4));
    };
    recompute();
    // Same-tab updates.
    window.addEventListener("pp:tagPrefs", recompute);
    // Cross-tab updates.
    window.addEventListener("storage", recompute);
    return () => {
      window.removeEventListener("pp:tagPrefs", recompute);
      window.removeEventListener("storage", recompute);
    };
  }, []);

  if (!hasPrefs || recs.length === 0) return null;

  return (
    <section
      aria-label="Recommended for you"
      className="mb-6 rounded-2xl border border-sage/30 bg-gradient-to-br from-sage-soft/40 via-sage-soft/20 to-transparent p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage text-sage-foreground">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-foreground leading-tight">
              Recommended for you
            </h3>
            <p className="text-[11px] text-header-muted leading-tight">
              Based on filters you've used before
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            clearTagPreferences();
          }}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-header-muted hover:bg-background hover:text-foreground transition-colors"
          aria-label="Clear recommendations"
        >
          <X className="h-3 w-3" />
          Reset
        </button>
      </div>

      <ul className="grid grid-cols-2 gap-2">
        {recs.map((r) => (
          <li key={r.node.slug}>
            <Link
              to={categoryHref(r.node.slug)}
              onClick={onNavigate}
              className="group flex items-center justify-between gap-3 rounded-xl border border-header-border/60 bg-background px-3 py-2.5 hover:border-sage hover:shadow-sm transition-all"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate group-hover:text-sage">
                  {r.node.name}
                </p>
                {r.matchedTags.length > 0 && (
                  <p className="text-[11px] text-header-muted truncate">
                    Matches: {r.matchedTags.slice(0, 3).join(" · ")}
                  </p>
                )}
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-header-muted transition-transform group-hover:translate-x-0.5 group-hover:text-sage" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MegaMenuRecommended;
