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
  Mail,
} from "lucide-react";
import BrandLogo from "@/components/brand/BrandLogo";

const shopLinks = ["Balloons", "Costumes", "Piñatas", "Party Supplies", "Decorations"];
const helpLinks = ["Contact", "Delivery", "Returns", "FAQs", "Track Order"];
const companyLinks = ["About", "Locations", "Careers", "Blog", "Gift Cards"];

const trustItems = [
  { icon: Truck, title: "Free Local Delivery", note: "On orders $50+ in Tampa Bay" },
  { icon: Clock, title: "Same Day Service", note: "Order by 1pm, ready today" },
  { icon: ShieldCheck, title: "Secure Checkout", note: "256-bit SSL · Stripe & PayPal" },
  { icon: Star, title: "5-Star Rated", note: "1,200+ verified Google reviews" },
];

/** TikTok glyph (lucide doesn't ship one) */
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

/** Refined monochrome payment marks */
const PayVisa = () => (
  <svg viewBox="0 0 40 14" className="h-[18px] w-auto" fill="currentColor" aria-hidden>
    <text x="0" y="11.5" fontFamily="Inter, system-ui" fontWeight="900" fontSize="13" letterSpacing="1.5" fontStyle="italic">VISA</text>
  </svg>
);
const PayMC = () => (
  <svg viewBox="0 0 32 18" className="h-[18px] w-auto" aria-hidden>
    <circle cx="11" cy="9" r="7.5" fill="currentColor" opacity="0.85" />
    <circle cx="21" cy="9" r="7.5" fill="currentColor" opacity="0.45" />
  </svg>
);
const PayAmex = () => (
  <svg viewBox="0 0 40 14" className="h-[18px] w-auto" fill="currentColor" aria-hidden>
    <text x="0" y="11.5" fontFamily="Inter, system-ui" fontWeight="900" fontSize="10" letterSpacing="0.6">AMEX</text>
  </svg>
);
const PayApple = () => (
  <svg viewBox="0 0 40 14" className="h-[18px] w-auto" fill="currentColor" aria-hidden>
    <path d="M5.4 3.6c.5-.6 1.3-1 1.9-1 .1.7-.2 1.4-.6 1.9-.5.6-1.3 1-1.9 1-.1-.7.2-1.4.6-1.9zM9.2 11c-.5.7-1 1.4-1.7 1.4-.7 0-.9-.4-1.7-.4-.8 0-1 .4-1.7.5-.7 0-1.3-.8-1.8-1.5-.9-1.4-1.6-3.9-.7-5.6.5-.8 1.3-1.4 2.2-1.4.7 0 1.3.5 1.7.5.4 0 1.2-.6 2-.5.3 0 1.3.1 1.9 1-.1 0-1.1.7-1.1 2 0 1.6 1.3 2.1 1.4 2.1-.1 0-.3.7-1 1.4z" />
    <text x="13" y="11.5" fontFamily="Inter, system-ui" fontWeight="600" fontSize="10">Pay</text>
  </svg>
);
const PayGoogle = () => (
  <svg viewBox="0 0 44 14" className="h-[18px] w-auto" fill="currentColor" aria-hidden>
    <text x="0" y="11.5" fontFamily="Inter, system-ui" fontWeight="700" fontSize="11">G</text>
    <text x="9" y="11.5" fontFamily="Inter, system-ui" fontWeight="500" fontSize="11">Pay</text>
  </svg>
);

/** Confetti SVG ribbon — sits along the top edge of the dark footer.
 *  Replaces the flat floating balloons with something that feels editorial.
 */
const ConfettiRibbon = () => (
  <svg
    aria-hidden
    className="pointer-events-none absolute left-0 right-0 top-0 h-[44px] w-full"
    viewBox="0 0 1450 44"
    preserveAspectRatio="none"
  >
    <defs>
      <linearGradient id="ribbon-fade" x1="0" x2="1">
        <stop offset="0" stopColor="white" stopOpacity="0" />
        <stop offset="0.15" stopColor="white" stopOpacity="1" />
        <stop offset="0.85" stopColor="white" stopOpacity="1" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </linearGradient>
      <mask id="ribbon-mask">
        <rect width="1450" height="44" fill="url(#ribbon-fade)" />
      </mask>
    </defs>
    <g mask="url(#ribbon-mask)" opacity="0.9">
      {/* hand-tossed confetti pieces */}
      {[
        { x: 60,  y: 14, r: 8,  c: "logo-red",    o: 0.55 },
        { x: 110, y: 26, r: 4,  c: "logo-yellow", o: 0.7,  rect: true, w: 10, h: 3, rot: 22 },
        { x: 175, y: 10, r: 5,  c: "logo-blue",   o: 0.55 },
        { x: 240, y: 22, r: 3,  c: "sage",        o: 0.8 },
        { x: 305, y: 16, r: 6,  c: "logo-purple", o: 0.5,  rect: true, w: 12, h: 3, rot: -18 },
        { x: 380, y: 28, r: 4,  c: "logo-orange", o: 0.7 },
        { x: 460, y: 12, r: 5,  c: "logo-green",  o: 0.55 },
        { x: 540, y: 24, r: 3,  c: "logo-red",    o: 0.7,  rect: true, w: 10, h: 3, rot: 35 },
        { x: 620, y: 14, r: 4,  c: "logo-yellow", o: 0.6 },
        { x: 705, y: 26, r: 6,  c: "sage",        o: 0.55 },
        { x: 790, y: 18, r: 3,  c: "logo-blue",   o: 0.8,  rect: true, w: 11, h: 3, rot: -12 },
        { x: 870, y: 10, r: 5,  c: "logo-purple", o: 0.55 },
        { x: 945, y: 24, r: 4,  c: "logo-orange", o: 0.65 },
        { x: 1015,y: 14, r: 3,  c: "logo-green",  o: 0.75, rect: true, w: 12, h: 3, rot: 28 },
        { x: 1090,y: 26, r: 5,  c: "logo-red",    o: 0.55 },
        { x: 1170,y: 12, r: 4,  c: "logo-yellow", o: 0.7 },
        { x: 1245,y: 24, r: 3,  c: "sage",        o: 0.8,  rect: true, w: 10, h: 3, rot: -25 },
        { x: 1320,y: 16, r: 5,  c: "logo-blue",   o: 0.55 },
        { x: 1390,y: 26, r: 4,  c: "logo-purple", o: 0.6 },
      ].map((p, i) =>
        p.rect ? (
          <rect
            key={i}
            x={p.x}
            y={p.y}
            width={p.w}
            height={p.h}
            rx="1"
            fill={`hsl(var(--${p.c}))`}
            opacity={p.o}
            transform={`rotate(${p.rot} ${p.x + (p.w ?? 0) / 2} ${p.y + (p.h ?? 0) / 2})`}
          />
        ) : (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.r}
            fill={`hsl(var(--${p.c}))`}
            opacity={p.o}
          />
        )
      )}
    </g>
  </svg>
);

/** Falling confetti — gentle continuous animation behind the dark footer content. */
const FallingConfetti = () => {
  // Deterministic pieces — varied colors, sizes, shapes, durations, delays, drift
  const pieces = [
    { left: "4%",  size: 7,  color: "logo-red",    dur: 14, delay: 0,    drift: 18,  spin: 540, shape: "rect", op: 0.55 },
    { left: "9%",  size: 5,  color: "logo-yellow", dur: 18, delay: -5,   drift: -22, spin: 360, shape: "circle", op: 0.7 },
    { left: "14%", size: 8,  color: "logo-blue",   dur: 16, delay: -2,   drift: 12,  spin: 720, shape: "rect", op: 0.5 },
    { left: "19%", size: 4,  color: "sage",        dur: 20, delay: -9,   drift: 30,  spin: 360, shape: "circle", op: 0.8 },
    { left: "24%", size: 6,  color: "logo-purple", dur: 17, delay: -1,   drift: -16, spin: 540, shape: "rect", op: 0.55 },
    { left: "29%", size: 5,  color: "logo-orange", dur: 15, delay: -7,   drift: 24,  spin: 360, shape: "circle", op: 0.65 },
    { left: "34%", size: 7,  color: "logo-green",  dur: 19, delay: -3,   drift: -10, spin: 720, shape: "rect", op: 0.55 },
    { left: "39%", size: 4,  color: "logo-red",    dur: 16, delay: -10,  drift: 20,  spin: 540, shape: "circle", op: 0.7 },
    { left: "44%", size: 6,  color: "logo-yellow", dur: 21, delay: -4,   drift: -25, spin: 360, shape: "rect", op: 0.6 },
    { left: "49%", size: 5,  color: "sage",        dur: 17, delay: -8,   drift: 14,  spin: 720, shape: "circle", op: 0.7 },
    { left: "54%", size: 8,  color: "logo-blue",   dur: 18, delay: -2,   drift: -20, spin: 540, shape: "rect", op: 0.5 },
    { left: "59%", size: 4,  color: "logo-purple", dur: 14, delay: -6,   drift: 22,  spin: 360, shape: "circle", op: 0.7 },
    { left: "64%", size: 7,  color: "logo-orange", dur: 20, delay: -1,   drift: -12, spin: 540, shape: "rect", op: 0.6 },
    { left: "69%", size: 5,  color: "logo-green",  dur: 16, delay: -11,  drift: 28,  spin: 720, shape: "circle", op: 0.65 },
    { left: "74%", size: 6,  color: "logo-red",    dur: 19, delay: -3,   drift: -18, spin: 360, shape: "rect", op: 0.55 },
    { left: "79%", size: 4,  color: "logo-yellow", dur: 15, delay: -9,   drift: 16,  spin: 540, shape: "circle", op: 0.75 },
    { left: "84%", size: 8,  color: "sage",        dur: 22, delay: -5,   drift: -22, spin: 720, shape: "rect", op: 0.5 },
    { left: "89%", size: 5,  color: "logo-blue",   dur: 17, delay: -2,   drift: 26,  spin: 360, shape: "circle", op: 0.65 },
    { left: "94%", size: 6,  color: "logo-purple", dur: 18, delay: -7,   drift: -14, spin: 540, shape: "rect", op: 0.55 },
  ];

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute top-0 block"
          style={{
            left: p.left,
            width: p.shape === "rect" ? `${p.size + 4}px` : `${p.size}px`,
            height: p.shape === "rect" ? `${p.size - 2}px` : `${p.size}px`,
            background: `hsl(var(--${p.color}))`,
            borderRadius: p.shape === "rect" ? "1.5px" : "9999px",
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            ["--confetti-drift" as string]: `${p.drift}px`,
            ["--confetti-spin" as string]: `${p.spin}deg`,
            ["--confetti-opacity" as string]: String(p.op),
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
};

const Footer = () => {
  return (
    <footer className="relative w-full">
      {/* ===== Trust band (light, sits above dark footer) ===== */}
      <section
        aria-label="Why shop with Party Planet"
        className="relative border-t border-border/60"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--sage-soft) / 0.30) 0%, hsl(var(--sage-soft) / 0.55) 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 py-8 md:py-10">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-foreground/10">
            {trustItems.map(({ icon: Icon, title, note }) => (
              <li
                key={title}
                className="flex items-start gap-3.5 lg:px-7 first:lg:pl-0 last:lg:pr-0"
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
        {/* Confetti ribbon at top edge */}
        <ConfettiRibbon />

        {/* Continuously falling confetti */}
        <FallingConfetti />

        {/* Soft top vignette + sage glow bottom-right */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,0.04), transparent 55%), radial-gradient(70% 60% at 100% 100%, hsl(var(--sage) / 0.16), transparent 60%)",
          }}
        />

        {/* Subtle grain layer for depth */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 mix-blend-overlay opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "3px 3px",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1450px] px-4 sm:px-6 pt-16 pb-12 md:pt-20 md:pb-14">
          {/* 12-col grid, tighter and balanced */}
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand panel — 5 cols */}
            <div className="lg:col-span-5">
              <BrandLogo size="lg" variant="dark" withTagline />

              <p className="mt-5 max-w-md font-display text-[17px] italic leading-snug text-background/90">
                <Sparkles className="mr-1 -mt-0.5 inline h-3.5 w-3.5 text-sage" aria-hidden />
                Hand-built celebrations in Tampa since 2008.
              </p>
              <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-background/65">
                Balloons, costumes, and everything you need to throw an unforgettable party — built by a small Florida team who shows up early and stays late.
              </p>

              {/* Trusted by */}
              <div className="mt-7">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-background/40">
                  As trusted by
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-background/55">
                  <span className="font-display text-[14px] tracking-wide">Armature Works</span>
                  <span className="text-background/20">·</span>
                  <span className="font-display text-[14px] tracking-wide">The Vault</span>
                  <span className="text-background/20">·</span>
                  <span className="font-display text-[14px] tracking-wide">Oxford Exchange</span>
                  <span className="text-background/20">·</span>
                  <span className="font-display text-[14px] tracking-wide">Tampa Theatre</span>
                </div>
              </div>

              {/* Socials */}
              <div className="mt-8">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-background/40">
                  Follow the party
                </p>
                <div className="mt-3 flex items-center gap-2.5">
                  {[
                    { Icon: Instagram, label: "Instagram", handle: "@partyplanet" },
                    { Icon: Facebook, label: "Facebook", handle: "/partyplanettpa" },
                    { Icon: TikTokIcon, label: "TikTok", handle: "@partyplanet" },
                  ].map(({ Icon, label }) => (
                    <a
                      key={label}
                      href="#"
                      aria-label={`Party Planet on ${label}`}
                      className="group/sm flex h-10 w-10 items-center justify-center rounded-full bg-background/[0.07] text-background/85 ring-1 ring-background/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-sage hover:text-sage-foreground hover:ring-sage motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Visit the studio — 4 cols */}
            <div className="lg:col-span-4">
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-background/55">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden />
                Visit the studio
              </h3>

              <div className="mt-4 rounded-2xl bg-background/[0.05] p-5 ring-1 ring-background/10 backdrop-blur-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3 text-[13.5px] text-background/90">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden />
                      <div>
                        <p className="font-medium">123 Celebration Ave</p>
                        <p className="text-background/65">Tampa, FL 33602</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-sage" aria-hidden />
                      <a href="tel:+15551234567" className="font-medium transition-colors hover:text-background">
                        (555) 123-4567
                      </a>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 text-sage" aria-hidden />
                      <a href="mailto:hello@partyplanet.com" className="font-medium transition-colors hover:text-background">
                        hello@partyplanet.com
                      </a>
                    </div>
                  </div>

                  {/* Open pill */}
                  <div className="inline-flex shrink-0 items-center gap-2 rounded-full bg-sage/15 px-3 py-1.5 text-[11px] font-semibold text-sage ring-1 ring-sage/30 self-start">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60 motion-reduce:hidden" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sage" />
                    </span>
                    Open now
                  </div>
                </div>

                <div className="my-4 h-px bg-background/10" />

                <ul className="space-y-1.5 text-[12.5px] text-background/70">
                  <li className="flex justify-between"><span>Mon – Fri</span><span className="font-medium text-background/90">10am – 7pm</span></li>
                  <li className="flex justify-between"><span>Saturday</span><span className="font-medium text-background/90">10am – 7pm</span></li>
                  <li className="flex justify-between"><span>Sunday</span><span className="font-medium text-background/90">11am – 5pm</span></li>
                </ul>

                <a
                  href="#"
                  className="group/dir mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-sage transition-colors hover:text-background"
                >
                  Get directions
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/dir:translate-x-0.5 group-hover/dir:-translate-y-0.5 motion-reduce:transition-none" />
                </a>
              </div>
            </div>

            {/* Link columns — 3 cols, side by side */}
            <div className="lg:col-span-3 grid grid-cols-3 gap-6 sm:col-span-2 lg:gap-4">
              <FooterColumn title="Shop" links={shopLinks} />
              <FooterColumn title="Help" links={helpLinks} />
              <FooterColumn title="Company" links={companyLinks} />
            </div>
          </div>
        </div>

        {/* ===== Bottom bar ===== */}
        <div className="relative z-10 border-t border-background/10 bg-background/[0.02]">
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
              className="flex items-center gap-4 text-background/70"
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

const FooterColumn = ({ title, links }: { title: string; links: string[] }) => (
  <nav aria-labelledby={`footer-${title}`}>
    <h3
      id={`footer-${title}`}
      className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-background/55"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden />
      {title}
    </h3>
    <ul className="mt-4 space-y-2.5">
      {links.map((link) => (
        <li key={link}>
          <a
            href="#"
            className="group/lk inline-flex items-center text-[13.5px] text-background/85 transition-colors hover:text-background"
          >
            <span className="relative whitespace-nowrap">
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
