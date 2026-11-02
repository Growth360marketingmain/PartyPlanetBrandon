import { Link } from "react-router-dom";
import logo from "@/assets/party-planet-logo.png";
import halloweenLogo from "@/assets/party-planet-logo-halloween.png";
import christmasLogo from "@/assets/party-planet-logo-christmas.png";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";

type Size = "sm" | "default" | "lg";

interface BrandLogoProps {
  size?: Size;
  withTagline?: boolean;
  variant?: "light" | "dark";
  className?: string;
  asLink?: boolean;
  forceHalloween?: boolean;
}

const SIZES: Record<Size, string> = {
  sm: "h-16 max-w-[160px]",
  default: "h-20 sm:h-24 md:h-28 lg:h-32 max-w-[240px] sm:max-w-[280px] md:max-w-[320px] lg:max-w-[360px]",
  lg: "h-32 sm:h-36 md:h-40 max-w-[380px] md:max-w-[440px]",
};

const BrandLogo = ({ size = "default", className = "", asLink = true, forceHalloween }: BrandLogoProps) => {
  const christmas = useChristmasSeason();
  const halloween = useHalloweenSeason();
  // Christmas wins the Nov 1 overlap window: the Halloween season turns off
  // later (04:00 UTC) than the Christmas season turns on.
  const activeLogo = christmas.active ? christmasLogo : forceHalloween || halloween.active ? halloweenLogo : logo;

  const img = (
    <img
      src={activeLogo}
      alt="Party Planet"
      className={`${SIZES[size]} w-auto object-contain my-[-1rem] drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-hover:rotate-[-2deg] ${className}`}
      draggable={false}
    />
  );

  const wrapperCls = "group inline-flex shrink-0 select-none";

  if (!asLink) return <span className={wrapperCls}>{img}</span>;
  return (
    <Link to="/" aria-label="Party Planet home" className={wrapperCls}>
      {img}
    </Link>
  );
};

export default BrandLogo;
