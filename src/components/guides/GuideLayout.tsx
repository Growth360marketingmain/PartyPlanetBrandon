import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";
import { GUIDES, guideHref, otherGuides } from "@/lib/guides";

const SITE = "https://partyplanetbrandon.com";

type GuideLayoutProps = {
  slug: string;
  /** Page <h1>. */
  heading: string;
  /** <title> tag; falls back to the heading. */
  metaTitle?: string;
  metaDescription: string;
  /** Intro paragraph rendered under the heading. */
  intro: ReactNode;
  faqs?: LandingFaqItem[];
  /** Extra JSON-LD (HowTo, ItemList, ...) merged with Article + Breadcrumb. */
  extraJsonLd?: Record<string, unknown>[];
  children: ReactNode;
};

/**
 * Shared shell for every /guides/* article: canonical head tags, Article +
 * BreadcrumbList (+ FAQPage) schema, and a "keep reading" block so guides
 * link to each other and back into the shop.
 */
const GuideLayout = ({
  slug,
  heading,
  metaTitle,
  metaDescription,
  intro,
  faqs,
  extraJsonLd = [],
  children,
}: GuideLayoutProps) => {
  const url = `${SITE}${guideHref(slug)}`;
  const entry = GUIDES.find((g) => g.slug === slug);

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: heading,
      description: metaDescription,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "Party Planet Brandon" },
      publisher: {
        "@type": "Organization",
        name: "Party Planet Brandon",
        url: SITE,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/guides` },
        { "@type": "ListItem", position: 3, name: heading, item: url },
      ],
    },
    ...extraJsonLd,
  ];

  if (faqs?.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title={metaTitle ?? `${heading} | Party Planet Brandon`}
        description={metaDescription}
        path={guideHref(slug)}
        type="article"
        jsonLd={jsonLd}
      />
      <Header />
      <main>
        <article className="mx-auto w-full max-w-[820px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Guides", href: "/guides" },
              { label: entry?.title ?? heading },
            ]}
          />

          <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
            {heading}
          </h1>
          <div className="mt-3 text-[15px] leading-relaxed text-foreground/75">{intro}</div>

          {children}

          {faqs?.length ? <LandingFaq items={faqs} /> : null}

          <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep reading</h2>
            <ul className="mt-3 space-y-2 text-[15px] text-foreground/80">
              {otherGuides(slug).map((g) => (
                <li key={g.slug}>
                  <Link
                    to={guideHref(g.slug)}
                    className="text-primary underline underline-offset-2"
                  >
                    {g.title}
                  </Link>
                  <span className="text-foreground/60"> — {g.blurb}</span>
                </li>
              ))}
              <li>
                <Link to="/guides" className="text-primary underline underline-offset-2">
                  All party planning guides
                </Link>
              </li>
            </ul>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default GuideLayout;
