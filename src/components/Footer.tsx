import { Link } from "react-router-dom";
import { Facebook, Instagram, Lock, Mail, MapPin, Phone } from "lucide-react";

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

const Balloon = ({
  className = "",
  color,
  delay = "0s",
  size = "md",
}: {
  className?: string;
  color: string;
  delay?: string;
  size?: "xs" | "sm" | "md";
}) => {
  const dims = size === "xs" ? "h-8 w-6" : size === "sm" ? "h-12 w-9" : "h-16 w-12";
  return (
    <div className={`absolute ${className}`} style={{ animationDelay: delay }}>
      <div
        className={`${dims} rounded-[50%] opacity-40 shadow-[inset_-4px_-6px_10px_rgba(0,0,0,0.15),inset_4px_4px_8px_rgba(255,255,255,0.4)]`}
        style={{ backgroundColor: `hsl(var(--${color}))` }}
      />
      <div
        className="mx-auto h-10 w-px opacity-30"
        style={{ background: `hsl(var(--${color}))` }}
      />
    </div>
  );
};

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full">
      {/* ── Separator: rainbow bunting ribbon sitting above the footer card ── */}
      <div aria-hidden className="relative h-10 w-full bg-background">
        <div
          className="absolute inset-x-0 top-0 h-2.5"
          style={{
            backgroundImage:
              "linear-gradient(90deg, hsl(var(--logo-red)) 0 16.66%, hsl(var(--logo-orange)) 16.66% 33.33%, hsl(var(--logo-yellow)) 33.33% 50%, hsl(var(--logo-green)) 50% 66.66%, hsl(var(--logo-blue)) 66.66% 83.33%, hsl(var(--logo-purple)) 83.33% 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 top-2.5 h-7"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12px 0, hsl(var(--logo-red)) 9px, transparent 10px), radial-gradient(circle at 36px 0, hsl(var(--logo-orange)) 9px, transparent 10px), radial-gradient(circle at 60px 0, hsl(var(--logo-yellow)) 9px, transparent 10px), radial-gradient(circle at 84px 0, hsl(var(--logo-green)) 9px, transparent 10px), radial-gradient(circle at 108px 0, hsl(var(--logo-blue)) 9px, transparent 10px), radial-gradient(circle at 132px 0, hsl(var(--logo-purple)) 9px, transparent 10px)",
            backgroundSize: "144px 28px",
            backgroundRepeat: "repeat-x",
          }}
        />
      </div>

      <div className="relative overflow-hidden bg-[#0d1424] pt-20 text-background md:pt-24 shadow-[0_-20px_40px_-30px_rgba(15,23,42,0.4)]">
      {/* subtle vignette + grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-[280px] w-[120%] -translate-x-1/2 rounded-[100%] bg-gradient-to-b from-party-green/15 to-transparent blur-2xl" />

      {/* ── Floating balloons (decorative) ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <Balloon className="left-[6%] top-[14%] animate-balloon-float" color="logo-red" delay="0s" />
        <Balloon className="left-[18%] top-[28%] animate-balloon-float" color="logo-yellow" delay="-1.4s" size="sm" />
        <Balloon className="right-[8%] top-[10%] animate-balloon-float" color="logo-purple" delay="-2.2s" />
        <Balloon className="right-[22%] top-[34%] animate-balloon-float" color="logo-blue" delay="-3.1s" size="sm" />
        <Balloon className="left-[44%] top-[6%] animate-balloon-float" color="logo-orange" delay="-0.7s" size="xs" />
        {/* Confetti specks */}
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-2 w-2 rounded-[2px] animate-confetti-fall"
            style={{
              left: `${(i * 7.3) % 100}%`,
              top: "0%",
              backgroundColor: `hsl(var(--logo-${["red","orange","yellow","green","blue","purple"][i % 6]}))`,
              animationDelay: `${(i * 0.4) % 5}s`,
              transform: `rotate(${i * 27}deg)`,
              opacity: 0.55,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        {/* ── Top grid: brand + 3 link columns ── */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
          {/* Brand block */}
          <div className="md:col-span-5 lg:col-span-4">
            <Link to="/" aria-label="Party Planet — home" className="inline-flex">
                  <BrandLogo size="default" />
                </Link>
            <p className="mt-5 max-w-[40ch] text-[14px] leading-relaxed text-foreground/65">
              Tampa Bay's go-to party shop for custom balloon bouquets, costumes,
              and everything you need to throw an unforgettable party.
            </p>

            <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-logo-green/15 via-logo-yellow/15 to-logo-orange/15 px-3.5 py-1.5 text-[12px] font-bold text-party-green ring-1 ring-party-green/25">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-party-green/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-party-green" />
              </span>
              🎉 Same-day delivery in Tampa Bay
            </span>

            <div className="mt-7 flex items-center gap-2">
              {SOCIALS.map(({ Icon, label, href }, i) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="group grid h-10 w-10 place-items-center rounded-full bg-muted/50 text-foreground/70 ring-1 ring-header-border/60 transition-all duration-300 hover:-translate-y-1 hover:rotate-[-8deg] hover:text-background hover:ring-2 focus-visible:outline-none focus-visible:ring-2"
                  style={{
                    ['--social-bg' as string]: `hsl(var(--logo-${["red","blue","purple"][i]}))`,
                  }}
                >
                  <span
                    className="absolute inset-0 -z-0 scale-0 rounded-full transition-transform duration-300 group-hover:scale-100"
                    style={{ backgroundColor: `hsl(var(--logo-${["red","blue","purple"][i]}))` }}
                  />
                  <Icon className="relative z-10 h-[15px] w-[15px]" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3 lg:col-span-5 lg:gap-10">
            {COLUMNS.map((col, i) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/70">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: `hsl(var(--logo-${["red","blue","purple"][i % 3]}))` }}
                  />
                  {col.title}
                </h3>
                <ul className="mt-5 space-y-3 text-[13.5px]">
                  {col.items.map((item) => (
                    <li key={item.label}>
                      <Link
                        to={item.href}
                        className="group inline-flex items-center gap-1.5 text-foreground/70 transition-all duration-200 hover:translate-x-1 hover:text-party-green"
                      >
                        <span className="h-1 w-0 rounded-full bg-party-green transition-all duration-200 group-hover:w-3" />
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Get in touch column */}
          <div className="md:col-span-12 lg:col-span-3">
            <h3 className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/70">
              <span className="h-2 w-2 rounded-full bg-logo-orange" />
              Get in touch
            </h3>
            <ul className="mt-5 space-y-3">
              <ContactRow href="tel:8133247325" Icon={Phone} label="Call or text" value="(813) 324-7325" />
              <ContactRow href="mailto:hello@partyplanet.com" Icon={Mail} label="Email us" value="hello@partyplanet.com" />
              <ContactRow href="#" Icon={MapPin} label="Visit the store" value="Tampa, FL · Open daily" />
            </ul>
          </div>
        </div>

        {/* ── Oversized wordmark ── */}
        <div className="relative mt-16 hidden border-t border-header-border/50 pt-10 md:block" aria-hidden>
          <p
            className="animate-wordmark-shine select-none bg-clip-text text-center font-bold leading-[0.9] tracking-tight text-transparent"
            style={{
              fontFamily: "var(--font-display)",
              fontStyle: "italic",
              fontSize: "clamp(72px, 13vw, 184px)",
              backgroundImage:
                "linear-gradient(90deg, hsl(var(--logo-red)) 0%, hsl(var(--logo-orange)) 18%, hsl(var(--logo-yellow)) 36%, hsl(var(--logo-green)) 54%, hsl(var(--logo-blue)) 72%, hsl(var(--logo-purple)) 90%, hsl(var(--logo-red)) 100%)",
              backgroundSize: "200% 100%",
              WebkitBackgroundClip: "text",
              opacity: 0.85,
            }}
          >
            Party Planet 🎈
          </p>
        </div>

        {/* ── Bottom bar ── */}
        <div className="mt-10 border-t border-header-border/60 py-6 md:mt-12">
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
            <p className="text-[12px] text-foreground/55">
              © {year} Party Planet · Tampa, FL — Made with{" "}
              <span aria-hidden>♥</span> for great parties.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-tight text-foreground/65">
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

const ContactRow = ({
  href,
  Icon,
  label,
  value,
}: {
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) => (
  <li>
    <a
      href={href}
      className="group flex items-start gap-3 text-foreground/75 transition-colors hover:text-party-green"
    >
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-party-green/8 text-party-green ring-1 ring-party-green/15 transition-colors group-hover:bg-party-green group-hover:text-background group-hover:ring-party-green">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="leading-tight">
        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-foreground/50">
          {label}
        </span>
        <span className="mt-0.5 block text-[13.5px] font-semibold tracking-tight text-foreground group-hover:text-party-green">
          {value}
        </span>
      </span>
    </a>
  </li>
);

export default Footer;
