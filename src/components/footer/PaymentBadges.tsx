/**
 * Inline payment method "pills" used in the footer.
 * All marks are rendered as inline SVG so they stay crisp,
 * themable, and don't require external image files.
 */

const Pill = ({
  children,
  label,
  bg = "bg-foreground",
}: {
  children: React.ReactNode;
  label: string;
  bg?: string;
}) => (
  <span
    role="img"
    aria-label={label}
    className={`inline-flex h-7 w-11 items-center justify-center rounded-md ${bg} shadow-[0_1px_2px_rgba(15,23,42,0.15)] ring-1 ring-black/5`}
  >
    {children}
  </span>
);

export const PaymentBadges = () => (
  <div className="flex flex-wrap items-center gap-1.5">
    {/* Visa */}
    <Pill label="Visa" bg="bg-[#1A1F71]">
      <span className="font-display text-[11px] font-bold italic tracking-tight text-white">
        VISA
      </span>
    </Pill>

    {/* Mastercard */}
    <Pill label="Mastercard" bg="bg-white">
      <span className="relative inline-flex items-center">
        <span className="block h-3.5 w-3.5 rounded-full bg-[#EB001B]" />
        <span className="-ml-1.5 block h-3.5 w-3.5 rounded-full bg-[#F79E1B] mix-blend-multiply" />
      </span>
    </Pill>

    {/* American Express */}
    <Pill label="American Express" bg="bg-[#2E77BC]">
      <span className="text-[8px] font-bold uppercase leading-none tracking-tight text-white">
        Amex
      </span>
    </Pill>

    {/* Discover */}
    <Pill label="Discover" bg="bg-white">
      <span className="text-[8px] font-bold uppercase leading-none tracking-tight text-[#231F20]">
        Disc
      </span>
      <span className="ml-0.5 block h-2 w-2 rounded-full bg-[#FF6000]" />
    </Pill>

    {/* Apple Pay */}
    <Pill label="Apple Pay" bg="bg-black">
      <svg viewBox="0 0 24 24" className="h-3 w-3 fill-white" aria-hidden>
        <path d="M17.05 12.04c-.03-2.86 2.34-4.24 2.45-4.31-1.34-1.96-3.42-2.23-4.16-2.26-1.77-.18-3.46 1.04-4.36 1.04-.92 0-2.3-1.02-3.79-.99-1.95.03-3.75 1.13-4.75 2.87-2.03 3.51-.52 8.71 1.45 11.56.97 1.39 2.12 2.95 3.61 2.9 1.46-.06 2.01-.94 3.78-.94 1.76 0 2.27.94 3.79.91 1.57-.03 2.56-1.42 3.52-2.81 1.11-1.62 1.57-3.19 1.6-3.27-.04-.02-3.07-1.18-3.1-4.7zM14.21 3.6c.79-.96 1.32-2.29 1.18-3.6-1.14.05-2.52.76-3.34 1.71-.73.85-1.37 2.21-1.2 3.49 1.27.1 2.57-.65 3.36-1.6z"/>
      </svg>
      <span className="ml-0.5 text-[8px] font-semibold leading-none text-white">Pay</span>
    </Pill>

    {/* Google Pay */}
    <Pill label="Google Pay" bg="bg-white">
      <span className="text-[8px] font-bold uppercase leading-none tracking-tight">
        <span className="text-[#4285F4]">G</span>
        <span className="text-[#EA4335]">Pay</span>
      </span>
    </Pill>
  </div>
);

export default PaymentBadges;