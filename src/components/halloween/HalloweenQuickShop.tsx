import { Link } from "react-router-dom";

const LINKS = [
  { label: "Costumes", emoji: "🧛", href: "/shop/costumes" },
  { label: "Animatronics", emoji: "💀", href: "/shop/decorations-props-animatronics" },
  { label: "Masks", emoji: "🎭", href: "/search?q=mask" },
  { label: "Wigs", emoji: "🧙", href: "/search?q=wig" },
  { label: "Fog Machines", emoji: "🌫️", href: "/search?q=fog" },
  { label: "Fake Blood", emoji: "🩸", href: "/search?q=blood" },
  { label: "Balloons", emoji: "🎃", href: "/shop/halloween-balloons" },
];

/** Horizontal Halloween quick-shop chips — helps shoppers jump straight in. */
const HalloweenQuickShop = () => (
  <nav aria-label="Shop Halloween" className="relative z-10 bg-hw-bg">
    <ul className="mx-auto flex w-full max-w-[1450px] gap-2 overflow-x-auto px-3 py-3 sm:justify-center sm:px-6 [scrollbar-width:none]">
      {LINKS.map((l) => (
        <li key={l.label} className="shrink-0">
          <Link
            to={l.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-hw-orange/35 bg-hw-surface px-3.5 py-1.5 text-[13px] font-semibold text-hw-ghost transition-colors hover:border-hw-orange hover:text-hw-orange"
          >
            <span aria-hidden>{l.emoji}</span>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default HalloweenQuickShop;
