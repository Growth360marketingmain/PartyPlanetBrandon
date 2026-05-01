import { Link } from "react-router-dom";

export const SidebarPromoCard = () => (
  <Link
    to="/shop"
    className="group relative block overflow-hidden rounded-[10px] bg-sage-soft/70 ring-1 ring-sage/15 transition-shadow hover:shadow-card"
  >
    {/* Decorative balloon-bottle silhouette */}
    <svg
      aria-hidden
      viewBox="0 0 200 240"
      className="pointer-events-none absolute -right-3 bottom-0 h-[110%] w-auto opacity-90"
    >
      <defs>
        <linearGradient id="bottle" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9bbf9a" />
          <stop offset="1" stopColor="#6c9e74" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="200" rx="55" ry="18" fill="#7fae7d" opacity="0.35" />
      <circle cx="50" cy="185" r="42" fill="#a4cf6f" />
      <circle cx="80" cy="205" r="30" fill="#c2dd8a" />
      <rect x="118" y="40" width="46" height="160" rx="14" fill="url(#bottle)" />
      <rect x="124" y="20" width="34" height="28" rx="4" fill="#3a5d3f" />
      <rect x="126" y="80" width="30" height="80" rx="3" fill="#ffffff" opacity="0.85" />
      <text
        x="141"
        y="125"
        fontFamily="Inter, sans-serif"
        fontSize="11"
        fontWeight="800"
        fill="#3a5d3f"
        textAnchor="middle"
      >
        PARTY
      </text>
    </svg>

    <div className="relative px-5 pb-16 pt-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sage">
        Buy 1 Get 1 Free
      </p>
      <h3 className="mt-1.5 font-display text-[22px] font-semibold leading-[1.05] text-foreground">
        Unbeatable
        <br />
        Quality
      </h3>
      <span className="mt-3 inline-flex items-center rounded-full bg-sage px-4 py-1.5 text-[12px] font-semibold text-sage-foreground transition-colors group-hover:bg-sage/90">
        Shop Now
      </span>
    </div>
  </Link>
);

export default SidebarPromoCard;