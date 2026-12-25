import { Link } from "react-router-dom";
import logo from "@/assets/party-planet-logo.png?w=400&format=webp";
import halloweenLogo from "@/assets/party-planet-logo-halloween.png?w=400&format=webp";
import christmasLogo from "@/assets/party-planet-logo-christmas.png?w=400&format=webp";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";

type Size = "sm" | "header" | "default" | "lg";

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
  // Site header: compact so product content starts higher on the page.
  header: "h-16 sm:h-[72px] lg:h-[84px] max-w-[210px] sm:max-w-[240px] lg:max-w-[280px]",
  default: "h-20 sm:h-24 md:h-28 lg:h-32 max-w-[240px] sm:max-w-[280px] md:max-w-[320px] lg:max-w-[360px]",
  lg: "h-32 sm:h-36 md:h-40 max-w-[380px] md:max-w-[440px]",
};

// The holiday artwork is square, unlike the regular wide logo. Reserve its
// native proportions instead of squeezing it into the regular logo's frame.
const CHRISTMAS_SIZES: Record<Size, string> = {
  sm: "w-20 h-auto aspect-square",
  header: "w-[68px] sm:w-[78px] lg:w-[92px] h-auto aspect-square",
  default: "w-[104px] sm:w-32 md:w-36 lg:w-40 h-auto aspect-square",
  lg: "w-40 sm:w-44 md:w-48 h-auto aspect-square",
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
      className={`${christmas.active ? CHRISTMAS_SIZES[size] : `${SIZES[size]} w-auto ${size === "header" ? "my-[-0.5rem] scale-[1.2] origin-center" : "my-[-1rem]"}`} block shrink-0 object-contain ${className}`}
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
