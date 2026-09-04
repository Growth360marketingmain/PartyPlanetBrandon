import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingSection from "@/components/landing/LandingSection";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Can you fill balloons I bought somewhere else?",
    a: "Bring them in and we'll take a look. We inflate most standard latex and foil balloons in store; damaged, oversized, or unusual balloons are handled case by case.",
  },
  {
    q: "How much does helium filling cost?",
    a: "Inflation is charged separately from the balloon itself and depends on size. On foil balloon product pages you can add inflation at checkout — Standard $1.50, Super $3.50, Jumbo $5.00, and Jumbo Plus $7.00.",
  },
  {
    q: "Do inflated balloons ship?",
    a: "No. Inflated balloons are in-store pickup only. Non-inflated balloons can be shipped or picked up.",
  },
  {
    q: "How long will helium balloons float?",
    a: "Foil balloons commonly float for several days up to a couple of weeks. Latex floats roughly 12–24 hours, or several days with a Hi-Float treatment. Heat, sun, and hot cars shorten float time.",
  },
  {
    q: "Do I need an appointment?",
    a: "No appointment needed — walk in during store hours. For large orders, ordering online ahead of time means your balloons are ready when you arrive.",
  },
];

const HeliumBalloonFilling = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Helium Balloon Filling in Brandon, FL | Party Planet Brandon"
      description="Walk-in helium balloon filling in Brandon, FL. We inflate latex and foil balloons in store at 939 Oakfield Dr — pricing by size, no appointment needed."
      path="/helium-balloon-filling-brandon"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Helium Balloon Filling",
          serviceType: "In-store helium balloon inflation",
          url: "https://partyplanetbrandon.com/helium-balloon-filling-brandon",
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
              name: "Helium Balloon Filling in Brandon",
              item: "https://partyplanetbrandon.com/helium-balloon-filling-brandon",
            },
          ],
        },
      ]}
    />
    <Header />
    <main>
      <article className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Helium Balloon Filling in Brandon" }]} />

        <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
          Helium Balloon Filling in Brandon, FL
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
          Need balloons filled today? Party Planet Brandon inflates latex and
          foil balloons in store at 939 Oakfield Dr, Brandon, FL 33511 — walk in
          during store hours, no appointment required. Buy your balloons here or
          bring your own and we'll fill them for you.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/shop/balloons"
            className="rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Shop balloons
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold text-foreground hover:bg-muted"
          >
            Store hours &amp; directions
          </Link>
        </div>

        <LandingSection title="Inflation pricing by balloon size">
          <ul className="list-disc space-y-2 pl-5">
            <li>Standard foil — $1.50</li>
            <li>Super shape — $3.50</li>
            <li>Jumbo — $5.00</li>
            <li>Jumbo Plus — $7.00</li>
          </ul>
          <p className="mt-2">
            Add inflation on any{" "}
            <Link to="/shop/mylar-balloons" className="text-primary underline underline-offset-2">foil / mylar balloon</Link>{" "}
            page before checkout. Inflated balloons are local pickup only;
            non-inflated balloons can ship.
          </p>
        </LandingSection>

        <LandingSection title="Latex balloons and helium">
          <p>
            Helium is charged in addition to the price of a balloon bag —
            professional-grade latex bags are sold by the bag, uninflated. If you
            want them filled, add inflation in store or order a finished{" "}
            <Link to="/shop/balloon-bouquets" className="text-primary underline underline-offset-2">balloon bouquet</Link>{" "}
            instead. Balloon weights on bulk latex, dozen, and half-dozen deals
            are sold separately.
          </p>
        </LandingSection>

        <LandingSection title="Visit us">
          <p>
            939 Oakfield Dr, Brandon, FL 33511. Open Monday–Saturday 10 AM–7 PM
            and Sunday 11 AM–4 PM. We serve Brandon, Riverview, Valrico, Seffner,
            Lithia, and greater Tampa.
          </p>
        </LandingSection>

        <LandingFaq items={FAQS} />

        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep exploring</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
            <li><Link to="/balloon-bouquets-tampa" className="text-primary underline underline-offset-2">Balloon bouquets in Brandon &amp; Tampa</Link></li>
            <li><Link to="/balloon-decor-arches-columns" className="text-primary underline underline-offset-2">Balloon arches, columns &amp; event decor</Link></li>
            <li><Link to="/color-chart" className="text-primary underline underline-offset-2">Balloon color chart</Link></li>
            <li><Link to="/faqs" className="text-primary underline underline-offset-2">FAQs</Link></li>
          </ul>
        </div>
      </article>
    </main>
    <Footer />
  </div>
);

export default HeliumBalloonFilling;
