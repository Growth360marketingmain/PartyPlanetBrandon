import { useEffect } from "react";

type Meta = {
  title?: string;
  description?: string;
  canonical?: string;
  image?: string;
  /** Optional JSON-LD object(s) injected as <script type="application/ld+json"> */
  jsonLd?: object | object[];
};

const upsertMeta = (selector: string, attrs: Record<string, string>) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
  return el;
};

const upsertLink = (rel: string, href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
  return el;
};

/**
 * Lightweight per-route head manager.
 * Sets <title>, meta description, canonical, OG tags, and optional JSON-LD.
 */
export const useDocumentMeta = ({ title, description, canonical, image, jsonLd }: Meta) => {
  useEffect(() => {
    if (title) document.title = title;

    if (description) {
      upsertMeta('meta[name="description"]', { name: "description", content: description });
      upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    }
    if (title) {
      upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
      upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    }
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: "website" });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });

    if (image) {
      upsertMeta('meta[property="og:image"]', { property: "og:image", content: image });
      upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });
    }

    const href = canonical ?? (typeof window !== "undefined" ? window.location.href : "");
    if (href) upsertLink("canonical", href);

    // JSON-LD
    const existing = document.head.querySelectorAll('script[data-managed-jsonld="true"]');
    existing.forEach((s) => s.remove());
    if (jsonLd) {
      const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      items.forEach((obj) => {
        const s = document.createElement("script");
        s.type = "application/ld+json";
        s.dataset.managedJsonld = "true";
        s.textContent = JSON.stringify(obj);
        document.head.appendChild(s);
      });
    }
  }, [title, description, canonical, image, JSON.stringify(jsonLd ?? null)]);
};
