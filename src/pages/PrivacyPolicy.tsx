import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { Link } from "react-router-dom";

const LAST_UPDATED = "October 8, 2026";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-dvh w-full bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
          <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p className="mt-2 text-[13px] text-foreground/60">Last updated: {LAST_UPDATED}</p>
          <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/75">
            This page is maintained by Party Planet to explain what information we collect when
            you visit our website or place an order, how we use it, and the choices you have.
          </p>

          <Section title="Who we are">
            <p>
              Party Planet is a party supply store based in Tampa, Florida. This policy applies to
              purchases and interactions made through our website. For questions, please reach us
              through our <Link to="/contact" className="underline">contact page</Link>.
            </p>
          </Section>

          <Section title="Information we collect">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <b>Order &amp; contact details</b> — name, email, phone, billing/shipping address,
                and the items in your order.
              </li>
              <li>
                <b>Payment information</b> — card details are entered directly into our payment
                processor (Stripe). We do not see or store full card numbers.
              </li>
              <li>
                <b>Delivery details</b> — for local balloon bouquet delivery, we collect the
                delivery address, requested date, and time window.
              </li>
              <li>
                <b>Website usage</b> — basic device, browser, and page-visit information collected
                through cookies and analytics tools to keep the site working and improve it.
              </li>
            </ul>
          </Section>

          <Section title="How we use your information">
            <ul className="list-disc space-y-2 pl-5">
              <li>Process, fulfill, and deliver your orders.</li>
              <li>Send order confirmations, updates, and receipts.</li>
              <li>Provide customer support and respond to inquiries.</li>
              <li>Prevent fraud and keep the store secure.</li>
              <li>Improve product listings, site navigation, and performance.</li>
            </ul>
          </Section>

          <Section title="Who we share information with">
            <p>We share information only with service providers who help us run the store:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li><b>Stripe</b> — secure payment processing.</li>
              <li><b>Shippo &amp; shipping carriers</b> — live shipping rates and label creation.</li>
              <li><b>Google Maps</b> — address lookup and delivery distance calculation.</li>
              <li><b>WooCommerce</b> — order and inventory management.</li>
              <li><b>Google Ads</b> — advertising measurement: with your consent, Google receives
                cookie and page-visit information to measure whether our ads lead to orders and to
                improve them. See <a href="https://business.safety.google/privacy/" target="_blank" rel="noreferrer" className="underline">Google's advertising privacy notice</a>.</li>
              <li><b>Email &amp; hosting providers</b> — order notifications and site delivery.</li>
            </ul>
            <p className="mt-3">
              We do not sell your personal information.
            </p>
          </Section>

          <Section title="Cookies">
            <p>
              We use cookies to keep your cart working, remember your preferences, and measure how
              the site is used. With your permission, advertising cookies from Google Ads also let
              us measure whether our ads lead to orders (measurement and ad optimization) — and we
              use that information to show more relevant promotions. Visitors in regions that
              require consent see a cookie banner before any advertising measurement starts, and
              everyone can change their choice at any time on our{" "}
              <Link to="/cookies" className="underline">Cookie Settings</Link> page or through your
              browser settings.
            </p>
          </Section>

          <Section title="Data retention">
            <p>
              We keep order records for as long as needed to complete your purchase, provide
              support, and meet legal, tax, and accounting requirements.
            </p>
          </Section>

          <Section title="Your choices">
            <ul className="list-disc space-y-2 pl-5">
              <li>Unsubscribe from marketing emails at any time using the link in the email.</li>
              <li>Request a copy, correction, or deletion of your personal information by contacting us.</li>
              <li>Adjust cookie preferences from the Cookie Settings page.</li>
            </ul>
          </Section>

          <Section title="Children">
            <p>
              Our site is intended for adults. We do not knowingly collect personal information
              from children under 13.
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>
              We may update this policy from time to time. When we do, we'll update the "Last
              updated" date at the top of this page.
            </p>
          </Section>

          <Section title="Contact us">
            <p>
              Questions about this policy? Reach out through our{" "}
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

export default PrivacyPolicy;