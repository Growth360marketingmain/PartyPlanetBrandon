import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { Link } from "react-router-dom";

const LAST_UPDATED = "August 25, 2026";

const Returns = () => {
  return (
    <div className="min-h-dvh w-full bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Returns & Refunds" }]} />
          <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
            Returns &amp; Refunds
          </h1>
          <p className="mt-2 text-[13px] text-foreground/60">Last updated: {LAST_UPDATED}</p>
          <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/75">
            We want you to love your party. If something isn't right with your order, here's how
            we handle returns and refunds.
          </p>

          <Section title="All balloon sales are final">
            <p>
              Balloons of any kind — latex, mylar/foil, bouquets, inflated or non-inflated — are
              considered perishable and are <b>not eligible for return, refund, or exchange</b>.
              This includes any inflation fees.
            </p>
            <p className="mt-2">
              If your balloon order arrives damaged or is materially different from what you
              ordered, contact us within 24 hours of pickup or delivery and we'll make it right.
            </p>
          </Section>

          <Section title="Costumes, animatronics & Halloween effects are final sale">
            <p>
              For health, safety, and hygiene reasons, the following are{" "}
              <b>final sale — no returns, refunds, or exchanges</b>, opened or unopened:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Costumes and costume accessories</li>
              <li>Wigs, masks, makeup, fangs, and cosmetic contact lenses</li>
              <li>Props, animatronics, and other Halloween decor effects</li>
              <li>Fog machines, fog juice / fog fluid, and haze machines</li>
              <li>Fake / stage blood and similar special-effects liquids</li>
            </ul>
            <p className="mt-2">
              If one of these items arrives damaged or defective, contact us within 48 hours of
              pickup, delivery, or receipt with photos and we'll make it right.
            </p>
          </Section>

          <Section title="Other party supplies">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Unopened, unused party supplies in original packaging may be returned within{" "}
                <b>10 days</b> of pickup or delivery.
              </li>
              <li>
                Return shipping is the responsibility of the customer unless the item arrived
                damaged or was sent in error.
              </li>
              <li>
                Once your return is received and inspected, we'll issue a refund to your original
                payment method within 5–10 business days.
              </li>
            </ul>
          </Section>

          <Section title="Not eligible for return">
            <ul className="list-disc space-y-2 pl-5">
              <li>All balloons (latex, mylar/foil, bouquets).</li>
              <li>
                Costumes, wigs, masks, makeup, fangs, and cosmetic contact lenses — opened or
                unopened.
              </li>
              <li>
                Props, animatronics, fog machines, fog juice, and fake blood or special-effects
                liquids.
              </li>
              <li>Custom, personalized, or clearance items.</li>
              <li>Seasonal items purchased after the holiday.</li>
            </ul>
          </Section>

          <Section title="Damaged or incorrect items">
            <p>
              If your order arrived damaged or incorrect, contact us within 48 hours of receiving
              it. Please include your order number and clear photos of the item and packaging.
            </p>
          </Section>

          <Section title="Order cancellations">
            <p>
              Contact us as soon as possible if you need to cancel an order. If your order has
              already been prepared, packed, or delivered, we may not be able to cancel it.
              Balloon bouquet delivery reservations cannot be cancelled within 24 hours of the
              delivery window.
            </p>
          </Section>

          <Section title="How to start a return">
            <p>
              Reach out through our <Link to="/contact" className="underline">contact page</Link>{" "}
              with your order number and a brief description. We'll respond with next steps.
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-8">
    <h2 className="text-[18px] font-bold text-foreground">{title}</h2>
    <div className="mt-2 space-y-2 text-[14.5px] leading-relaxed text-foreground/75">
      {children}
    </div>
  </section>
);

export default Returns;