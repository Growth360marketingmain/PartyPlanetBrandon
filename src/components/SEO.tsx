import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://partyplanetbrandon.lovable.app";

interface SEOProps {
  title?: string;
  description?: string;
  /** Override the canonical path (defaults to the current pathname). */
  path?: string;
  /** One or more JSON-LD schema objects to inject into <head>. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Per-route <head> tags. Emits a self-referencing canonical + og:url so
 * search engines don't treat category / product / info pages as duplicates
 * of the homepage.
 */
const SEO = ({ title, description, path, jsonLd }: SEOProps) => {
  const location = useLocation();
  const routePath = path ?? location.pathname ?? "/";
  const url = `${SITE_URL}${routePath === "/" ? "/" : routePath.replace(/\/$/, "")}`;
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  return (
    <Helmet>
      {title && <title>{title}</title>}
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      {title && <meta property="og:title" content={title} />}
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      {title && <meta name="twitter:title" content={title} />}
      {description && <meta name="twitter:description" content={description} />}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEO;