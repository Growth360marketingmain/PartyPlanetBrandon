import { Facebook, Instagram, Mail, MapPin, Phone, Truck, ShieldCheck, Star, Clock } from "lucide-react";

const logoLetters = [
  { char: "P", color: "text-logo-red" },
  { char: "A", color: "text-logo-orange" },
  { char: "R", color: "text-logo-yellow" },
  { char: "T", color: "text-logo-green" },
  { char: "Y", color: "text-logo-blue" },
];
const planetLetters = [
  { char: "P", color: "text-logo-purple" },
  { char: "L", color: "text-logo-red" },
  { char: "A", color: "text-logo-orange" },
  { char: "N", color: "text-logo-green" },
  { char: "E", color: "text-logo-blue" },
  { char: "T", color: "text-logo-purple" },
];

const linkColumns = [
  {
    title: "Shop",
    links: ["Balloons", "Costumes", "Piñatas", "Party Supplies", "Decorations"],
  },
  {
    title: "Help",
    links: ["Contact Us", "Delivery", "Returns", "FAQs", "Color Chart"],
  },
  {
    title: "Company",
    links: ["About Us", "Locations", "Careers", "Blog", "Gift Cards"],
  },
];

const trustItems = [
  { icon: Truck, label: "Free Local Delivery" },
  { icon: Clock, label: "Same Day Service" },
  { icon: ShieldCheck, label: "Secure Checkout" },
  { icon: Star, label: "5-Star Rated" },
];

/** TikTok glyph (lucide doesn't ship one) */
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

/** Single floating balloon (inline SVG) */
const Balloon = ({
  colorVar,
  size = 22,
  left,
  delay,
  duration,
  opacity = 0.32,
  className = "",
}: {
  colorVar: string;
  size?: number;
  left: string;
  delay: string;
  duration: string;
  opacity?: number;
  className?: string;
}) => (
  <span
    aria-hidden
    className={`balloon-float pointer-events-none absolute bottom-[-40px] ${className}`}
    style={{
      left,
      animationDelay: delay,
      animationDuration: duration,
      ["--balloon-opacity" as string]: String(opacity),
    }}
  >
    <svg
      width={size}
      height={size * 1.35}
      viewBox="0 0 24 32"
      fill="none"
      style={{ color: `hsl(var(--${colorVar}))` }}
    >
      <ellipse cx="12" cy="11" rx="9" ry="11" fill="currentColor" />
      <ellipse cx="9" cy="7" rx="2.5" ry="3.5" fill="white" opacity="0.35" />
      <path d="M12 22 L10.5 24 L13.5 24 Z" fill="currentColor" />
      <path
        d="M12 24 C 11 26, 13 28, 12 31"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
    </svg>
  </span>
);

const Footer = () => {
  return (
    <footer className="relative w-full">
      {/* ===== Newsletter strip ===== */}
      <div className="bg-sage text-sage-foreground">
        <div className="mx-auto flex w-full max-w-[1450px] flex-col items-start gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between md:py-10">
          <div className="max-w-md">
            <h2 className="text-[22px] sm:text-[26px] md:text-[30px] font-bold leading-tight tracking-tight">
              Join the Party
            </h2>
            <p className="mt-1 text-[13px] sm:text-[14px] opacity-90">
              Get 10% off your first order, plus exclusive deals & party inspo straight to your inbox.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-md items-center gap-2 rounded-full bg-background p-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] ring-1 ring-black/5"
          >
            <Mail className="ml-3 h-4 w-4 shrink-0 text-foreground/50" aria-hidden />
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="you@example.com"
              className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[14px] text-foreground placeholder:text-foreground/40 focus:outline-none"
            />
            <button
              type="submit"
              className="group/cta inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 py-2.5 text-[13px] font-semibold text-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)]"
            >
              Subscribe
              <span aria-hidden className="transition-transform duration-300 group-hover/cta:translate-x-0.5">→</span>
            </button>
          </form>
        </div>
      </div>

      {/* ===== Main footer (dark) ===== */}
      <div className="relative overflow-hidden bg-foreground text-background">
        {/* Soft top vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,0.06), transparent 60%), radial-gradient(80% 60% at 100% 100%, hsl(var(--sage) / 0.18), transparent 60%)",
          }}
        />

        {/* Floating balloons (decorative, behind content) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <Balloon colorVar="logo-red"    size={20} left="6%"  delay="0s"    duration="16s" opacity={0.3} />
          <Balloon colorVar="logo-yellow" size={16} left="18%" delay="3s"    duration="20s" opacity={0.28} />
          <Balloon colorVar="logo-blue"   size={24} left="32%" delay="6s"    duration="14s" opacity={0.34} />
          <Balloon colorVar="logo-green"  size={18} left="48%" delay="1.5s"  duration="18s" opacity={0.3}  className="hidden sm:block" />
          <Balloon colorVar="logo-orange" size={22} left="62%" delay="8s"    duration="17s" opacity={0.32} className="hidden sm:block" />
          <Balloon colorVar="logo-purple" size={20} left="76%" delay="4.5s"  duration="19s" opacity={0.3}  className="hidden md:block" />
          <Balloon colorVar="logo-red"    size={16} left="88%" delay="11s"   duration="22s" opacity={0.26} className="hidden md:block" />
          <Balloon colorVar="sage"        size={18} left="42%" delay="13s"   duration="21s" opacity={0.28} className="hidden lg:block" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1450px] px-4 sm:px-6 py-10 sm:py-12 md:py-16">
          {/* Trust row */}
          <ul className="mb-10 grid grid-cols-2 gap-3 border-b border-background/10 pb-8 sm:grid-cols-4 sm:gap-4 md:mb-12 md:pb-10">
            {trustItems.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-[13px] sm:text-[14px]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background/10 text-background">
                  <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden />
                </span>
                <span className="font-medium text-background/90">{label}</span>
              </li>
            ))}
          </ul>

          {/* Columns */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-8">
            {/* Brand */}
            <div className="md:col-span-1">
              <a
                href="#"
                aria-label="Party Planet home"
                className="inline-flex flex-col font-extrabold leading-none tracking-tight"
              >
                <span className="flex items-center gap-1 text-2xl drop-shadow-sm">
                  {logoLetters.map((l, i) => (
                    <span key={i} className={l.color} style={{ textShadow: "2px 2px 0 rgba(0,0,0,0.35)" }}>
                      {l.char}
                    </span>
                  ))}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-2xl drop-shadow-sm">
                  {planetLetters.map((l, i) => (
                    <span key={i} className={l.color} style={{ textShadow: "2px 2px 0 rgba(0,0,0,0.35)" }}>
                      {l.char}
                    </span>
                  ))}
                </span>
              </a>

              <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-background/70">
                Your one-stop shop for balloons, costumes, and everything you need to throw an unforgettable party.
              </p>

              <ul className="mt-5 space-y-2 text-[13px] text-background/80">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-background/60" aria-hidden />
                  <span>123 Celebration Ave, Party City</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-background/60" aria-hidden />
                  <a href="tel:+15551234567" className="transition-colors hover:text-background">
                    (555) 123-4567
                  </a>
                </li>
              </ul>

              {/* Socials */}
              <div className="mt-5 flex items-center gap-2">
                {[
                  { Icon: Instagram, label: "Instagram" },
                  { Icon: Facebook, label: "Facebook" },
                  { Icon: TikTokIcon, label: "TikTok" },
                ].map(({ Icon, label }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    className="group/sm flex h-9 w-9 items-center justify-center rounded-full bg-background/10 text-background/85 transition-all duration-300 hover:-translate-y-0.5 hover:bg-sage hover:text-sage-foreground"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {linkColumns.map((col) => (
              <nav key={col.title} aria-labelledby={`footer-${col.title}`}>
                <h3
                  id={`footer-${col.title}`}
                  className="text-[12px] font-bold uppercase tracking-[0.14em] text-background/60"
                >
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="group/lk inline-flex items-center gap-1.5 text-[14px] text-background/85 transition-colors hover:text-background"
                      >
                        <span className="relative">
                          {link}
                          <span className="absolute -bottom-0.5 left-0 h-[1.5px] w-0 bg-sage transition-all duration-300 group-hover/lk:w-full" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* ===== Bottom bar ===== */}
        <div className="relative z-10 border-t border-background/10">
          <div className="mx-auto flex w-full max-w-[1450px] flex-col items-center justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row">
            <p className="text-[12px] text-background/60">
              © {new Date().getFullYear()} Party Planet. All rights reserved.
            </p>

            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-background/70">
              {["Privacy", "Terms", "Accessibility", "Cookies"].map((l) => (
                <li key={l}>
                  <a href="#" className="transition-colors hover:text-background">
                    {l}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1.5" aria-label="Accepted payment methods">
              {["VISA", "MC", "AMEX", "PAY"].map((p) => (
                <span
                  key={p}
                  className="rounded-md bg-background/10 px-2 py-1 text-[10px] font-bold tracking-wider text-background/80"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;