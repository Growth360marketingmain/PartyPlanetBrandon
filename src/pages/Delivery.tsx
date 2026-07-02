import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { ClipboardCheck, Smartphone, Truck, MapPin } from "lucide-react";

const Delivery = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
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
                <li>We deliver balloons <b>up to 50 miles</b> from our store.</li>
                <li>Delivery fees are <b>calculated by mileage</b>.</li>
                <li>Delivery starts at <b>$30 minimum</b>.</li>
              </ul>
            </Section>

            <Section title="Ordering Requirements">
              <ul className="list-disc space-y-2 pl-5">
                <li>Balloon delivery orders must be placed <b>at least 3 days in advance</b>.</li>
                <li>All balloon delivery orders must be placed in-store or over the phone.</li>
              </ul>
            </Section>

            <Section title="Express Delivery">
              <ul className="list-disc space-y-2 pl-5">
                <li>If you have questions or need an <b>express delivery</b>, please call the store directly.</li>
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

          <div className="mt-6 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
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