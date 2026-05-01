import {
  Facebook,
  Instagram,
  MapPin,
  Phone,
  Truck,
  ShieldCheck,
  Star,
  Clock,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import BrandLogo from "@/components/brand/BrandLogo";

const shopLinks = ["Balloons", "Costumes", "Piñatas", "Party Supplies", "Decorations"];
const helpLinks = ["Contact Us", "Delivery", "Returns", "FAQs", "Track Order"];
const resourceLinks = ["Color Chart", "Size Guide", "Balloon Care", "Trade Program"];
const companyLinks = ["About Us", "Locations", "Careers", "Blog", "Gift Cards"];

const trustItems = [
  {
    icon: Truck,
    title: "Free Local Delivery",
    note: "On orders $50+ across Tampa Bay",
  },
  {
    icon: Clock,
    title: "Same Day Service",
    note: "Order by 1pm, pick up today",
  },
  {
    icon: ShieldCheck,
    title: "Secure Checkout",
    note: "256-bit SSL · Stripe & PayPal",
  },
  {
    icon: Star,
    title: "5-Star Rated",
    note: "1,200+ verified Google reviews",
  },
];

/** TikTok glyph (lucide doesn't ship one) */
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

/** Monochrome payment marks (uniform height ~20px) */
const PayVisa = () => (
  <svg viewBox="0 0 48 16" className="h-5 w-auto" fill="currentColor" aria-hidden>
    <text x="0" y="13" fontFamily="Inter, system-ui, sans-serif" fontWeight="900" fontSize="14" letterSpacing="1">VISA</text>
  </svg>
);
const PayMC = () => (
  <svg viewBox="0 0 36 20" className="h-5 w-auto" aria-hidden>
    <circle cx="13" cy="10" r="8" fill="currentColor" opacity="0.85" />
    <circle cx="23" cy="10" r="8" fill="currentColor" opacity="0.55" />
  </svg>
);
const PayAmex = () => (
  <svg viewBox="0 0 48 16" className="h-5 w-auto" fill="currentColor" aria-hidden>
    <text x="0" y="13" fontFamily="Inter, system-ui, sans-serif" fontWeight="900" fontSize="11" letterSpacing="0.5">AMEX</text>
  </svg>
);
const PayApple = () => (
  <svg viewBox="0 0 48 16" className="h-5 w-auto" fill="currentColor" aria-hidden>
    <path d="M6.6 4.5c.5-.6 1.3-1 1.9-1 .1.7-.2 1.4-.6 1.9-.5.6-1.3 1-1.9 1-.1-.7.2-1.4.6-1.9zM10.4 12c-.5.7-1 1.4-1.7 1.4-.7 0-.9-.4-1.7-.4-.8 0-1 .4-1.7.5-.7 0-1.3-.8-1.8-1.5-.9-1.4-1.6-3.9-.7-5.6.5-.8 1.3-1.4 2.2-1.4.7 0 1.3.5 1.7.5.4 0 1.2-.6 2-.5.3 0 1.3.1 1.9 1-.1 0-1.1.7-1.1 2 0 1.6 1.3 2.1 1.4 2.1-.1 0-.3.7-1 1.4z" />
    <text x="14" y="13" fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="10">Pay</text>
  </svg>
);
const PayGoogle = () => (
  <svg viewBox="0 0 56 16" className="h-5 w-auto" fill="currentColor" aria-hidden>
    <text x="0" y="13" fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="11">G</text>
    <text x="9" y="13" fontFamily="Inter, system-ui, sans-serif" fontWeight="500" fontSize="11">Pay</text>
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
    className={`balloon-float pointer-events-none absolute bottom-[-40px] motion-reduce:hidden ${className}`}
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
      {/* ===== Trust band (light, sits above dark footer) ===== */}
      <section
        aria-label="Why shop with Party Planet"
        className="relative border-t border-border/60"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--sage-soft) / 0.35) 0%, hsl(var(--sage-soft) / 0.55) 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 py-8 md:py-10">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-foreground/10">
            {trustItems.map(({ icon: Icon, title, note }) => (
              <li
                key={title}
                className="flex items-start gap-3.5 lg:px-6 first:lg:pl-0 last:lg:pr-0"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-background ring-1 ring-foreground/10 shadow-sm">
                  <Icon className="h-[18px] w-[18px] text-sage" strokeWidth={1.8} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-semibold leading-tight text-foreground">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-foreground/65">
                    {note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Main footer (dark) ===== */}
      <div className="relative overflow-hidden bg-foreground text-background">
        {/* Soft top vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,0.05), transparent 55%), radial-gradient(80% 60% at 100% 100%, hsl(var(--sage) / 0.18), transparent 60%)",
          }}
        />

        {/* Floating balloons (decorative, behind content, lower opacity) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <Balloon colorVar="logo-red"    size={20} left="6%"  delay="0s"   duration="18s" opacity={0.18} />
          <Balloon colorVar="logo-blue"   size={24} left="32%" delay="6s"   duration="15s" opacity={0.22} />
          <Balloon colorVar="logo-orange" size={22} left="62%" delay="8s"   duration="17s" opacity={0.2}  className="hidden sm:block" />
          <Balloon colorVar="logo-purple" size={20} left="82%" delay="4.5s" duration="20s" opacity={0.18} className="hidden md:block" />
          <Balloon colorVar="sage"        size={18} left="48%" delay="13s"  duration="22s" opacity={0.22} className="hidden lg:block" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1450px] px-4 sm:px-6 py-12 md:py-16">
          {/* Columns: brand (2) | visit (1) | shop (1) | help (1) | resources/company (1) */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            {/* Brand panel */}
            <div className="lg:col-span-4">
              <BrandLogo size="lg" variant="dark" withTagline />

              <p className="mt-5 max-w-sm font-display text-[16px] italic leading-snug text-background/85">
                <Sparkles className="mr-1 -mt-0.5 inline h-3.5 w-3.5 text-sage" aria-hidden />
                Hand-built celebrations in Tampa since 2008.
              </p>
              <p className="mt-2.5 max-w-xs text-[13px] leading-relaxed text-background/65">
                Balloons, costumes, and everything you need to throw an unforgettable party — built by a small Florida team.
              </p>

              {/* Trusted-by row */}
              <div className="mt-6">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-background/45">
                  Trusted by
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-background/55">
                  <span className="font-display text-[13px] tracking-wide">Armature Works</span>
                  <span className="text-background/25">·</span>
                  <span className="font-display text-[13px] tracking-wide">The Vault</span>
                  <span className="text-background/25">·</span>
                  <span className="font-display text-[13px] tracking-wide">Oxford Exchange</span>
                </div>
              </div>

              {/* Socials */}
              <div className="mt-6 flex items-center gap-2">
                {[
                  { Icon: Instagram, label: "Instagram" },
                  { Icon: Facebook, label: "Facebook" },
                  { Icon: TikTokIcon, label: "TikTok" },
                ].map(({ Icon, label }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={`Party Planet on ${label}`}
                    className="group/sm flex h-10 w-10 items-center justify-center rounded-full bg-background/10 text-background/85 ring-1 ring-background/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-sage hover:text-sage-foreground hover:ring-sage motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Visit the studio */}
            <div className="lg:col-span-3">
              <h3 className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-background/55">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden />
                Visit the studio
              </h3>

              <div className="mt-4 rounded-2xl bg-background/[0.06] p-4 ring-1 ring-background/10 backdrop-blur-sm">
                <div className="flex items-start gap-2.5 text-[13.5px] text-background/90">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden />
                  <div>
                    <p className="font-medium">123 Celebration Ave</p>
                    <p className="text-background/65">Tampa, FL 33602</p>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2.5 text-[13.5px] text-background/90">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden />
                  <a href="tel:+15551234567" className="font-medium transition-colors hover:text-background">
                    (555) 123-4567
                  </a>
                </div>

                <div className="my-4 h-px bg-background/10" />

                {/* Open pill */}
                <div className="inline-flex items-center gap-2 rounded-full bg-sage/15 px-2.5 py-1 text-[11px] font-semibold text-sage ring-1 ring-sage/30">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sage" />
                  </span>
                  Open now · closes 7pm
                </div>

                <ul className="mt-3 space-y-1 text-[12.5px] text-background/70">
                  <li className="flex justify-between"><span>Mon – Fri</span><span className="text-background/85">10am – 7pm</span></li>
                  <li className="flex justify-between"><span>Saturday</span><span className="text-background/85">10am – 7pm</span></li>
                  <li className="flex justify-between"><span>Sunday</span><span className="text-background/85">11am – 5pm</span></li>
                </ul>

                <a
                  href="#"
                  className="group/dir mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-sage transition-colors hover:text-background"
                >
                  Get directions
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/dir:translate-x-0.5 group-hover/dir:-translate-y-0.5 motion-reduce:transition-none" />
                </a>
              </div>
            </div>

            {/* Shop */}
            <FooterColumn title="Shop" links={shopLinks} className="lg:col-span-2" />

            {/* Help */}
            <FooterColumn title="Help" links={helpLinks} className="lg:col-span-1" />

            {/* Resources + Company stacked */}
            <div className="lg:col-span-2 space-y-8">
              <FooterColumn title="Resources" links={resourceLinks} />
              <FooterColumn title="Company" links={companyLinks} />
            </div>
          </div>
        </div>

        {/* ===== Bottom bar ===== */}
        <div
          className="relative z-10 border-t border-background/10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, hsl(var(--sage) / 0.18) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        >
          <div className="mx-auto flex w-full max-w-[1450px] flex-col items-center justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row">
            <p className="text-[12px] text-background/60">
              © {new Date().getFullYear()} Party Planet · Made with care in Tampa, FL
            </p>

            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-background/65">
              {["Privacy", "Terms", "Accessibility", "Cookies"].map((l) => (
                <li key={l}>
                  <a href="#" className="transition-colors hover:text-background">
                    {l}
                  </a>
                </li>
              ))}
            </ul>

            <div
              className="flex items-center gap-3 text-background/70"
              aria-label="Accepted payment methods"
            >
              <PayVisa />
              <PayMC />
              <PayAmex />
              <PayApple />
              <PayGoogle />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FooterColumn = ({
  title,
  links,
  className = "",
}: {
  title: string;
  links: string[];
  className?: string;
}) => (
  <nav aria-labelledby={`footer-${title}`} className={className}>
    <h3
      id={`footer-${title}`}
      className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-background/55"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden />
      {title}
    </h3>
    <ul className="mt-4 space-y-2.5">
      {links.map((link) => (
        <li key={link}>
          <a
            href="#"
            className="group/lk inline-flex items-center gap-1.5 text-[14px] text-background/85 transition-colors hover:text-background"
          >
            <span className="relative">
              {link}
              <span className="absolute -bottom-0.5 left-0 h-[1.5px] w-0 bg-sage transition-all duration-500 ease-out group-hover/lk:w-full motion-reduce:transition-none" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

export default Footer;
