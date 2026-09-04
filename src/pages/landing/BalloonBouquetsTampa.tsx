import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingSection from "@/components/landing/LandingSection";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Do you deliver balloon bouquets around Tampa?",
    a: "Yes. We deliver locally from our Brandon store to surrounding Tampa Bay neighborhoods, and you can always pick up in store at 939 Oakfield Dr. Delivery zones and rates are listed on our delivery page, and you choose your date and time window at checkout.",
  },
  {
    q: "Can I order a balloon bouquet for the same day?",
    a: "Same-day pickup is often possible depending on how busy the day is. Order online and pick the earliest available pickup time at checkout, or call the store so we can confirm before you drive over.",
  },
  {
    q: "How long do helium balloon bouquets last?",
    a: "Foil (mylar) balloons typically float for several days to a couple of weeks. Latex balloons usually float about 12–24 hours, or several days when treated with Hi-Float. Heat and direct sun shorten float time, so keep bouquets indoors and out of hot cars.",
  },
  {
    q: "Can you match my party colors?",
    a: "Yes. Every custom bouquet is built to your palette. Preview shades on our color chart first so the inflated color is exactly what you expect.",
  },
  {
    q: "Do bouquets come with a weight?",
    a: "Custom bouquets we build are finished with a weight so they stand upright. Balloon weights sold with bulk latex, dozen, and half-dozen deals are sold separately.",
  },
];

const BalloonBouquetsTampa = () => {
  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title="Balloon Bouquets in Brandon & Tampa, FL | Party Planet Brandon"
        description="Custom helium balloon bouquets built daily in Brandon, FL. Birthday, graduation and celebration bouquets with in-store pickup and local delivery around Tampa Bay."
        path="/balloon-bouquets-tampa"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Custom Balloon Bouquets",
            serviceType: "Balloon bouquet design and delivery",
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
              { "@type": "City", name: "Brandon" },
              { "@type": "City", name: "Tampa" },
              { "@type": "City", name: "Riverview" },
              { "@type": "City", name: "Valrico" },
              { "@type": "City", name: "Lithia" },
{ "@type": "City", name: "Seffner" },
            ],
            url: "https://partyplanetbrandon.com/balloon-bouquets-tampa",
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
                name: "Balloon Bouquets in Brandon & Tampa",
                item: "https://partyplanetbrandon.com/balloon-bouquets-tampa",
              },
            ],
          },
        ]}
      />
      <Header />
      <main>
        <article className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Balloon Bouquets in Brandon & Tampa" },
            ]}
          />

          <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
            Balloon Bouquets in Brandon &amp; Tampa, FL
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
            Party Planet Brandon builds custom helium balloon bouquets every day
            at our store on 939 Oakfield Dr in Brandon. Order online for in-store
            pickup or local delivery around Tampa Bay — birthdays, graduations,
            baby showers, anniversaries, congratulations, get-well, and
            everything in between.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/shop/balloon-bouquets"
              className="rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
            >
              Shop balloon bouquets
            </Link>
            <Link
              to="/balloon-book"
              className="rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold text-foreground hover:bg-muted"
            >
              Browse The Balloon Book
            </Link>
          </div>

          <LandingSection title="Bouquets for every occasion">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <b>Birthday bouquets</b> — number balloons, character foils, and a
                latex base in your colors. Start in{" "}
                <Link to="/shop/birthdays" className="text-primary underline underline-offset-2">birthday</Link>.
              </li>
              <li>
                <b>Graduation bouquets</b> — school colors, grad caps, and class
                year numbers. See{" "}
                <Link to="/shop/graduation" className="text-primary underline underline-offset-2">graduation</Link>.
              </li>
              <li>
                <b>Baby shower &amp; gender reveal</b> — pastels, oh-baby foils,
                and reveal balloons.
              </li>
              <li>
                <b>Themes &amp; characters</b> — hundreds of licensed designs in{" "}
                <Link to="/shop/themes-occasions" className="text-primary underline underline-offset-2">themes &amp; occasions</Link>.
              </li>
            </ul>
          </LandingSection>

          <LandingSection title="Pickup in Brandon or local delivery">
            <p>
              Pick up in store at <b>939 Oakfield Dr, Brandon, FL 33511</b> —
              open Monday through Saturday 10 AM to 7 PM and Sunday 11 AM to 4 PM.
              Prefer delivery? Choose a delivery date and time window at checkout
              and we'll bring your bouquet to the party. Rates and covered zones
              are on our{" "}
              <Link to="/delivery" className="text-primary underline underline-offset-2">delivery page</Link>.
            </p>
          </LandingSection>

          <LandingSection title="Helium, weights, and float time">
            <p>
              Helium inflation is priced separately from the balloons themselves,
              and balloon weights on bulk latex, dozen, and half-dozen deals are
              sold separately. Not sure which colors to pick? Preview every shade
              on our{" "}
              <Link to="/color-chart" className="text-primary underline underline-offset-2">balloon color chart</Link>,
              or read our{" "}
              <Link to="/guides/how-to-make-balloon-bouquets" className="text-primary underline underline-offset-2">
                DIY balloon bouquet guide
              </Link>{" "}
              if you'd like to build one yourself.
            </p>
          </LandingSection>

          <LandingFaq items={FAQS} />

          <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep exploring</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
              <li><Link to="/shop/balloons" className="text-primary underline underline-offset-2">All balloons</Link></li>
              <li><Link to="/helium-balloon-filling-brandon" className="text-primary underline underline-offset-2">Helium balloon filling in Brandon</Link></li>
              <li><Link to="/balloon-decor-arches-columns" className="text-primary underline underline-offset-2">Balloon arches, columns &amp; event decor</Link></li>
              <li><Link to="/contact" className="text-primary underline underline-offset-2">Contact the store</Link></li>
            </ul>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BalloonBouquetsTampa;
