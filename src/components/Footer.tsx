import { Link } from "react-router-dom";
import { ArrowRight, Facebook, Instagram, Mail, MapPin, Phone, Sparkles } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";
import PaymentBadges from "@/components/footer/PaymentBadges";

/**
 * Footer — light card layout (Growth360-inspired) with subtle party flourishes.
 *   • Brand block + 3 link columns
 *   • Contact tiles row (email · call/text · dark "Order today" CTA)
 *   • Oversized rainbow wordmark
 *   • Bottom bar with payment badges & legal
 */

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

type LinkItem = { label: string; href: string };

const COLUMNS: { title: string; accent: string; items: LinkItem[] }[] = [
  {
    title: "Explore",
    accent: "logo-red",
    items: [
      { label: "Home", href: "/" },
      { label: "Shop All", href: "/shop" },
      { label: "Our Work", href: "#our-work" },
      { label: "Reviews", href: "#reviews" },
      { label: "Same-Day Delivery", href: "#" },
    ],
  },
  {
    title: "Shop",
    accent: "logo-blue",
    items: [
      { label: "Balloons", href: "/shop/balloons" },
      { label: "Birthdays", href: "/shop/birthdays" },
      { label: "Costumes", href: "/shop/costumes" },
      { label: "Seasonal", href: "/shop/seasonal" },
      { label: "Custom Printing", href: "/shop/custom-printing" },
    ],
  },
  {
    title: "Help",
    accent: "logo-purple",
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
  { Icon: Facebook, label: "Facebook", href: "#", color: "logo-blue" },
  { Icon: Instagram, label: "Instagram", href: "#", color: "logo-red" },
  { Icon: TikTokIcon, label: "TikTok", href: "#", color: "logo-purple" },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full bg-[hsl(var(--background))] pt-10 pb-12 md:pt-14 md:pb-16">
      {/* Soft tinted backdrop above the card to clearly separate from the section above */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-party-green/[0.06] to-transparent" />

      <div className="relative mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* ── The Card ── */}
        <div className="relative overflow-hidden rounded-[28px] border border-header-border/60 bg-card shadow-[0_30px_80px_-40px_rgba(15,23,42,0.18)]">
          {/* tiny party flourishes: corner balloons */}
          <span aria-hidden className="pointer-events-none absolute -top-3 left-8 text-2xl select-none">🎈</span>
          <span aria-hidden className="pointer-events-none absolute -top-2 right-12 text-xl rotate-12 select-none">🎉</span>

          <div className="px-6 pt-16 pb-10 sm:px-10 md:px-12 md:pt-20">
            {/* ── Top: brand + 3 link cols ── */}
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
              {/* Brand */}
              <div className="md:col-span-5 lg:col-span-4">
                <Link to="/" aria-label="Party Planet — home" className="inline-flex max-w-full">
                  <BrandLogo size="default" />
                </Link>
                <p className="mt-5 max-w-[42ch] text-[14px] leading-relaxed text-foreground/65">
                  Tampa Bay's go-to party shop for custom balloon bouquets, costumes,
                  and everything you need to throw an unforgettable party.
                </p>

                <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-party-green/10 px-3.5 py-1.5 text-[12px] font-bold text-party-green ring-1 ring-party-green/20">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-party-green/60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-party-green" />
                  </span>
                  Accepting same-day orders
                </span>

                <div className="mt-7 flex items-center gap-2">
                  {SOCIALS.map(({ Icon, label, href, color }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      className="group relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-muted/50 text-foreground/70 ring-1 ring-header-border/60 transition-all duration-300 hover:-translate-y-0.5 hover:text-background focus-visible:outline-none focus-visible:ring-2"
                    >
                      <span
                        className="absolute inset-0 -z-0 scale-0 rounded-xl transition-transform duration-300 group-hover:scale-100"
                        style={{ backgroundColor: `hsl(var(--${color}))` }}
                      />
                      <Icon className="relative z-10 h-[15px] w-[15px]" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Link columns */}
              <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3 lg:col-span-8 lg:gap-10">
                {COLUMNS.map((col) => (
                  <nav key={col.title} aria-label={col.title}>
                    <h3 className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/65">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: `hsl(var(--${col.accent}))` }}
                      />
                      {col.title}
                    </h3>
                    <ul className="mt-5 space-y-3 text-[13.5px]">
                      {col.items.map((item) => (
                        <li key={item.label}>
                          <Link
                            to={item.href}
                            className="group inline-flex items-center gap-1.5 text-foreground/70 transition-all duration-200 hover:translate-x-0.5 hover:text-foreground"
                          >
                            <span
                              className="h-1 w-1 rounded-full transition-all duration-200 group-hover:w-3"
                              style={{ backgroundColor: `hsl(var(--${col.accent}))` }}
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

            {/* ── Divider ── */}
            <div className="mt-12 h-px w-full bg-header-border/70" />

            {/* ── Contact tiles row ── */}
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              <ContactTile
                href="mailto:hello@partyplanet.com"
                Icon={Mail}
                label="Email"
                value="hello@partyplanet.com"
                accent="logo-blue"
              />
              <ContactTile
                href="tel:8133247325"
                Icon={Phone}
                label="Call or text"
                value="(813) 324-7325"
                accent="logo-green"
              />
              {/* Dark CTA tile */}
              <a
                href="/shop"
                className="group relative flex items-center justify-between gap-4 rounded-2xl bg-foreground px-5 py-4 text-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(15,23,42,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
              >
                <div>
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-background/65">
                    <Sparkles className="h-3 w-3 text-logo-yellow" />
                    Ready to celebrate?
                  </span>
                  <span className="mt-1 block text-[15px] font-bold tracking-tight">
                    Order today
                  </span>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-background/10 ring-1 ring-background/15 transition-all duration-300 group-hover:bg-party-green group-hover:ring-party-green">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </a>
            </div>

            {/* ── Oversized rainbow wordmark ── */}
            <div className="relative mt-10 hidden md:block" aria-hidden>
              <p
                className="select-none bg-clip-text text-center font-bold leading-[0.85] tracking-tight text-transparent"
                style={{
                  fontFamily: "var(--font-display)",
                  fontStyle: "italic",
                  fontSize: "clamp(72px, 13vw, 168px)",
                  backgroundImage:
                    "linear-gradient(180deg, hsl(var(--logo-blue)) 0%, hsl(var(--logo-blue) / 0.55) 60%, hsl(var(--logo-blue) / 0) 100%)",
                  WebkitBackgroundClip: "text",
                }}
              >
                Party Planet
              </p>
            </div>

            {/* ── Bottom bar ── */}
            <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-header-border/60 pt-6 lg:flex-row lg:items-center">
              <p className="inline-flex items-center gap-2 text-[12px] text-foreground/55">
                © {year} Party Planet
                <span className="text-foreground/30">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> Tampa, FL
                </span>
                <span className="text-foreground/30">·</span>
                Made with <span aria-hidden>♥</span> for great parties
              </p>

              <PaymentBadges />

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
  Icon,
  label,
  value,
  accent,
}: {
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  accent: string;
}) => (
  <a
    href={href}
    className="group flex items-center gap-3.5 rounded-2xl border border-header-border/60 bg-background/60 px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-[0_14px_30px_-20px_rgba(15,23,42,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
  >
    <span
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-background ring-1"
      style={{
        backgroundColor: `hsl(var(--${accent}) / 0.95)`,
        boxShadow: `0 6px 16px -8px hsl(var(--${accent}) / 0.55)`,
      }}
    >
      <Icon className="h-4 w-4" />
    </span>
    <span className="leading-tight">
      <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-foreground/55">
        {label}
      </span>
      <span className="mt-0.5 block text-[14px] font-bold tracking-tight text-foreground">
        {value}
      </span>
    </span>
  </a>
);

export default Footer;
