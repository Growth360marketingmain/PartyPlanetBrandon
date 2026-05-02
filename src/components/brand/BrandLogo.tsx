import { Link } from "react-router-dom";
import logo from "@/assets/party-planet-logo.png";

type Size = "sm" | "default" | "lg";

interface BrandLogoProps {
  size?: Size;
  withTagline?: boolean;
  variant?: "light" | "dark";
  className?: string;
  asLink?: boolean;
}

const SIZES: Record<Size, string> = {
  sm: "h-12",
  default: "h-16 sm:h-20 md:h-24",
  lg: "h-24 sm:h-28",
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
