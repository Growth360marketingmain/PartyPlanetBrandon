import { Link } from "react-router-dom";
import { Shirt, Skull, VenetianMask, Sparkles, CloudFog, Droplet, Ghost } from "lucide-react";

const LINKS = [
  { label: "Costumes", Icon: Shirt, href: "/shop/costumes" },
  { label: "Animatronics", Icon: Skull, href: "/shop/decorations-props-animatronics" },
  { label: "Masks", Icon: VenetianMask, href: "/search?q=mask" },
  { label: "Wigs", Icon: Sparkles, href: "/search?q=wig" },
  { label: "Fog Machines", Icon: CloudFog, href: "/search?q=fog" },
  { label: "Fake Blood", Icon: Droplet, href: "/search?q=blood" },
  { label: "Balloons", Icon: Ghost, href: "/shop/halloween-balloons" },
];

/** Horizontal Halloween quick-shop chips — helps shoppers jump straight in. */
const HalloweenQuickShop = () => (
  <nav aria-label="Shop Halloween" className="relative z-10 bg-hw-bg">
    <ul className="mx-auto flex w-full max-w-[1450px] snap-x gap-2 overflow-x-auto px-4 py-3 sm:py-3.5 sm:justify-center sm:px-6 [scrollbar-width:none]">
      {LINKS.map((l) => (
        <li key={l.label} className="shrink-0 snap-start">
          <Link
            to={l.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-hw-orange/35 bg-hw-surface min-h-[40px] px-4 py-2 text-[13px] font-semibold text-hw-ghost transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-hw-orange hover:text-hw-orange hover:shadow-[0_8px_24px_-10px_hsl(var(--hw-orange)/0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hw-orange"
          >
            <l.Icon aria-hidden className="h-3.5 w-3.5 text-hw-orange" strokeWidth={2.25} />
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default HalloweenQuickShop;
