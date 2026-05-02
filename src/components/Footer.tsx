import { Link } from "react-router-dom";
import { ArrowRight, Facebook, Instagram, Lock } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";
import PaymentBadges from "@/components/footer/PaymentBadges";

/**
 * Footer — multi-column layout:
 *   • top bar:    brand + social links
 *   • mid grid:   3 link columns + newsletter card
 *   • mid extras: safe-checkout strip with payment pills
 *   • bottom bar: copyright + legal links
 */

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

type LinkItem = { label: string; href: string };

const COLUMNS: { title: string; items: LinkItem[] }[] = [
  {
    title: "Get to Know Us",
    items: [
      { label: "About Us", href: "#" },
      { label: "Our Story", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
      { label: "Contact Us", href: "#" },
    ],
  },
  {
    title: "Shop",
    items: [
      { label: "Balloons", href: "/shop?category=balloons" },
      { label: "Costumes", href: "/shop?category=costumes" },
      { label: "Party Supplies", href: "#" },
      { label: "Decorations", href: "#" },
      { label: "Gift Cards", href: "#" },
    ],
  },
  {
    title: "Help",
    items: [
      { label: "Track Order", href: "#" },
      { label: "Delivery Info", href: "#" },
      { label: "Returns", href: "#" },
      { label: "FAQs", href: "#" },
      { label: "Contact", href: "#" },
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
    <footer className="relative w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 lg:px-10">
        {/* Top bar — brand + socials */}
        <div className="flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center md:py-12">
          <Link to="/" aria-label="Party Planet — home" className="-my-2 inline-flex">
            <BrandLogo size="default" />
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-[13px] font-medium tracking-tight text-foreground/70">
              Follow us
            </span>
            <div className="flex items-center gap-2">
              {SOCIALS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-background transition-all duration-200 hover:-translate-y-0.5 hover:bg-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Hairline */}
        <div className="h-px w-full bg-foreground/10" />

        {/* Mid grid — link columns + newsletter */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-12 md:grid-cols-3 md:py-14 lg:grid-cols-12">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="lg:col-span-2">
              <h3 className="font-display text-[15px] font-semibold tracking-tight text-foreground">
                {col.title}
              </h3>
              <ul className="mt-5 space-y-3 text-[13.5px] text-foreground/65">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      className="inline-block transition-colors duration-200 hover:text-sage"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Newsletter card + payments — spans wider on desktop */}
          <div className="col-span-2 md:col-span-3 lg:col-span-6">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="rounded-2xl bg-foreground/[0.04] p-6 ring-1 ring-foreground/10 sm:p-7"
            >
              <h3 className="font-display text-[22px] font-medium leading-tight tracking-tight text-foreground sm:text-[24px]">
                Stay in the loop <span aria-hidden>🎈</span>
              </h3>
              <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-foreground/60">
                Join our list for new arrivals, party tips, and the occasional
                Tampa-only deal. No spam, ever.
              </p>
              <div className="mt-5 flex w-full items-stretch gap-2">
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  placeholder="Your email address"
                  className="h-11 min-w-0 flex-1 rounded-full border border-foreground/15 bg-background px-5 text-[13.5px] text-foreground placeholder:text-foreground/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
                />
                <button
                  type="submit"
                  className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-sage px-5 text-[13px] font-semibold tracking-tight text-background transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_hsl(var(--sage)/0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Sign Up
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </form>

            {/* Safe & Secure Checkout */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-tight text-foreground">
                <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
                Safe &amp; Secure Checkout
              </div>
              <PaymentBadges />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-foreground/10">
        <div className="mx-auto flex w-full max-w-[1450px] flex-col items-start justify-between gap-2 px-4 py-5 text-[12px] text-foreground/55 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <p>
            © {year} Party Planet · Tampa, FL — Made with{" "}
            <span className="text-sage" aria-hidden>♥</span> for great parties.
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {["Privacy", "Terms", "Cookies"].map((l) => (
              <li key={l}>
                <a
                  href="#"
                  className="transition-colors duration-200 hover:text-foreground"
                >
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;