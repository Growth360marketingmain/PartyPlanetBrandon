import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { ClipboardCheck, Smartphone, Truck, MapPin } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const Delivery = () => {
  const { hash } = useLocation();
  // In-app links like /delivery#pickup: jump to the section once it renders.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ block: "start" });
  }, [hash]);

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title="Delivery & Local Pickup — Party Planet Brandon"
        description="Same-day and next-day balloon delivery around Brandon, FL and Tampa Bay. Local pickup available in-store at 939 Oakfield Dr. See rates, zones, and lead times."
      />
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1080px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Delivery" }]} />
          <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
            Delivery
          </h1>

          <div className="mt-6 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
            <h2 className="text-[22px] sm:text-[24px] font-bold text-foreground">
              🎈 Party Planet Brandon — Balloon Delivery Policy
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/75">
              We're excited to bring the celebration to you! Please review our balloon delivery guidelines:
            </p>

            <Section title="Delivery Service">
              <ul className="list-disc space-y-2 pl-5">
                <li>We deliver balloon bouquets <b>up to 75 driving miles</b> from our store.</li>
                <li>Delivery fees are <b>calculated by mileage</b> — see the rate card below.</li>
                <li>Delivery starts at <b>$40</b>.</li>
              </ul>
            </Section>

            <Section title="Delivery rate card">
              <div className="overflow-hidden rounded-xl border border-border/60">
                <table className="w-full text-[14px]">
                  <thead className="bg-muted/50 text-foreground">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold">Distance from store</th>
                      <th className="px-4 py-2 text-right font-semibold">Delivery fee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-foreground/80">
                    {[
                      ["Up to 5 miles", "$40"],
                      ["6 – 10 miles", "$50"],
                      ["11 – 15 miles", "$60"],
                      ["16 – 20 miles", "$70"],
                      ["21 – 25 miles", "$75"],
                      ["26 – 35 miles", "$85"],
                      ["36 – 45 miles", "$100"],
                      ["46 – 75 miles", "$125"],
                    ].map(([range, price]) => (
                      <tr key={range}>
                        <td className="px-4 py-2">{range}</td>
                        <td className="px-4 py-2 text-right font-semibold">{price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[13px] text-foreground/60">
                Distance is measured driving miles from 939 Oakfield Dr, Brandon, FL 33511 and
                confirmed at checkout after you enter your delivery address.
              </p>
            </Section>

            <Section title="Ordering Requirements">
              <ul className="list-disc space-y-2 pl-5">
                <li>Book balloon bouquet delivery <b>online at checkout</b> — pick your date and time window.</li>
                <li><b>Same-day delivery</b> is available when time slots remain; checkout only shows times we can still make.</li>
                <li>Prefer to talk to us? You can also order by phone at (813) 324-7325 or in store.</li>
              </ul>
            </Section>

            <Section title="Express Delivery">
              <ul className="list-disc space-y-2 pl-5">
                <li>Need a time that isn't shown at checkout? Call the store at (813) 324-7325 and we'll do our best.</li>
                <li>Express deliveries may be subject to additional fees and availability.</li>
              </ul>
            </Section>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StepCard n={1} title="Order the Product and Specify the Delivery Method" icon={<ClipboardCheck className="h-10 w-10 text-primary" strokeWidth={1.5} />} />
              <StepCard n={2} title="You Will Receive an Order Confirmation Message" icon={<Smartphone className="h-10 w-10 text-primary" strokeWidth={1.5} />} />
              <StepCard n={3} title="Wait for Your Order to Arrive" icon={<Truck className="h-10 w-10 text-primary" strokeWidth={1.5} />} />
              <StepCard n={4} title="Celebrate!" icon={<MapPin className="h-10 w-10 text-primary" strokeWidth={1.5} />} />
            </div>
          </div>

          <div id="pickup" className="mt-6 scroll-mt-28 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
            <h2 className="text-[22px] sm:text-[24px] font-bold text-foreground">Local Pickup</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/75">
              Prefer to grab your order in-store? Choose <b>Local Pickup</b> at checkout — it's free
              and typically ready within 24 hours. Inflated balloons and bouquets are pickup-only
              unless you book a local delivery slot.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
            <h2 className="text-[22px] sm:text-[24px] font-bold text-foreground">Shipping</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/75">
              Non-balloon party supplies and bagged latex balloons ship nationwide via live carrier
              rates at checkout. Inflated balloons, mylar/foil balloons, and bouquets cannot be
              shipped — they are available for local pickup or local delivery only.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-6">
    <h3 className="text-[18px] font-bold text-foreground">{title}</h3>
    <div className="mt-2 space-y-2 text-[14.5px] leading-relaxed text-foreground/75">
      {children}
    </div>
  </section>
);

const StepCard = ({ n, title, icon }: { n: number; title: string; icon: React.ReactNode }) => (
  <div className="rounded-xl border border-border/60 bg-background p-4 flex flex-col items-center text-center">
    <div className="text-[13px] font-semibold text-foreground/70">{n}. {title}</div>
    <div className="mt-4 flex-1 flex items-center justify-center min-h-[80px]">{icon}</div>
  </div>
);

export default Delivery;