import { forwardRef, type SVGProps } from "react";

/**
 * Lucide-style line icon of a party balloon (with knot + string).
 * Uses currentColor so it inherits text color exactly like Lucide icons.
 */
export const BalloonIcon = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement> & { strokeWidth?: number }>(
  ({ strokeWidth = 2, width = 24, height = 24, ...props }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {/* Balloon body */}
      <path d="M12 2c3.5 0 6 3 6 6.5 0 3.6-2.5 6.8-6 7.5-3.5-.7-6-3.9-6-7.5C6 5 8.5 2 12 2Z" />
      {/* Knot */}
      <path d="M10.8 16l1.2 2 1.2-2" />
      {/* String */}
      <path d="M12 18c-.8 1.2.8 2.8 0 4" />
    </svg>
  )
);
BalloonIcon.displayName = "BalloonIcon";

export default BalloonIcon;