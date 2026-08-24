type CobwebProps = {
  /** Which corner the web hangs from */
  corner?: "tl" | "tr" | "bl" | "br";
  className?: string;
};

const cornerClass: Record<NonNullable<CobwebProps["corner"]>, string> = {
  tl: "top-0 left-0",
  tr: "top-0 right-0 -scale-x-100",
  bl: "bottom-0 left-0 -scale-y-100",
  br: "bottom-0 right-0 -scale-x-100 -scale-y-100",
};

/** Decorative corner cobweb. Purely presentational, never interactive. */
const Cobweb = ({ corner = "tl", className = "" }: CobwebProps) => (
  <svg
    aria-hidden
    viewBox="0 0 120 120"
    className={`pointer-events-none absolute z-[3] h-16 w-16 sm:h-24 sm:w-24 opacity-60 text-hw-web ${cornerClass[corner]} ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.1"
    strokeLinecap="round"
  >
    {/* radials */}
    <path d="M0 0 L120 0 M0 0 L0 120 M0 0 L96 40 M0 0 L40 96 M0 0 L72 72" />
    {/* arcs */}
    <path d="M24 0 Q18 18 0 24" />
    <path d="M48 0 Q34 34 0 48" />
    <path d="M76 0 Q52 52 0 76" />
    <path d="M104 0 Q70 70 0 104" />
  </svg>
);

export default Cobweb;
