import { Link } from "react-router-dom";
import { Instagram } from "lucide-react";

/**
 * Minimal footer:
 * - One infinite horizontal marquee row of party words/icons
 * - Compact bottom bar with brand, links, socials, legal
 */

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

const MARQUEE_ITEMS = [
  "Balloons",
  "Costumes",
  "Piñatas",
  "Confetti",
  "Cakes",
  "Streamers",
  "Tampa, FL",
  "Since 2008",
];

const MarqueeRow = () => {
  // Repeat the items so the loop is seamless
  const loop = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="relative flex overflow-hidden border-y border-foreground/10 bg-foreground py-6 text-background">
      <div className="flex shrink-0 animate-[marquee_28s_linear_infinite] items-center gap-12 pr-12 motion-reduce:animate-none">
        {loop.map((word, i) => (
          <span key={`a-${i}`} className="flex items-center gap-12">
            <span className="font-display text-[42px] font-light italic leading-none md:text-[64px]">
              {word}
            </span>
            <span className="text-sage" aria-hidden>
              ✦
            </span>
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="flex shrink-0 animate-[marquee_28s_linear_infinite] items-center gap-12 pr-12 motion-reduce:animate-none"
      >
        {loop.map((word, i) => (
          <span key={`b-${i}`} className="flex items-center gap-12">
            <span className="font-display text-[42px] font-light italic leading-none md:text-[64px]">
              {word}
            </span>
            <span className="text-sage">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

const Footer = () => {
  const year = new Date().getFullYear();

  const links = ["Shop", "About", "Contact", "Delivery", "Returns"];
  const legal = ["Privacy", "Terms", "Cookies"];

  return (
    <footer className="relative w-full" style={{ background: "hsl(var(--background))" }}>
      <MarqueeRow />

      <div className="mx-auto flex w-full max-w-[1450px] flex-col items-start justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center">
        {/* Brand */}
        <Link
          to="/"
          className="font-display text-[20px] italic tracking-tight text-foreground"
        >
          Party Planet<span className="text-sage">.</span>
        </Link>

        {/* Links */}
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] text-foreground/70">
            {links.map((l) => (
              <li key={l}>
                <Link to="#" className="transition-colors hover:text-foreground">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Socials */}
        <div className="flex items-center gap-2">
          {[
            { Icon: Instagram, label: "Instagram" },
            { Icon: TikTokIcon, label: "TikTok" },
          ].map(({ Icon, label }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              className="grid h-9 w-9 place-items-center rounded-full border border-foreground/15 text-foreground/70 transition-colors hover:border-foreground/60 hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>

      {/* Bottom legal */}
      <div className="border-t border-foreground/10">
        <div className="mx-auto flex w-full max-w-[1450px] flex-col items-start justify-between gap-2 px-4 py-4 text-[12px] text-foreground/50 sm:flex-row sm:items-center sm:px-6">
          <p>© {year} Party Planet · Tampa, FL</p>
          <ul className="flex flex-wrap gap-x-5">
            {legal.map((l) => (
              <li key={l}>
                <a href="#" className="transition-colors hover:text-foreground">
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