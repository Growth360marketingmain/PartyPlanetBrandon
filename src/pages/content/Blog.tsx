import { Link } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const POSTS = [
  { slug: "halloween-2026-trends", title: "Halloween 2026: 7 costume trends we're seeing", excerpt: "From horror revival to nostalgic 90s.", date: "Apr 22, 2026" },
  { slug: "ultimate-balloon-guide", title: "The ultimate balloon bouquet guide", excerpt: "Sizing, weights, helium math, styling tips.", date: "Apr 10, 2026" },
  { slug: "kids-birthday-on-a-budget", title: "Kids' birthday party on a budget — under $75", excerpt: "Decor, favors, snacks. A complete plan.", date: "Mar 30, 2026" },
];
const Blog = () => {
  useDocumentMeta({ title: "The Party Planet Blog" });
  return (
    <SiteLayout>
      <PageHero eyebrow="The blog" title="Ideas, trends, and how-tos" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Blog" }]} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {POSTS.map((p) => (
          <Link key={p.slug} to={`/blog/${p.slug}`} className="group rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-shadow">
            <div className="aspect-[16/10] bg-muted" />
            <div className="p-5">
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{p.date}</p>
              <h2 className="mt-2 text-[16px] font-semibold text-foreground group-hover:text-sage transition-colors">{p.title}</h2>
              <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </SiteLayout>
  );
};
export default Blog;
