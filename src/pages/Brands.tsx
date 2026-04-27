import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Sparkles } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import BrandLogoTile from "@/components/brand/BrandLogoTile";
import { Input } from "@/components/ui/input";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { BRANDS, ALL_BRAND_CATEGORIES, type Brand } from "@/config/brands";

const Brands = () => {
  useDocumentMeta({
    title: "Shop by Brand | Party Planet",
    description:
      "Browse our full directory of trusted party brands — from licensed costume houses to balloon legends.",
  });

  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRANDS.filter((b) => {
      const matchesQ = q
        ? b.name.toLowerCase().includes(q) || b.tagline.toLowerCase().includes(q)
        : true;
      const matchesC = active === "All" ? true : b.categories.includes(active);
      return matchesQ && matchesC;
    });
  }, [query, active]);

  const featured = BRANDS.filter((b) => b.featured);

  // Group A–Z
  const grouped = useMemo(() => {
    const map = new Map<string, Brand[]>();
    [...filtered]
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((b) => {
        const key = /^[A-Z]/.test(b.letter) ? b.letter : "#";
        const arr = map.get(key) ?? [];
        arr.push(b);
        map.set(key, arr);
      });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-sage-soft/40 via-background to-background px-6 py-12 sm:px-12 sm:py-16 mb-10">
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-sage/10 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-logo-yellow/10 blur-3xl" aria-hidden />
        <nav aria-label="Breadcrumb" className="relative mb-3 text-[12px] text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span className="mx-1">/</span>
          <span className="text-foreground font-medium">Brands</span>
        </nav>
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-background/80 backdrop-blur px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-sage">
          <Sparkles className="h-3 w-3" /> Curated brand directory
        </p>
        <h1 className="relative mt-3 text-3xl sm:text-5xl font-semibold text-foreground leading-tight max-w-2xl">
          Trusted brands behind every great party
        </h1>
        <p className="relative mt-3 text-[15px] sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
          From licensed costume houses to balloon legends — explore the makers we hand-pick to stock our shelves.
        </p>

        {/* Search */}
        <div className="relative mt-7 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brands"
            className="h-11 pl-10 bg-background/90 backdrop-blur"
          />
        </div>
      </section>

      {/* Featured strip */}
      {!query && active === "All" && (
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-xl sm:text-2xl font-semibold text-foreground">Featured brands</h2>
            <span className="text-[12px] text-muted-foreground">{featured.length} highlights</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map((b) => (
              <BrandLogoTile key={b.slug} brand={b} size="lg" />
            ))}
          </div>
        </section>
      )}

      {/* Category filter chips */}
      <section className="mb-6">
        <div className="flex flex-wrap gap-2">
          {(["All", ...ALL_BRAND_CATEGORIES]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActive(cat)}
              className={[
                "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
                active === cat
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-foreground hover:bg-muted/50",
              ].join(" ")}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* A–Z jump */}
      <nav aria-label="Jump to letter" className="mb-6 flex flex-wrap gap-1.5 border-y border-border py-3">
        {letters.map((l) => {
          const has = grouped.some(([k]) => k === l);
          return (
            <a
              key={l}
              href={has ? `#letter-${l}` : undefined}
              aria-disabled={!has}
              className={[
                "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition-colors",
                has
                  ? "text-foreground hover:bg-sage hover:text-sage-foreground"
                  : "text-muted-foreground/40 cursor-default",
              ].join(" ")}
            >
              {l}
            </a>
          );
        })}
      </nav>

      {/* Grouped grid */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-base font-medium text-foreground">No brands match your search.</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different keyword or category.</p>
        </div>
      ) : (
        grouped.map(([letter, brands]) => (
          <section key={letter} id={`letter-${letter}`} className="mb-10 scroll-mt-24">
            <div className="mb-3 flex items-baseline gap-3">
              <h2 className="text-3xl font-semibold text-foreground">{letter}</h2>
              <span className="text-[12px] text-muted-foreground">{brands.length} brand{brands.length === 1 ? "" : "s"}</span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {brands.map((b) => (
                <BrandLogoTile key={b.slug} brand={b} />
              ))}
            </div>
          </section>
        ))
      )}
    </SiteLayout>
  );
};

export default Brands;
