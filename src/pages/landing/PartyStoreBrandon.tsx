import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import LandingSection from "@/components/landing/LandingSection";
import LandingFaq, { type LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Where is Party Planet located in Brandon, FL?",
    a: "We're at 939 Oakfield Dr, Brandon, FL 33511, minutes from Brandon Town Center and easy to reach from Valrico, Riverview, Seffner, Lithia and south Tampa.",
  },
  {
    q: "What are your store hours?",
    a: "Monday through Saturday 10 AM to 7 PM, and Sunday 11 AM to 4 PM.",
  },
  {
    q: "Can I order online and pick up in store?",
    a: "Yes. Order on this site, choose in-store pickup at checkout, and pick your pickup date and time. We'll have it ready at the counter at 939 Oakfield Dr.",
  },
  {
    q: "Do you fill helium balloons brought from elsewhere?",
    a: "We fill balloons purchased from us. Details, sizes and inflation pricing are on our helium balloon filling page.",
  },
  {
    q: "What do you carry besides balloons?",
    a: "Costumes, wigs, masks, Halloween props and animatronics, themed tableware and decorations, party favors, piñatas, candles, banners, and everything for birthdays, graduations, baby showers and gender reveals.",
  },
];

const PartyStoreBrandon = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Party Store in Brandon, FL — Balloons, Costumes & Decorations | Party Planet"
      description="Party Planet is a local party store at 939 Oakfield Dr, Brandon, FL. Balloons, helium filling, costumes, Halloween props and party supplies with in-store pickup."
      path="/party-store-brandon-fl"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Party Planet Brandon",
          url: "https://partyplanetbrandon.com",
          telephone: "+1-813-324-7325",
          image: "https://partyplanetbrandon.com/favicon.ico",
          address: {
            "@type": "PostalAddress",
            streetAddress: "939 Oakfield Dr",
            addressLocality: "Brandon",
            addressRegion: "FL",
            postalCode: "33511",
            addressCountry: "US",
          },
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
              ],
              opens: "10:00",
              closes: "19:00",
            },
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: "Sunday",
              opens: "11:00",
              closes: "16:00",
            },
          ],
          areaServed: [
            { "@type": "City", name: "Brandon" },
            { "@type": "City", name: "Tampa" },
            { "@type": "City", name: "Riverview" },
            { "@type": "City", name: "Valrico" },
            { "@type": "City", name: "Seffner" },
            { "@type": "City", name: "Lithia" },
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
              name: "Party Store in Brandon, FL",
              item: "https://partyplanetbrandon.com/party-store-brandon-fl",
            },
          ],
        },
      ]}
    />
    <Header />
    <main>
      <article className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Party Store in Brandon, FL" }]}
        />

        <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
          Your Local Party Store in Brandon, FL
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
          Party Planet is an independent party supply store at{" "}
          <b>939 Oakfield Dr, Brandon, FL 33511</b>. We stock balloons and
          helium, costumes and wigs, Halloween props and animatronics, themed
          tableware and decorations for every occasion — and we build custom
          balloon bouquets and arches in house. Order online for pickup, or come
          in and we'll help you put the whole party together.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/shop"
            className="rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Shop the store
          </Link>
          <a
            href="https://maps.google.com/?q=939+Oakfield+Dr,+Brandon,+FL+33511"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-border px-5 py-2.5 text-[14px] font-semibold text-foreground hover:bg-muted"
          >
            Get directions
          </a>
        </div>

        <LandingSection title="Hours &amp; location">
          <p>
            <b>939 Oakfield Dr, Brandon, FL 33511</b>
            <br />
            Monday – Saturday: 10 AM – 7 PM
            <br />
            Sunday: 11 AM – 4 PM
          </p>
          <p>
            We're a short drive from Valrico, Riverview, Seffner, Lithia, Apollo
            Beach and south Tampa. Free parking right outside.
          </p>
        </LandingSection>

        <LandingSection title="What we carry">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <b>Balloons &amp; helium</b> — latex by the bag, foil balloons,
              numbers, jumbo shapes, and in-store inflation.{" "}
              <Link to="/shop/balloons" className="text-primary underline underline-offset-2">Shop balloons</Link>
            </li>
            <li>
              <b>Custom bouquets, arches &amp; columns</b> built to your colors.{" "}
              <Link to="/balloon-bouquets-tampa" className="text-primary underline underline-offset-2">See bouquets</Link>
            </li>
            <li>
              <b>Costumes, wigs &amp; masks</b> year-round, with a full Halloween
              floor in season.{" "}
              <Link to="/shop/costumes" className="text-primary underline underline-offset-2">Shop costumes</Link>
            </li>
            <li>
              <b>Halloween props &amp; animatronics</b>, fog machines and fog
              juice.{" "}
              <Link to="/shop/halloween" className="text-primary underline underline-offset-2">Shop Halloween</Link>
            </li>
            <li>
              <b>Themed party supplies</b> for birthdays, graduations, baby
              showers, gender reveals and holidays.{" "}
              <Link to="/shop/themes-occasions" className="text-primary underline underline-offset-2">Browse themes</Link>
            </li>
          </ul>
        </LandingSection>

        <LandingSection title="Order online, pick up in Brandon">
          <p>
            Everything on this site can be reserved for in-store pickup — choose
            your pickup day and time at checkout and we'll have it bagged and
            ready. Local delivery is available for balloon orders; rates and
            zones are on our{" "}
            <Link to="/delivery" className="text-primary underline underline-offset-2">delivery page</Link>.
            Latex balloons are sold by the bag, and balloons, costumes, wigs,
            masks, props and animatronics are final sale.
          </p>
        </LandingSection>

        <LandingFaq items={FAQS} />

        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Keep exploring</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
            <li><Link to="/helium-balloon-filling-brandon" className="text-primary underline underline-offset-2">Helium balloon filling in Brandon</Link></li>
            <li><Link to="/balloon-decor-arches-columns" className="text-primary underline underline-offset-2">Balloon arches, columns &amp; event decor</Link></li>
            <li><Link to="/halloween-costumes-tampa" className="text-primary underline underline-offset-2">Halloween costumes in Tampa</Link></li>
            <li><Link to="/guides" className="text-primary underline underline-offset-2">Party planning guides</Link></li>
            <li><Link to="/contact" className="text-primary underline underline-offset-2">Contact the store</Link></li>
          </ul>
        </div>
      </article>
    </main>
    <Footer />
  </div>
);

export default PartyStoreBrandon;
