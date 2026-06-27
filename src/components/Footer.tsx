import { Link } from "react-router-dom";
import { Facebook, Instagram, Music2 } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";

/**
 * Footer — minimal Relume-style layout.
 *   • Brand + newsletter (left)
 *   • Shop / Help link columns (middle)
 *   • Follow us social column (right)
 *   • Thin bottom bar with copyright + legal
 */

type LinkItem = { label: string; href: string };

const SHOP: LinkItem[] = [
  { label: "Balloons", href: "/shop/balloons" },
  { label: "Birthday", href: "/shop/birthdays" },
  { label: "Graduation", href: "/shop/graduation" },
  { label: "Costumes", href: "/shop/costumes" },
  { label: "Seasonal & Holiday", href: "/shop/seasonal" },
  { label: "Themes & Occasions", href: "/shop/themes-occasions" },
];

const HELP: LinkItem[] = [
  { label: "Contact", href: "/contact" },
  { label: "Delivery Info", href: "/contact" },
  { label: "Returns", href: "/contact" },
  { label: "Track Order", href: "/contact" },
  { label: "FAQs", href: "/contact" },
  { label: "About", href: "/about" },
];

const SOCIALS = [
  { Icon: Facebook, label: "Facebook", href: "#" },
  { Icon: Instagram, label: "Instagram", href: "#" },
  { Icon: Music2, label: "TikTok", href: "#" },
];

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="w-full bg-[hsl(var(--footer-surface))] pt-16 pb-10 md:pt-20">
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* ── Top grid ── */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
          {/* Brand + newsletter */}
          <div className="md:col-span-6 lg:col-span-5">
            <Link to="/" aria-label="Party Planet — home" className="inline-flex">
              <BrandLogo size="default" />
            </Link>
            <p className="mt-6 max-w-[44ch] text-[14px] leading-relaxed text-foreground/70">
              Join our newsletter to stay up to date on new arrivals and party inspiration.
            </p>

            <form
              className="mt-5 flex w-full max-w-md items-stretch gap-2"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                required
                placeholder="Enter your email"
                aria-label="Email address"
                className="min-w-0 flex-1 rounded-md border border-foreground/20 bg-background px-4 py-2.5 text-[14px] text-foreground placeholder:text-foreground/45 focus:border-foreground/60 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-md border border-foreground/20 bg-background px-5 py-2.5 text-[14px] font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                Subscribe
              </button>
            </form>

            <p className="mt-4 max-w-md text-[12px] leading-relaxed text-foreground/55">
              By subscribing you agree to our{" "}
              <Link to="/contact" className="underline underline-offset-2 hover:text-foreground">
                Privacy Policy
              </Link>{" "}
              and consent to receive updates from Party Planet.
            </p>
          </div>

          {/* Shop */}
          <nav aria-label="Shop" className="md:col-span-2">
            <h3 className="text-[14px] font-bold text-foreground">Shop</h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              {SHOP.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="text-foreground/75 transition-colors hover:text-foreground hover:underline underline-offset-4">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label="Help" className="md:col-span-2">
            <h3 className="text-[14px] font-bold text-foreground">Help</h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              {HELP.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="text-foreground/75 transition-colors hover:text-foreground hover:underline underline-offset-4">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Follow us */}
          <div className="md:col-span-2 lg:col-span-3">
            <h3 className="text-[14px] font-bold text-foreground">Follow us</h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              {SOCIALS.map(({ Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    className="group inline-flex items-center gap-3 text-foreground/85 transition-colors hover:text-foreground"
                  >
                    <span className="grid h-6 w-6 place-items-center text-foreground">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </span>
                    <span className="hover:underline underline-offset-4">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="mt-16 border-t border-foreground/15 pt-6 md:mt-20">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <p className="text-[13px] text-foreground/70">
              © {CURRENT_YEAR} Party Planet. All rights reserved.
            </p>
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[13px]">
              <li>
                <Link to="/contact" className="text-foreground underline underline-offset-4 hover:opacity-70">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-foreground underline underline-offset-4 hover:opacity-70">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-foreground underline underline-offset-4 hover:opacity-70">
                  Cookies Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
