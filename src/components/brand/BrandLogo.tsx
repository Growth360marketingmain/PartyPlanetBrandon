import { Link } from "react-router-dom";
import logo from "@/assets/party-planet-logo.svg";

type Size = "sm" | "default" | "lg";

interface BrandLogoProps {
  size?: Size;
  withTagline?: boolean;
  variant?: "light" | "dark";
  className?: string;
  asLink?: boolean;
}

const SIZES: Record<Size, string> = {
  sm: "h-10 max-w-[120px]",
  default: "h-12 sm:h-14 md:h-16 lg:h-[72px] max-w-[180px] sm:max-w-[200px] md:max-w-[220px] lg:max-w-[240px]",
  lg: "h-20 sm:h-24 md:h-28 max-w-[280px] md:max-w-[320px]",
};

const BrandLogo = ({ size = "default", className = "", asLink = true }: BrandLogoProps) => {
  const img = (
    <img
      src={logo}
      alt="Party Planet"
      className={`${SIZES[size]} w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-hover:rotate-[-2deg] ${className}`}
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
