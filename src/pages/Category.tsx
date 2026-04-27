import { Link, useParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  CATEGORIES,
  categoryHref,
  findCategory,
  getCategoryPath,
} from "@/config/categories";

/**
 * Reusable landing page for any category in the tree.
 *
 * Renders:
 *  - Breadcrumbs (root → ... → current)
 *  - Title + description
 *  - Sub-category tiles (if any)
 *  - Product grid placeholder (ready for real products)
 *
 * Setting <title> and <meta description> here gives every category page
 * its own SEO surface as products are added.
 */
const CategoryPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const node = findCategory(slug);

  // Set the document title for SEO once we know the category.
  if (typeof document !== "undefined" && node) {
    document.title = `${node.name} | Party Planet`;
    const desc =
      node.description ?? `Shop ${node.name} at Party Planet.`;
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
          <h1 className="text-2xl font-bold text-foreground">
            Category not found
          </h1>
          <p className="mt-2 text-header-muted">
            We couldn't find a category for "{slug}".
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-sage-foreground"
          >
            Back to home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const trail = getCategoryPath(node.slug);
  const subs = node.children ?? [];
  const siblings =
    trail.length > 1
      ? (trail[trail.length - 2].children ?? []).filter((s) => s.slug !== node.slug)
      : CATEGORIES.filter((c) => c.slug !== node.slug).slice(0, 6);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-10">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1 text-sm text-header-muted"
        >
          <Link to="/" className="hover:text-sage">Home</Link>
          {trail.map((n, i) => (
            <span key={n.slug} className="flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5" />
              {i === trail.length - 1 ? (
                <span className="font-medium text-foreground">{n.name}</span>
              ) : (
                <Link to={categoryHref(n.slug)} className="hover:text-sage">
                  {n.name}
                </Link>
              )}
            </span>
          ))}
        </nav>

        {/* Header */}
        <header className="mt-4 md:mt-6">
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">
            {node.name}
          </h1>
          {node.description && (
            <p className="mt-2 max-w-2xl text-base text-header-muted">
              {node.description}
            </p>
          )}
        </header>

        {/* Sub-category tiles */}
        {subs.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-foreground mb-4">
              Browse {node.name}
            </h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
              {subs.map((sub) => (
                <li key={sub.slug}>
                  <Link
                    to={categoryHref(sub.slug)}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-header-border bg-card p-4 hover:border-sage hover:shadow-md transition-all"
                  >
                    <span className="text-sm font-semibold text-foreground group-hover:text-sage">
                      {sub.name}
                    </span>
                    {sub.children && sub.children.length > 0 && (
                      <span className="mt-2 text-xs text-header-muted">
                        {sub.children.length} sub-categories
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Product grid placeholder */}
        <section className="mt-10">
          <h2 className="text-lg font-bold text-foreground mb-4">Products</h2>
          <div className="rounded-2xl border-2 border-dashed border-header-border bg-card/40 p-10 text-center">
            <p className="text-header-muted">
              Products in <span className="font-semibold text-foreground">{node.name}</span> will appear here.
            </p>
            <p className="mt-1 text-xs text-header-muted">
              Slug: <code className="rounded bg-muted px-1.5 py-0.5">{node.slug}</code>
            </p>
          </div>
        </section>

        {/* Related categories */}
        {siblings.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-foreground mb-4">
              You might also like
            </h2>
            <ul className="flex flex-wrap gap-2">
              {siblings.slice(0, 8).map((s) => (
                <li key={s.slug}>
                  <Link
                    to={categoryHref(s.slug)}
                    className="inline-flex items-center rounded-full border border-header-border bg-card px-4 py-2 text-sm text-foreground hover:border-sage hover:text-sage transition-colors"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;