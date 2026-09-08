import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingSection from "@/components/landing/LandingSection";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Where can I buy Halloween costumes near Tampa?",
    a: "Party Planet Brandon at 939 Oakfield Dr, Brandon, FL 33511 carries adult, teen and children's costumes, wigs, masks, makeup and accessories, plus props and animatronics. It's a short drive from Tampa, Riverview, Valrico and Seffner.",
  },
  {
    q: "When is the best time to buy a Halloween costume?",
    a: "September. The most popular sizes and licensed characters sell out through early October, and the store is far less crowded than the final two weekends.",
  },
  {
    q: "Do you carry plus sizes and kids' costumes?",
    a: "Yes — adult, plus, teen, children's and toddler costumes, with sizing charts on every product page and on our size guide.",
  },
  {
    q: "Can I return a Halloween costume?",
    a: "No. Costumes, wigs, masks, props, animatronics, fog machines, fog juice and fake blood are final sale — no returns, refunds or exchanges. Please check the size chart before you buy.",
  },
  {
    q: "Can I order online and pick up the same day?",
    a: "Usually yes. Order on this site, choose in-store pickup and pick the earliest available time at checkout.",
  },
];

const HalloweenCostumesTampa = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Halloween Costumes in Tampa & Brandon, FL | Party Planet Brandon"
      description="Adult, kids and plus-size Halloween costumes, wigs, masks, makeup, props and animatronics at Party Planet in Brandon, FL — minutes from Tampa. Order online for pickup."
      path="/halloween-costumes-tampa"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Store",
          name: "Party Planet Brandon",
          url: "https://partyplanetbrandon.com/halloween-costumes-tampa",
          telephone: "+1-813-324-7325",
          address: {
            "@type": "PostalAddress",
            streetAddress: "939 Oakfield Dr",
            addressLocality: "Brandon",
            addressRegion: "FL",
            postalCode: "33511",
            addressCountry: "US",
          },
          areaServed: [
            { "@type": "City", name: "Tampa" },
            { "@type": "City", name: "Brandon" },
            { "@type": "City", name: "Riverview" },
            { "@type": "City", name: "Valrico" },
            { "@type": "City", name: "Seffner" },
          ],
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
              name: "Halloween Costumes in Tampa",
              item: "https://partyplanetbrandon.com/halloween-costumes-tampa",
            },
          ],
        },
      ]}
    />
    <Header />
    <main>
      <article className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Halloween Costumes in Tampa" }]}
        />

        <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
          Halloween Costumes in Tampa &amp; Brandon, FL
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
          Party Planet's Halloween floor in Brandon is stocked from late summer
          with costumes for adults, teens, kids and toddlers, plus wigs, masks,
          makeup, accessories, yard props and animatronics. We're minutes from
          Tampa off Oakfield Dr — shop online for in-store pickup, or come try
          the fit in person.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/shop/costumes"
            className="rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Shop costumes
          </Link>
          <Link
            to="/shop/halloween"
            className="rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold text-foreground hover:bg-muted"
          >
            Shop Halloween decor
          </Link>
        </div>

        <LandingSection title="What you'll find">
          <ul className="list-disc space-y-2 pl-5">
            <li><b>Adult &amp; plus-size costumes</b> — horror, licensed characters, classics and couples looks</li>
            <li><b>Kids &amp; toddler costumes</b> — superheroes, princesses, dinosaurs and more</li>
            <li><b>Wigs, masks &amp; makeup</b> — including special-effects kits and fake blood</li>
            <li><b>Accessories</b> — weapons, hats, gloves, tights, boot covers and contacts cases</li>
            <li><b>Yard decor</b> — animatronics, tombstones, fog machines and fog juice</li>
          </ul>
        </LandingSection>

        <LandingSection title="Get the size right the first time">
          <p>
            Costume sizes don't match everyday clothing sizes and they're final
            sale, so measure first. Our{" "}
            <Link to="/size-guide" className="text-primary underline underline-offset-2">costume size guide</Link>{" "}
            has adult, teen and children's charts, and our{" "}
            <Link to="/guides/how-to-pick-a-costume-size" className="text-primary underline underline-offset-2">
              costume sizing guide
            </Link>{" "}
            walks through how to measure.
          </p>
        </LandingSection>

        <LandingSection title="Visit us">
          <p>
            <b>939 Oakfield Dr, Brandon, FL 33511</b> — Monday through Saturday
            10 AM to 7 PM, Sunday 11 AM to 4 PM. October weekends get busy;
            weekday evenings are the quietest time to try costumes on.
          </p>
        </LandingSection>

        <LandingFaq items={FAQS} />

        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep exploring</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
            <li><Link to="/guides/halloween-decorating-ideas" className="text-primary underline underline-offset-2">Halloween yard decorating ideas</Link></li>
            <li><Link to="/party-store-brandon-fl" className="text-primary underline underline-offset-2">Our party store in Brandon, FL</Link></li>
            <li><Link to="/shop/balloons" className="text-primary underline underline-offset-2">Halloween balloons</Link></li>
            <li><Link to="/contact" className="text-primary underline underline-offset-2">Contact the store</Link></li>
          </ul>
        </div>
      </article>
    </main>
    <Footer />
  </div>
);

export default HalloweenCostumesTampa;
