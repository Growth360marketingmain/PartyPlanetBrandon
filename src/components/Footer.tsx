import { Link } from "react-router-dom";
import { Facebook, Instagram } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";

/**
 * Footer — minimal Relume-style layout.
 *   • Brand + newsletter (left)
 *   • Shop / Help link columns (middle)
 *   • Follow us social column (right)
 *   • Thin bottom bar with copyright + legal
 */

/** Minimal Yelp burst icon (not in Lucide) */
const YelpIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm4.5-12.5l-2.1 1.8 1.2 3.4c.2.5-.1 1-.6 1.1-.3.1-.6 0-.8-.2l-2.6-2.4-.7 3.3c-.1.5-.6.8-1.1.7-.5-.1-.8-.6-.7-1.1l1-4.5-3.2 1c-.5.1-1-.2-1.1-.7-.1-.5.2-1 .7-1.1l4.2-1.3-3-2.8c-.4-.3-.4-.9-.1-1.2.3-.3.8-.4 1.2-.1l3.6 3.3 1.5-3.8c.2-.5.7-.7 1.2-.5.5.2.7.7.5 1.2l-1.8 4.6 2.4-2c.4-.3 1-.3 1.3.1.3.4.3.9-.1 1.2z" />
  </svg>
);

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
  { label: "Delivery", href: "/delivery" },
  { label: "Returns & Refunds", href: "/returns" },
  { label: "FAQs", href: "/faqs" },
  { label: "About", href: "/about" },
];

const SOCIALS = [
  { Icon: Facebook, label: "Facebook", href: "https://www.facebook.com/partyplanetbrandon/" },
  { Icon: Instagram, label: "Instagram", href: "https://www.instagram.com/partyplanetbrandon/?hl=en" },
  { Icon: YelpIcon, label: "Yelp", href: "https://www.yelp.com/biz/party-planet-brandon" },
];

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="w-full bg-[hsl(var(--footer-surface))] pt-12 pb-24 sm:pb-10 md:pt-16 lg:pt-20">
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* ── Top section ── */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand + newsletter */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link to="/" aria-label="Party Planet — home" className="inline-flex">
              <BrandLogo size="default" />
            </Link>
            <p className="mt-5 max-w-[44ch] text-[14px] leading-relaxed text-foreground/70">
              Join our newsletter to stay up to date on new arrivals and party inspiration.
            </p>

            <form
              className="mt-4 flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-stretch"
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

            <p className="mt-3 max-w-md text-[12px] leading-relaxed text-foreground/55">
              By subscribing you agree to our{" "}
              <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">
                Privacy Policy
              </Link>{" "}
              and consent to receive updates from Party Planet.
            </p>
          </div>

          {/* Shop */}
          <nav aria-label="Shop" className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-foreground">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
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
          <nav aria-label="Help" className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-foreground">Help</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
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
          <div className="lg:col-span-3">
            <h3 className="text-[14px] font-bold text-foreground">Follow us</h3>
            <ul className="mt-4 flex flex-wrap gap-3 sm:flex-col sm:gap-2.5">
              {SOCIALS.map(({ Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="group inline-flex items-center gap-3 rounded-full border border-foreground/15 bg-background/60 px-3.5 py-2 text-[13px] text-foreground/85 transition-colors hover:border-foreground/30 hover:text-foreground sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0"
                  >
                    <span className="grid h-5 w-5 place-items-center">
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
        <div className="mt-12 border-t border-foreground/15 pt-6 md:mt-16">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-center text-[13px] text-foreground/70 sm:text-left">
              © {CURRENT_YEAR} Party Planet. All rights reserved.
            </p>
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] sm:justify-end">
              <li>
                <Link to="/privacy" className="text-foreground underline underline-offset-4 hover:opacity-70">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-foreground underline underline-offset-4 hover:opacity-70">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="text-foreground underline underline-offset-4 hover:opacity-70">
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
