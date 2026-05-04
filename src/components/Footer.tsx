import { Link } from "react-router-dom";
import { ArrowUpRight, Facebook, Instagram, Lock, Mail, MapPin, Phone } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";
import PaymentBadges from "@/components/footer/PaymentBadges";

/**
 * Footer — premium card layout, no newsletter signup.
 *   • Brand block + 3 link columns
 *   • Contact tiles row (email · call/text · visit store)
 *   • Decorative oversized wordmark
 *   • Bottom bar: copyright · payment badges · legal
 */

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

type LinkItem = { label: string; href: string };

const COLUMNS: { title: string; items: LinkItem[] }[] = [
  {
    title: "Explore",
    items: [
      { label: "Home", href: "/" },
      { label: "Shop All", href: "/shop" },
      { label: "Balloons", href: "/shop/balloons" },
      { label: "Custom Printing", href: "/shop/custom-printing" },
      { label: "Same-Day Delivery", href: "#" },
    ],
  },
  {
    title: "Shop",
    items: [
      { label: "Balloons", href: "/shop/balloons" },
      { label: "Costumes", href: "/shop/costumes" },
      { label: "Birthdays", href: "/shop/birthdays" },
      { label: "Seasonal", href: "/shop/seasonal" },
      { label: "Party Supplies", href: "/shop/party-supplies" },
      { label: "Themes & Occasions", href: "/shop/themes-occasions" },
    ],
  },
  {
    title: "Help",
    items: [
      { label: "Track Order", href: "#" },
      { label: "Delivery Info", href: "#" },
      { label: "Returns", href: "#" },
      { label: "Contact", href: "#" },
      { label: "FAQs", href: "#" },
    ],
  },
];

const SOCIALS = [
  { Icon: Facebook, label: "Facebook", href: "#" },
  { Icon: Instagram, label: "Instagram", href: "#" },
  { Icon: TikTokIcon, label: "TikTok", href: "#" },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full bg-background pt-12 pb-6 md:pt-16">
      {/* soft top fade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-party-green/[0.04] to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-card ring-1 ring-header-border/70 shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_60px_-30px_hsl(220_15%_20%/0.18)]">
          <div className="px-6 pt-10 pb-6 sm:px-10 md:pt-12">
            {/* Top grid: brand + 3 columns */}
            <div className="grid gap-10 md:grid-cols-12 md:gap-8">
              {/* Brand block */}
              <div className="md:col-span-5">
                <Link to="/" aria-label="Party Planet — home" className="-my-1 inline-flex">
                  <BrandLogo size="default" />
                </Link>
                <p className="mt-5 max-w-[42ch] text-[14px] leading-relaxed text-foreground/65">
                  Tampa Bay's go-to party shop for custom balloon bouquets, costumes,
                  and everything you need to throw an unforgettable party. Same-day
                  balloon delivery and personalized service since day one.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-party-green/25 bg-party-green/5 px-3 py-1.5 text-[12px] font-semibold text-party-green">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-party-green/60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-party-green" />
                  </span>
                  Same-day delivery in Tampa Bay
                </span>

                <div className="mt-6 flex items-center gap-2">
                  {SOCIALS.map(({ Icon, label, href }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      className="grid h-9 w-9 place-items-center rounded-lg bg-muted/60 text-foreground/65 ring-1 ring-header-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:bg-party-green hover:text-background hover:ring-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
                    >
                      <Icon className="h-[15px] w-[15px]" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Link columns */}
              <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3">
                {COLUMNS.map((col) => (
                  <nav key={col.title} aria-label={col.title}>
                    <h3 className="border-b border-header-border/60 pb-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-foreground/55">
                      {col.title}
                    </h3>
                    <ul className="mt-4 space-y-2.5 text-[13.5px]">
                      {col.items.map((item) => (
                        <li key={item.label}>
                          <Link
                            to={item.href}
                            className="group inline-flex items-center gap-2 text-foreground/70 transition-colors duration-200 hover:text-party-green"
                          >
                            <span
                              aria-hidden
                              className="h-1.5 w-1.5 rounded-full bg-party-green/30 transition-colors group-hover:bg-party-green"
                            />
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </div>

            {/* Contact tiles */}
            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <ContactTile
                href="mailto:hello@partyplanet.com"
                eyebrow="Email"
                value="hello@partyplanet.com"
                Icon={Mail}
              />
              <ContactTile
                href="tel:8133247325"
                eyebrow="Call or Text"
                value="(813) 324-7325"
                Icon={Phone}
              />
              <Link
                to="#"
                className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-party-green-deep px-5 py-4 text-background ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_hsl(var(--party-green-deep)/0.7)]"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-party-green/40 blur-3xl"
                />
                <div className="relative flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-background/10 ring-1 ring-background/20">
                    <MapPin className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="leading-tight">
                    <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-background/70">
                      Visit our store
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold tracking-tight">
                      Tampa, FL · Open daily
                    </p>
                  </div>
                </div>
                <span className="relative grid h-9 w-9 place-items-center rounded-full bg-background/10 ring-1 ring-background/20 transition-transform group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            </div>

            {/* Decorative oversized wordmark */}
            <div className="relative mt-10 hidden md:block" aria-hidden>
              <p
                className="select-none bg-gradient-to-b from-party-green/25 to-party-green/0 bg-clip-text text-center font-bold leading-[0.9] tracking-tight text-transparent"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontStyle: "italic",
                  fontSize: "clamp(80px, 14vw, 200px)",
                }}
              >
                Party Planet
              </p>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-header-border/60 bg-muted/30 px-6 py-5 sm:px-10">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <p className="text-[12px] text-foreground/55">
                © {year} Party Planet · Tampa, FL — Made with{" "}
                <span aria-hidden>♥</span> for great parties.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-tight text-foreground/70">
                  <Lock className="h-3 w-3" strokeWidth={2.5} />
                  Safe &amp; Secure Checkout
                </span>
                <PaymentBadges />
              </div>

              <ul className="flex flex-wrap gap-x-5 text-[12px] text-foreground/55">
                {["Privacy", "Terms", "Cookies", "Accessibility"].map((l) => (
                  <li key={l}>
                    <a href="#" className="transition-colors duration-200 hover:text-foreground">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

const ContactTile = ({
  href,
  eyebrow,
  value,
  Icon,
}: {
  href: string;
  eyebrow: string;
  value: string;
  Icon: React.ComponentType<{ className?: string }>;
}) => (
  <a
    href={href}
    className="group flex items-center gap-3 rounded-2xl border border-header-border/60 bg-background/60 px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-party-green/40 hover:bg-card hover:shadow-[0_14px_30px_-18px_rgba(20,30,50,0.25)]"
  >
    <span className="grid h-10 w-10 place-items-center rounded-xl bg-party-green/10 text-party-green ring-1 ring-party-green/20 transition-colors group-hover:bg-party-green group-hover:text-background">
      <Icon className="h-4 w-4" />
    </span>
    <div className="min-w-0 leading-tight">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-foreground/55">
        {eyebrow}
      </p>
      <p className="mt-0.5 truncate text-[14px] font-bold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  </a>
);

export default Footer;
