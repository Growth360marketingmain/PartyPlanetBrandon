import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingSection from "@/components/landing/LandingSection";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Do you build balloon arches and garlands?",
    a: "Yes. We design balloon arches, organic garlands, columns, and centerpieces for birthdays, showers, graduations, grand openings, and corporate events. Contact the store with your date, colors, and venue and we'll plan it with you.",
  },
  {
    q: "How far in advance should I book decor?",
    a: "The earlier the better, especially for weekends and holiday weeks. Reach out as soon as you have a date so we can reserve the colors and sizes you want.",
  },
  {
    q: "Can I do it myself?",
    a: "Absolutely. We stock garland strip, balloon glue dots, ribbon, weights, pumps, and every color of latex and foil so you can build your own setup. Our DIY bouquet guide is a good place to start.",
  },
  {
    q: "Do you deliver and set up?",
    a: "Local delivery is available around Tampa Bay from our Brandon store. Installed decor is arranged directly with the store so we can confirm timing and venue access.",
  },
];

const BalloonDecor = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Balloon Arches, Columns & Event Decor | Party Planet Brandon"
      description="Custom balloon arches, garlands, columns and centerpieces from Party Planet Brandon, FL. Event balloon decor for birthdays, showers, graduations and businesses around Tampa Bay."
      path="/balloon-decor-arches-columns"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Balloon Decor, Arches and Columns",
          serviceType: "Event balloon decoration",
          url: "https://partyplanetbrandon.com/balloon-decor-arches-columns",
          areaServed: [
            { "@type": "City", name: "Brandon" },
            { "@type": "City", name: "Tampa" },
            { "@type": "City", name: "Riverview" },
            { "@type": "City", name: "Valrico" },
          ],
          provider: {
            "@type": "LocalBusiness",
            name: "Party Planet Brandon",
            telephone: "+1-813-324-7325",
            url: "https://partyplanetbrandon.com",
            address: {
              "@type": "PostalAddress",
              streetAddress: "939 Oakfield Dr",
              addressLocality: "Brandon",
              addressRegion: "FL",
              postalCode: "33511",
              addressCountry: "US",
            },
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://partyplanetbrandon.com/" },
            {
              "@type": "ListItem",
              position: 2,
              name: "Balloon Arches, Columns & Event Decor",
              item: "https://partyplanetbrandon.com/balloon-decor-arches-columns",
            },
          ],
        },
      ]}
    />
    <Header />
    <main>
      <article className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Balloon Arches, Columns & Event Decor" }]} />

        <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
          Balloon Arches, Columns &amp; Event Decor in Brandon, FL
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
          Big moments deserve a backdrop. Party Planet Brandon designs balloon
          arches, organic garlands, columns, and table centerpieces in your exact
          colors — for birthdays, baby showers, quinceañeras, graduations, grand
          openings, and corporate events across Tampa Bay.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/contact"
            className="rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Plan your decor
          </Link>
          <Link
            to="/balloon-book"
            className="rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold text-foreground hover:bg-muted"
          >
            See past builds
          </Link>
        </div>

        <LandingSection title="What we build">
          <ul className="list-disc space-y-2 pl-5">
            <li><b>Organic garlands</b> — mixed sizes and colors along an entrance, backdrop, or dessert table.</li>
            <li><b>Arches</b> — classic or half arches framing a stage, doorway, or photo spot.</li>
            <li><b>Columns</b> — paired towers that instantly dress up an entryway.</li>
            <li><b>Centerpieces</b> — weighted table bouquets that match the larger setup.</li>
            <li><b>Character &amp; theme accents</b> — pulled from our{" "}
              <Link to="/shop/themes-occasions" className="text-primary underline underline-offset-2">themes &amp; occasions</Link>{" "}
              catalog.
            </li>
          </ul>
        </LandingSection>

        <LandingSection title="Prefer to build it yourself?">
          <p>
            We stock everything a DIY setup needs — every shade of latex, foil
            accents, garland strip, glue dots, ribbon, weights, and pumps. Start
            with our{" "}
            <Link to="/guides/how-to-make-balloon-bouquets" className="text-primary underline underline-offset-2">
              balloon bouquet guide
            </Link>{" "}
            and the{" "}
            <Link to="/color-chart" className="text-primary underline underline-offset-2">color chart</Link>, then shop{" "}
            <Link to="/shop/balloons" className="text-primary underline underline-offset-2">all balloons</Link>.
          </p>
        </LandingSection>

        <LandingSection title="Pickup, delivery, and service area">
          <p>
            Our store is at 939 Oakfield Dr, Brandon, FL 33511, open Monday–Saturday
            10 AM–7 PM and Sunday 11 AM–4 PM. Local delivery is available around
            Brandon, Riverview, Valrico, Seffner, Lithia, and Tampa — see the{" "}
            <Link to="/delivery" className="text-primary underline underline-offset-2">delivery page</Link>{" "}
            for zones and rates.
          </p>
        </LandingSection>

        <LandingFaq items={FAQS} />

        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep exploring</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
            <li><Link to="/balloon-bouquets-tampa" className="text-primary underline underline-offset-2">Balloon bouquets in Brandon &amp; Tampa</Link></li>
            <li><Link to="/helium-balloon-filling-brandon" className="text-primary underline underline-offset-2">Helium balloon filling in Brandon</Link></li>
            <li><Link to="/balloon-menu" className="text-primary underline underline-offset-2">Balloon menu &amp; packages</Link></li>
          </ul>
        </div>
      </article>
    </main>
    <Footer />
  </div>
);

export default BalloonDecor;
