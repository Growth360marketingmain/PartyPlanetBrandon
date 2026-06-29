import { MapPin, PackageCheck, ShieldCheck, Phone } from "lucide-react";

const items = [
  {
    icon: MapPin,
    title: "Local pickup ready",
    body: "Order online, pick up in Brandon — same-day on most items.",
  },
  {
    icon: PackageCheck,
    title: "Live inventory",
    body: "Stock updates in real time so you always know what's available.",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    body: "Encrypted payments through Stripe. Your details stay safe.",
  },
  {
    icon: Phone,
    title: "Talk to a planner",
    body: "Need help styling a party? Call us at (813) 324-7325.",
  },
];

export const TrustStrip = () => (
  <section className="border-t border-foreground/10 bg-sage-soft/30">
    <div className="mx-auto grid w-full max-w-[1450px] grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 md:px-6 md:py-14 lg:grid-cols-4">
      {items.map(({ icon: Icon, title, body }) => (
        <div key={title} className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-sage shadow-sm ring-1 ring-foreground/10">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-foreground">{title}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-foreground/60">{body}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default TrustStrip;