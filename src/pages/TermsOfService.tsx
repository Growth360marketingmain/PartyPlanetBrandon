import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { Link } from "react-router-dom";

const LAST_UPDATED = "July 2, 2026";

const TermsOfService = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />
          <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="mt-2 text-[13px] text-foreground/60">Last updated: {LAST_UPDATED}</p>
          <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/75">
            These terms govern your use of the Party Planet website and any purchases you make
            through it. By using the site or placing an order, you agree to these terms.
          </p>

          <Section title="Orders &amp; pricing">
            <ul className="list-disc space-y-2 pl-5">
              <li>Placing an order is an offer to buy. We accept the order when payment is confirmed.</li>
              <li>Prices, availability, and product details may change without notice.</li>
              <li>We reserve the right to cancel or refuse any order (for example, pricing errors, fraud, or stock issues) and refund the payment.</li>
            </ul>
          </Section>

          <Section title="Payment">
            <p>
              Payments are processed securely by Stripe. You are responsible for providing accurate
              billing information and ensuring you're authorized to use the payment method.
            </p>
          </Section>

          <Section title="Balloon products">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <b>Latex balloons</b> are sold by the bag only and are available for shipping and
                local pickup. Local delivery is not available for latex balloons.
              </li>
              <li>
                <b>Mylar / foil balloons</b> require you to choose "Non-inflated" or "Inflated"
                before checkout. Inflated balloons are local pickup only and include a size-based
                inflation fee.
              </li>
              <li>
                <b>Balloon bouquets</b> are eligible for local pickup or local delivery within our
                delivery radius.
              </li>
              <li>
                All balloon sales are final. Balloons are considered a perishable product and are
                not eligible for return, refund, or exchange.
              </li>
            </ul>
          </Section>

          <Section title="Shipping, pickup &amp; delivery">
            <ul className="list-disc space-y-2 pl-5">
              <li>Shipping rates are calculated live at checkout by our carrier partners.</li>
              <li>Local pickup is available at our Tampa, Florida store during business hours.</li>
              <li>Local delivery windows for balloon bouquets are reserved at checkout and confirmed by email.</li>
            </ul>
            <p className="mt-3">
              See our <Link to="/returns" className="underline">Returns &amp; Refunds</Link> page for
              details on non-balloon items.
            </p>
          </Section>

          <Section title="Use of the site">
            <p>You agree not to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Use the site for unlawful purposes or to violate anyone else's rights.</li>
              <li>Attempt to disrupt, reverse-engineer, or gain unauthorized access to the site.</li>
              <li>Scrape, copy, or resell site content without permission.</li>
            </ul>
          </Section>

          <Section title="Intellectual property">
            <p>
              All content on this site — including logos, images, product photography, and text —
              is owned by Party Planet or its licensors and is protected by applicable laws. You
              may not reuse content without our written permission.
            </p>
          </Section>

          <Section title="Disclaimers">
            <p>
              The site and products are provided "as is." We make reasonable efforts to keep
              product details, pricing, and availability accurate, but we do not warrant that the
              site will always be error-free or uninterrupted.
            </p>
          </Section>

          <Section title="Limitation of liability">
            <p>
              To the fullest extent allowed by law, Party Planet is not liable for any indirect,
              incidental, or consequential damages arising from your use of the site or products.
              Our total liability for any order will not exceed the amount you paid for that order.
            </p>
          </Section>

          <Section title="Governing law">
            <p>These terms are governed by the laws of the State of Florida, United States.</p>
          </Section>

          <Section title="Changes to these terms">
            <p>
              We may update these terms from time to time. Changes take effect when posted on this
              page.
            </p>
          </Section>

          <Section title="Contact us">
            <p>
              Questions? Reach out through our{" "}
              <Link to="/contact" className="underline">contact page</Link>.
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

export default TermsOfService;