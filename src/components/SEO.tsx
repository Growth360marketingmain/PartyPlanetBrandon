import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://partyplanetbrandon.com";

interface SEOProps {
  title?: string;
  description?: string;
  /** Override the canonical path (defaults to the current pathname). */
  path?: string;
  /** Absolute (or site-relative) image URL used for social previews. */
  image?: string | null;
  /** og:type — "website" for hubs, "product" for PDPs, "article" for guides. */
  type?: string;
  /** Set true to keep a page out of search results. */
  noindex?: boolean;
  /** One or more JSON-LD schema objects to inject into <head>. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const absolute = (url?: string | null) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

/**
 * Per-route <head> tags. Emits a self-referencing canonical + og:url so
 * search engines don't treat category / product / info pages as duplicates
 * of the homepage.
 */
const SEO = ({ title, description, path, image, type = "website", noindex, jsonLd }: SEOProps) => {
  const location = useLocation();
  const routePath = path ?? location.pathname ?? "/";
  const url = `${SITE_URL}${routePath === "/" ? "/" : routePath.replace(/\/$/, "")}`;
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  const img = absolute(image);
  return (
    <Helmet>
      {title && <title>{title}</title>}
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Party Planet Brandon" />
      {title && <meta property="og:title" content={title} />}
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={type} />
      <meta name="twitter:card" content="summary_large_image" />
      {title && <meta name="twitter:title" content={title} />}
      {description && <meta name="twitter:description" content={description} />}
      {img && <meta property="og:image" content={img} />}
      {img && <meta name="twitter:image" content={img} />}
      {noindex && <meta name="robots" content="noindex, follow" />}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEO;
