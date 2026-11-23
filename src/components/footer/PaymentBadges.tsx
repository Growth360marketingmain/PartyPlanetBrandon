/**
 * Card brands accepted at checkout. Checkout takes cards only through Stripe,
 * so only card networks are listed here (no PayPal, wallets or BNPL).
 * Brand marks keep their official colors inside the SVGs.
 */
const Badge = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <li>
    <span
      role="img"
      aria-label={label}
      title={label}
      className="grid h-8 w-12 place-items-center rounded-[5px] border border-footer-rule bg-background"
    >
      {children}
    </span>
  </li>
);

const PaymentBadges = ({ className = "" }: { className?: string }) => (
  <ul aria-label="Accepted payment methods" className={`flex flex-wrap items-center gap-2 ${className}`}>
    <Badge label="Visa">
      <svg viewBox="0 0 44 16" className="h-[12px] w-auto" aria-hidden="true">
        <text
          x="22"
          y="13.5"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="16"
          fontStyle="italic"
          fontWeight="800"
          fill="#1A1F71"
          letterSpacing="0.5"
        >
          VISA
        </text>
      </svg>
    </Badge>
    <Badge label="Mastercard">
      <svg viewBox="0 0 32 20" className="h-[18px] w-auto" aria-hidden="true">
        <circle cx="11" cy="10" r="9" fill="#EB001B" />
        <circle cx="21" cy="10" r="9" fill="#F79E1B" />
        <path fill="#FF5F00" d="M16 2.5a9 9 0 0 1 0 15 9 9 0 0 1 0-15Z" />
      </svg>
    </Badge>
    <Badge label="American Express">
      <svg viewBox="0 0 40 24" className="h-[20px] w-auto" aria-hidden="true">
        <rect width="40" height="24" rx="3" fill="#1F72CD" />
        <text
          x="20"
          y="15.5"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="9"
          fontWeight="700"
          fill="#FFFFFF"
          letterSpacing="0.3"
        >
          AMEX
        </text>
      </svg>
    </Badge>
    <Badge label="Discover">
      <svg viewBox="0 0 80 16" className="h-[8px] w-auto" aria-hidden="true">
        <text x="0" y="13" fontFamily="Arial, Helvetica, sans-serif" fontSize="14" fontWeight="700" fill="#231F20">
          DISC
        </text>
        <circle cx="40.5" cy="8" r="6" fill="#F48120" />
        <text x="47.5" y="13" fontFamily="Arial, Helvetica, sans-serif" fontSize="14" fontWeight="700" fill="#231F20">
          VER
        </text>
      </svg>
    </Badge>
  </ul>
);

export default PaymentBadges;
