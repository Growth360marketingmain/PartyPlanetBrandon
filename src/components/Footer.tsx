import { Link } from "react-router-dom";
import { ArrowUpRight, Facebook, Instagram, Lock, Mail, MapPin, PartyPopper, Phone, Sparkles } from "lucide-react";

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
    <footer className="relative w-full overflow-hidden bg-background pt-14 pb-6 md:pt-20">
      {/* Confetti rainbow top border */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-400 via-amber-300 via-party-green via-sky-400 to-fuchsia-400"
      />
      {/* soft top fade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-party-green/[0.05] to-transparent"
      />

      <FloatingBalloons />
      <Confetti />

      <div className="relative mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-card ring-1 ring-header-border/70 shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_60px_-30px_hsl(220_15%_20%/0.18)]">
          {/* Card-internal balloon glow accents */}
          <div aria-hidden className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-rose-300/15 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -right-20 top-20 h-72 w-72 rounded-full bg-party-green/10 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute bottom-24 left-1/3 h-40 w-40 rounded-full bg-amber-300/15 blur-3xl" />

          <div className="relative px-6 pt-10 pb-6 sm:px-10 md:pt-12">
            {/* Top grid: brand + 3 columns */}
            <div className="grid gap-10 md:grid-cols-12 md:gap-8">
              {/* Brand block */}
              <div className="md:col-span-5">
                <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500/10 via-amber-400/10 to-party-green/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-foreground/70 ring-1 ring-foreground/5">
                  <PartyPopper className="h-3 w-3 text-rose-500" /> Let's celebrate
                </span>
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
              <Sparkles className="absolute left-[8%] top-2 h-6 w-6 animate-pulse text-amber-400/70" />
              <Sparkles className="absolute right-[12%] top-10 h-4 w-4 animate-pulse text-rose-400/70 [animation-delay:600ms]" />
              <Sparkles className="absolute bottom-2 left-1/2 h-5 w-5 animate-pulse text-party-green/70 [animation-delay:1200ms]" />
              <p
                className="select-none bg-gradient-to-b from-party-green/30 via-rose-400/15 to-transparent bg-clip-text text-center font-bold leading-[0.9] tracking-tight text-transparent"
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
          <div className="relative border-t border-header-border/60 bg-muted/30 px-6 py-5 sm:px-10">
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

/* ─────────────── Floating balloons ─────────────── */

const BALLOONS: { left: string; size: number; color: string; delay: string; duration: string }[] = [
  { left: "4%",  size: 40, color: "hsl(350 85% 70%)", delay: "0s",   duration: "16s" },
  { left: "16%", size: 28, color: "hsl(45 95% 65%)",  delay: "3s",   duration: "20s" },
  { left: "30%", size: 48, color: "hsl(200 85% 65%)", delay: "1.5s", duration: "18s" },
  { left: "48%", size: 32, color: "hsl(150 60% 55%)", delay: "5s",   duration: "22s" },
  { left: "63%", size: 38, color: "hsl(290 70% 70%)", delay: "2s",   duration: "19s" },
  { left: "78%", size: 26, color: "hsl(20 90% 65%)",  delay: "6s",   duration: "21s" },
  { left: "92%", size: 44, color: "hsl(330 80% 72%)", delay: "0.5s", duration: "17s" },
];

const FloatingBalloons = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    <style>{`
      @keyframes pp-float-up {
        0%   { transform: translate3d(0, 110%, 0) rotate(-4deg); opacity: 0; }
        10%  { opacity: 0.55; }
        50%  { transform: translate3d(12px, 40%, 0) rotate(4deg); opacity: 0.5; }
        90%  { opacity: 0.4; }
        100% { transform: translate3d(-8px, -10%, 0) rotate(-3deg); opacity: 0; }
      }
      .pp-balloon { animation: pp-float-up linear infinite; will-change: transform, opacity; }
      @media (prefers-reduced-motion: reduce) { .pp-balloon { animation: none; opacity: 0.2; } }
    `}</style>
    {BALLOONS.map((b, i) => (
      <span
        key={i}
        className="pp-balloon absolute bottom-0 block"
        style={{ left: b.left, width: b.size, height: b.size * 1.2, animationDelay: b.delay, animationDuration: b.duration }}
      >
        <span
          className="block h-full w-full rounded-[50%] shadow-[inset_-6px_-10px_18px_rgba(0,0,0,0.18),inset_4px_6px_10px_rgba(255,255,255,0.55)]"
          style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${b.color} 55%, ${b.color} 100%)` }}
        />
        <span className="absolute left-1/2 top-full block h-8 w-px -translate-x-1/2 bg-foreground/15" />
      </span>
    ))}
  </div>
);

/* ─────────────── Confetti dots ─────────────── */

const CONFETTI = [
  { top: "12%", left: "8%",  c: "bg-rose-400",       r: "rotate-[15deg]"  },
  { top: "22%", left: "92%", c: "bg-amber-300",      r: "rotate-[-22deg]" },
  { top: "38%", left: "5%",  c: "bg-sky-400",        r: "rotate-[8deg]"   },
  { top: "55%", left: "95%", c: "bg-fuchsia-400",    r: "rotate-[35deg]"  },
  { top: "70%", left: "3%",  c: "bg-party-green",    r: "rotate-[-10deg]" },
  { top: "82%", left: "90%", c: "bg-amber-400",      r: "rotate-[20deg]"  },
  { top: "8%",  left: "55%", c: "bg-party-green/70", r: "rotate-[12deg]"  },
];

const Confetti = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0">
    {CONFETTI.map((d, i) => (
      <span
        key={i}
        className={`absolute h-2 w-3 rounded-[2px] opacity-70 ${d.c} ${d.r}`}
        style={{ top: d.top, left: d.left }}
      />
    ))}
  </div>
);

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
