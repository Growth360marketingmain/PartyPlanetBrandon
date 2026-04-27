import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Award, ChevronRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PLPTemplate from "@/components/plp/PLPTemplate";
import BrandLogoTile from "@/components/brand/BrandLogoTile";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { getBrandBySlug, BRANDS } from "@/config/brands";
import { getAllMockProducts } from "@/lib/mockProducts";

const Brand = () => {
  const { slug = "" } = useParams();
  const brand = getBrandBySlug(slug);

  useDocumentMeta({
    title: brand ? `${brand.name} | Party Planet` : "Brand | Party Planet",
    description: brand?.description ?? "Shop the full collection.",
  });

  const allProducts = useMemo(() => getAllMockProducts(), []);
  const products = useMemo(
    () =>
      brand
        ? allProducts.filter(
            (p) => p.brand.toLowerCase() === brand.name.toLowerCase()
          )
        : [],
    [allProducts, brand]
  );

  const relatedBrands = useMemo(() => {
    if (!brand) return [];
    return BRANDS.filter(
      (b) =>
        b.slug !== brand.slug &&
        b.categories.some((c) => brand.categories.includes(c))
    ).slice(0, 4);
  }, [brand]);

  if (!brand) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-md text-center py-16">
          <h1 className="text-2xl font-semibold text-foreground">Brand not found</h1>
          <p className="mt-2 text-muted-foreground">We couldn't find that brand.</p>
          <Button asChild className="mt-6"><Link to="/brands">All brands</Link></Button>
        </div>
      </SiteLayout>
    );
  }

  const hero = (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-card mb-8">
      <div className={`relative bg-gradient-to-br ${brand.accent} px-6 py-10 sm:px-12 sm:py-14 text-white`}>
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <nav aria-label="Breadcrumb" className="relative mb-4 flex flex-wrap items-center gap-1 text-[12px] text-white/80">
          <Link to="/" className="hover:text-white">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/brands" className="hover:text-white">Brands</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-white">{brand.name}</span>
        </nav>
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_280px]">
          <div>
            {brand.exclusive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]">
                <Sparkles className="h-3 w-3" /> Exclusive to Party Planet
              </span>
            )}
            <h1 className="mt-3 text-4xl sm:text-6xl font-bold leading-tight tracking-tight">
              {brand.name}
            </h1>
            <p className="mt-3 text-lg sm:text-xl text-white/90 max-w-xl leading-snug">
              {brand.tagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {brand.categories.map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-white/15 backdrop-blur px-3 py-1 text-[12px] font-medium"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
          {/* Monogram tile */}
          <div className="hidden lg:flex aspect-square w-full items-center justify-center rounded-3xl bg-white/15 backdrop-blur border border-white/20">
            <span
              className="text-[120px] font-extrabold tracking-tight"
              style={{ textShadow: "3px 3px 0 rgba(0,0,0,0.18)" }}
            >
              {brand.monogram}
            </span>
          </div>
        </div>
      </div>
    </section>
  );

  const storySection = (
    <section className="my-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-3xl border border-border bg-card p-7 sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sage">
          About the brand
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-foreground leading-tight">
          The story behind {brand.name}
        </h2>
        <div className="mt-5 space-y-4 text-[15px] text-muted-foreground leading-relaxed">
          {brand.story.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
      <div className="grid gap-3 content-start">
        <ValueCard
          icon={Award}
          title="Hand-picked by our buyers"
          desc="Every brand we stock is vetted for quality, safety, and value."
        />
        <ValueCard
          icon={ShieldCheck}
          title="Authentic & officially licensed"
          desc="Sourced direct — never grey-market knock-offs."
        />
        <ValueCard
          icon={Truck}
          title="Free shipping over $50"
          desc="Same-day pickup at all 12 store locations."
        />
      </div>
    </section>
  );

  const relatedSection = relatedBrands.length > 0 && (
    <section className="my-12">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">
            Brands you might also love
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            More makers in the same categories as {brand.name}.
          </p>
        </div>
        <Link to="/brands" className="hidden sm:inline-flex items-center gap-1 text-[13px] font-semibold text-foreground hover:text-sage">
          All brands <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {relatedBrands.map((b) => (
          <BrandLogoTile key={b.slug} brand={b} />
        ))}
      </div>
    </section>
  );

  return (
    <PLPTemplate
      hero={hero}
      topSections={null}
      bottomSections={
        <>
          {storySection}
          {relatedSection}
        </>
      }
      products={products}
      showFilters={products.length > 6}
      resetKey={brand.slug}
      emptyState={{
        categoryName: brand.name,
        suggestions: (
          <p className="text-sm text-muted-foreground">
            Products from {brand.name} will appear here as soon as they're in stock.
          </p>
        ),
      }}
    />
  );
};

const ValueCard = ({
  icon: Icon,
  title,
  desc,
}: {
  icon: typeof Award;
  title: string;
  desc: string;
}) => (
  <div className="rounded-2xl border border-border bg-card p-5">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft/40 text-sage">
      <Icon className="h-5 w-5" />
    </div>
    <h3 className="mt-3 text-[14px] font-semibold text-foreground">{title}</h3>
    <p className="mt-1 text-[13px] text-muted-foreground leading-snug">{desc}</p>
  </div>
);

export default Brand;
