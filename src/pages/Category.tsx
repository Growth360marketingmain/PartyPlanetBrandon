import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PLPTemplate from "@/components/plp/PLPTemplate";
import EditorialHero from "@/components/sections/EditorialHero";
import SubcategoryRail from "@/components/category/SubcategoryRail";
import QuickShopChips from "@/components/category/QuickShopChips";
import TrustHighlights from "@/components/sections/TrustHighlights";
import EcoStorySection from "@/components/sections/EcoStorySection";
import CommunityCTA from "@/components/sections/CommunityCTA";
import ImageTextBlock from "@/components/sections/ImageTextBlock";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import {
  CATEGORIES,
  categoryHref,
  findCategory,
  getCategoryPath,
} from "@/config/categories";
import { getCategoryMeta } from "@/config/categoryMeta";
import { getProductsForCategory } from "@/lib/mockProducts";

const CategoryPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const node = findCategory(slug);

  // Hooks must be called before any conditional return.
  const products = useMemo(() => (node ? getProductsForCategory(node.slug) : []), [node]);

  if (typeof document !== "undefined" && node) {
    document.title = `${node.name} | Party Planet`;
    const desc = node.description ?? `Shop ${node.name} at Party Planet.`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", desc.slice(0, 160));
  }

  if (!node) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-background">
        <Header />
        <main className="mx-auto max-w-[1200px] px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Category not found</h1>
          <p className="mt-2 text-foreground/60">We couldn't find a category for "{slug}".</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background">
            Back to home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const trail = getCategoryPath(node.slug);
  const isTopLevel = trail.length === 1;
  const subs = node.children ?? [];
  const meta = getCategoryMeta(trail[0].slug);

  const breadcrumbs = [
    { label: "Home", to: "/" },
    ...trail.map((n, i) => ({
      label: n.name,
      to: i < trail.length - 1 ? categoryHref(n.slug) : undefined,
    })),
  ];

  const hero = isTopLevel ? (
    <EditorialHero
      variant="split"
      eyebrow={node.name}
      icon={meta.icon}
      title={node.name}
      description={node.description ?? meta.tagline}
      image={meta.image}
      accentHsl={meta.accent}
      breadcrumbs={breadcrumbs}
      productCount={products.length}
      actions={<QuickShopChips />}
    />
  ) : (
    <EditorialHero
      variant="minimal"
      eyebrow={trail.length > 1 ? trail[trail.length - 2].name : undefined}
      title={node.name}
      description={node.description}
      breadcrumbs={breadcrumbs}
      productCount={products.length}
    />
  );

  const topSections = subs.length > 0 ? (
    <SubcategoryRail parent={node} items={subs} accentHsl={meta.accent} />
  ) : null;

  const siblings =
    trail.length > 1
      ? (trail[trail.length - 2].children ?? []).filter((s) => s.slug !== node.slug)
      : CATEGORIES.filter((c) => c.slug !== node.slug).slice(0, 6);

  const bottomSections = (
    <>
      <TrustHighlights />
      {isTopLevel && (
        <ImageTextBlock
          eyebrow="Style guide"
          title={`Plan the perfect ${node.name.toLowerCase()} moment`}
          body={`From the first invite to the final send-off, our editors curate the ${node.name.toLowerCase()} essentials Fortune-500 brands trust.`}
          image={meta.image}
          cta={{ label: "Read the guide", to: "/blog" }}
          reverse
        />
      )}
      {isTopLevel && <EcoStorySection />}
      <RecentlyViewed />
      {siblings.length > 0 && (
        <section className="mt-16">
          <h2 className="text-lg font-bold text-foreground mb-4">Keep exploring</h2>
          <ul className="flex flex-wrap gap-2">
            {siblings.slice(0, 10).map((s) => (
              <li key={s.slug}>
                <Link
                  to={categoryHref(s.slug)}
                  className="inline-flex items-center rounded-full border border-header-border bg-card px-4 py-2 text-sm text-foreground hover:border-foreground/40 transition-colors"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <CommunityCTA />
    </>
  );

  const suggestions = (
    <>
      {["costumes", "balloons", "birthdays"].map((s) => {
        const c = findCategory(s);
        if (!c) return null;
        return (
          <Link
            key={s}
            to={categoryHref(s)}
            className="rounded-full border border-header-border bg-card px-4 py-2 text-sm hover:border-foreground/40"
          >
            {c.name}
          </Link>
        );
      })}
    </>
  );

  return (
    <PLPTemplate
      hero={hero}
      topSections={topSections}
      bottomSections={bottomSections}
      products={products}
      emptyState={{ categoryName: node.name, suggestions }}
      resetKey={node.slug}
    />
  );
};

export default CategoryPage;