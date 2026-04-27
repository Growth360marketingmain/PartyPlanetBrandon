import { Link, useParams } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const BlogPost = () => {
  const { slug = "" } = useParams();
  const title = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  useDocumentMeta({ title: `${title} | Party Planet Blog`, jsonLd: { "@context": "https://schema.org", "@type": "Article", headline: title, author: { "@type": "Organization", name: "Party Planet" } } });
  return (
    <SiteLayout>
      <PageHero eyebrow="Article" title={title} breadcrumbs={[{ label: "Home", to: "/" }, { label: "Blog", to: "/blog" }, { label: title }]} />
      <article className="prose max-w-3xl text-[15px] text-foreground/80 leading-relaxed space-y-5">
        <p>This is a placeholder article body. Real content will render here from your CMS.</p>
        <p><Link to="/blog" className="underline">← Back to all posts</Link></p>
      </article>
    </SiteLayout>
  );
};
export default BlogPost;
