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
    <footer className="relative w-full bg-party-green text-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 pt-10 sm:px-6 md:pt-12 lg:px-10">
        {/* Top row — brand + newsletter side by side */}
        <div className="grid items-center gap-6 md:grid-cols-12 md:gap-10">
          <Link
            to="/"
            aria-label="Party Planet — home"
            className="-my-2 inline-flex md:col-span-4"
          >
            <BrandLogo size="default" />
          </Link>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full items-stretch gap-2 md:col-span-8"
          >
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <div className="relative flex-1">
              <input
                id="footer-email"
                type="email"
                required
                placeholder="Join the list — new drops, party tips, Tampa-only deals"
                className="h-11 w-full rounded-full border border-background/25 bg-background/10 px-5 text-[13.5px] text-background placeholder:text-background/60 backdrop-blur focus:border-background focus:bg-background focus:text-foreground focus:outline-none focus:ring-2 focus:ring-background/40 focus:placeholder:text-foreground/40"
              />
            </div>
            <button
              type="submit"
              className="group inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-background px-5 text-[13px] font-semibold tracking-tight text-party-green transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background"
            >
              Sign Up
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>

        {/* Hairline */}
        <div className="mt-8 h-px w-full bg-background/15 md:mt-10" />

        {/* Link columns + trust block */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 py-8 sm:grid-cols-4 md:py-10">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="font-display text-[14px] font-semibold tracking-tight text-background">
                {col.title}
              </h3>
              <ul className="mt-3.5 space-y-2 text-[13.5px] text-background/75">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      className="inline-block transition-colors duration-200 hover:text-background"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Trust column — socials + safe checkout */}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="font-display text-[14px] font-semibold tracking-tight text-background">
              Follow us
            </h3>
            <div className="mt-3.5 flex items-center gap-2">
              {SOCIALS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full bg-background/10 text-background ring-1 ring-background/20 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-background hover:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background"
                >
                  <Icon className="h-[16px] w-[16px]" />
                </a>
              ))}
            </div>

            <div className="mt-6 inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-tight text-background">
              <Lock className="h-3 w-3" strokeWidth={2.5} />
              Safe &amp; Secure Checkout
            </div>
            <div className="mt-2.5">
              <PaymentBadges />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-background/15 bg-party-green-deep">
        <div className="mx-auto flex w-full max-w-[1450px] flex-col items-start justify-between gap-2 px-4 py-5 text-[12px] text-background/70 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <p>
            © {year} Party Planet · Tampa, FL — Made with{" "}
            <span aria-hidden>♥</span> for great parties.
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {["Privacy", "Terms", "Cookies"].map((l) => (
              <li key={l}>
                <a
                  href="#"
                  className="transition-colors duration-200 hover:text-background"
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