import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingSection from "@/components/landing/LandingSection";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Do you deliver balloons in Tampa?",
    a: "Yes. We deliver balloon bouquets and decor from our Brandon store to Tampa Bay area neighborhoods. Delivery zones and rates are shown on our delivery page, and you choose a delivery date and time window at checkout.",
  },
  {
    q: "How much does balloon delivery cost?",
    a: "Delivery is priced by distance from 939 Oakfield Dr in Brandon. The exact rate for your address is calculated automatically at checkout before you pay.",
  },
  {
    q: "Can you deliver balloons the same day?",
    a: "Often yes, depending on how full the day's schedule is. Place your order early and pick the earliest available window, or call the store to confirm.",
  },
  {
    q: "Can you deliver to an office, hospital or school?",
    a: "We can deliver to businesses and most public locations, but many hospitals and schools have their own rules about balloon deliveries and latex. Check with them first and add any instructions in the order notes.",
  },
  {
    q: "What if nobody is home?",
    a: "Add instructions at checkout — many customers ask us to leave bouquets in a covered porch area. Balloons left in direct sun or heat won't last, so a shaded spot matters.",
  },
];

const BalloonDeliveryTampa = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Balloon Delivery in Tampa & Brandon, FL | Party Planet Brandon"
      description="Helium balloon bouquet delivery from Brandon to Tampa Bay. Pick your delivery date and time window at checkout, or collect in store at 939 Oakfield Dr."
      path="/balloon-delivery-tampa"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Balloon Delivery",
          serviceType: "Helium balloon bouquet delivery",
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
          areaServed: [
            { "@type": "City", name: "Tampa" },
            { "@type": "City", name: "Brandon" },
            { "@type": "City", name: "Riverview" },
            { "@type": "City", name: "Valrico" },
            { "@type": "City", name: "Seffner" },
            { "@type": "City", name: "Lithia" },
          ],
          url: "https://partyplanetbrandon.com/balloon-delivery-tampa",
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
              name: "Balloon Delivery in Tampa",
              item: "https://partyplanetbrandon.com/balloon-delivery-tampa",
            },
          ],
        },
      ]}
    />
    <Header />
    <main>
      <article className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Balloon Delivery in Tampa" }]}
        />

        <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
          Balloon Delivery in Tampa &amp; Brandon, FL
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
          Send a helium balloon bouquet anywhere around Tampa Bay. We build every
          bouquet fresh at our Brandon store, inflate it the morning of delivery,
          and bring it to the door in your chosen time window — birthdays,
          congratulations, get well, anniversaries and new babies.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/shop/balloons/bouquets"
            className="rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Order a bouquet
          </Link>
          <Link
            to="/delivery"
            className="rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold text-foreground hover:bg-muted"
          >
            Delivery zones &amp; rates
          </Link>
        </div>

        <LandingSection title="How it works">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Pick a ready-made bouquet or build your own in your colors.</li>
            <li>Choose delivery at checkout and enter the recipient's address.</li>
            <li>Your delivery rate is calculated from the address automatically.</li>
            <li>Pick a delivery date and time window, and add a gift message.</li>
            <li>We inflate fresh that morning and deliver in your window.</li>
          </ol>
        </LandingSection>

        <LandingSection title="Where we deliver">
          <p>
            Brandon, Valrico, Riverview, Seffner, Lithia, Apollo Beach, Tampa and
            surrounding Hillsborough County neighborhoods. Coverage and rates by
            distance are listed on our{" "}
            <Link to="/delivery" className="text-primary underline underline-offset-2">delivery page</Link>.
            Prefer to collect? In-store pickup at 939 Oakfield Dr is always free.
          </p>
        </LandingSection>

        <LandingSection title="Making them last">
          <p>
            Foil balloons hold up for days; latex is best enjoyed the same day in
            Florida heat. See our{" "}
            <Link to="/guides/how-long-do-helium-balloons-last" className="text-primary underline underline-offset-2">
              helium float time guide
            </Link>{" "}
            and preview shades on the{" "}
            <Link to="/color-chart" className="text-primary underline underline-offset-2">color chart</Link>{" "}
            before ordering.
          </p>
        </LandingSection>

        <LandingFaq items={FAQS} />

        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep exploring</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
            <li><Link to="/balloon-bouquets-tampa" className="text-primary underline underline-offset-2">Balloon bouquets in Brandon &amp; Tampa</Link></li>
            <li><Link to="/balloon-decor-arches-columns" className="text-primary underline underline-offset-2">Balloon arches, columns &amp; event decor</Link></li>
            <li><Link to="/helium-balloon-filling-brandon" className="text-primary underline underline-offset-2">Helium balloon filling in Brandon</Link></li>
            <li><Link to="/party-store-brandon-fl" className="text-primary underline underline-offset-2">Our party store in Brandon, FL</Link></li>
          </ul>
        </div>
      </article>
    </main>
    <Footer />
  </div>
);

export default BalloonDeliveryTampa;
