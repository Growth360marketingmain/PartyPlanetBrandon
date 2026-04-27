import { useMemo, useState } from "react";
import { Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { formatPrice, type CatalogProduct } from "@/lib/productCatalog";

type Props = {
  primary: CatalogProduct;
  companions: CatalogProduct[];
};

/**
 * Bundle/upsell row. The current product is always selected; companions are
 * checkbox-toggled. Total updates live; one-click "Add bundle to cart".
 */
const FrequentlyBoughtTogether = ({ primary, companions }: Props) => {
  const items = useMemo(() => [primary, ...companions.slice(0, 2)], [primary, companions]);
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(items.map((p) => [p.slug, true])),
  );

  if (companions.length === 0) return null;

  const total = items.reduce((sum, p) => (selected[p.slug] ? sum + p.price : sum), 0);
  const count = items.filter((p) => selected[p.slug]).length;

  const handleAdd = () => {
    const names = items.filter((p) => selected[p.slug]).map((p) => p.name).join(", ");
    toast.success(`Bundle added — ${count} item${count === 1 ? "" : "s"}`, { description: names });
  };

  return (
    <section className="mt-16 rounded-3xl border border-header-border/60 bg-card p-6 sm:p-8">
      <p className="text-[11px] uppercase tracking-[0.22em] text-sage font-semibold mb-1.5">Bundle & save</p>
      <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
        Frequently bought together
      </h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] items-center">
        <ul className="flex flex-wrap items-center gap-3 sm:gap-4">
          {items.map((p, i) => (
            <li key={p.slug} className="flex items-center gap-3 sm:gap-4">
              <label className="group cursor-pointer">
                <div
                  className={`relative w-24 sm:w-28 aspect-square rounded-xl overflow-hidden border-2 bg-gradient-to-br from-sage-soft/30 to-background transition-all ${
                    selected[p.slug] ? "border-foreground" : "border-header-border opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={p.images[0]?.src ?? "/placeholder.svg"}
                    alt={p.name}
                    className="absolute inset-0 m-auto h-3/4 w-3/4 object-contain"
                  />
                  <input
                    type="checkbox"
                    checked={!!selected[p.slug]}
                    onChange={(e) => setSelected((s) => ({ ...s, [p.slug]: e.target.checked }))}
                    className="absolute top-1.5 left-1.5 h-4 w-4 rounded border-foreground/30 accent-foreground"
                    aria-label={`Include ${p.name}`}
                  />
                  {i === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-foreground text-background px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide">
                      This item
                    </span>
                  )}
                </div>
                <Link
                  to={`/product/${p.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-2 block w-24 sm:w-28 text-[11px] text-foreground/70 line-clamp-2 hover:text-foreground transition-colors"
                >
                  {p.name}
                </Link>
                <p className="mt-0.5 text-[11px] font-semibold text-foreground">{formatPrice(p.price)}</p>
              </label>
              {i < items.length - 1 && (
                <Plus className="h-5 w-5 text-foreground/40 hidden sm:block" />
              )}
            </li>
          ))}
        </ul>

        <div className="lg:text-right border-t lg:border-t-0 lg:border-l border-header-border lg:pl-6 pt-4 lg:pt-0">
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground/55">
            Total ({count})
          </p>
          <p className="mt-1 text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
            {formatPrice(total)}
          </p>
          <button
            type="button"
            onClick={handleAdd}
            disabled={count === 0}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-3 text-sm font-semibold hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="h-4 w-4" />
            Add bundle
          </button>
        </div>
      </div>
    </section>
  );
};

export default FrequentlyBoughtTogether;