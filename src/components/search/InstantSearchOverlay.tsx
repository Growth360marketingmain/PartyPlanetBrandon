import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight } from "lucide-react";
import { useProducts, useCategories } from "@/lib/woo";
import Stars from "@/components/shop/Stars";

export const InstantSearchOverlay = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const trimmed = query.trim();
  const { products, total } = useProducts({ search: trimmed, perPage: 6 });
  const popular = useProducts({ sort: "rating", perPage: 4 }).products;
  const categories = useCategories();

  // Reset and lock scroll while open.
  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full bg-background shadow-[0_24px_48px_-12px_rgba(0,0,0,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto w-full max-w-[1100px] px-4 py-5">
          <form onSubmit={submit} className="flex h-14 items-center gap-3 rounded-full border border-header-border bg-card px-5 focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/20">
            <Search className="h-5 w-5 shrink-0 text-foreground/55" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, categories, brands…"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-foreground/40 focus:outline-none"
            />
            {trimmed && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/50 hover:bg-sage-soft hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ml-1 hidden sm:inline-flex h-9 items-center rounded-full px-3 text-[12px] font-medium text-foreground/60 hover:bg-sage-soft hover:text-foreground"
            >
              Esc
            </button>
          </form>

          <div className="mt-5 grid gap-6 md:grid-cols-[200px_1fr]">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                {trimmed ? "Try a category" : "Popular categories"}
              </p>
              <ul className="flex flex-col gap-1">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      to={`/shop?category=${c.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[14px] text-foreground/80 hover:bg-sage-soft hover:text-foreground"
                    >
                      <span aria-hidden>{c.emoji}</span> {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                  {trimmed
                    ? products.length === 0
                      ? "No matches"
                      : `Top results · ${total}`
                    : "Popular right now"}
                </p>
                {trimmed && products.length > 0 && (
                  <Link
                    to={`/search?q=${encodeURIComponent(trimmed)}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-sage hover:underline"
                  >
                    See all <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>

              {(trimmed ? products : popular).length === 0 ? (
                <div className="rounded-[10px] bg-sage-soft/30 px-4 py-6 text-center text-[13px] text-foreground/70">
                  No products matched “{trimmed}”. Try a different keyword.
                </div>
              ) : (
                <ul className="divide-y divide-header-border rounded-[10px] bg-card ring-1 ring-header-border">
                  {(trimmed ? products : popular).map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/product/${p.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-3 px-3 py-2.5 hover:bg-sage-soft/40"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border">
                          <img src={p.images[0]} alt={p.name} className="h-full w-full object-contain p-1" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[14px] font-semibold text-foreground">{p.name}</p>
                          <Stars rating={p.rating} size={12} />
                        </div>
                        <span className="text-[14px] font-bold text-sage tabular-nums">
                          ${(p.salePrice ?? p.price).toFixed(2)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstantSearchOverlay;