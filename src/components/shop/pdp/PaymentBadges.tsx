import { Lock } from "lucide-react";

const Mark = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <span
    aria-label={label}
    className="inline-flex h-7 min-w-[42px] items-center justify-center rounded-md border border-border-subtle/80 bg-card px-2 text-foreground/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-sage/30 hover:text-foreground hover:shadow-[0_4px_10px_-4px_rgba(15,23,42,0.12)]"
  >
    {children}
  </span>
);

export const PaymentBadges = () => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle/70 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.35),hsl(var(--sage-soft)/0.05))] px-3.5 py-2.5">
    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-foreground/65">
      <Lock className="h-3 w-3 text-sage" strokeWidth={2.5} />
      Secure checkout
    </span>
    <div className="flex items-center gap-1.5">
      <Mark label="Visa">
        <span className="font-extrabold tracking-tight text-[12px] text-[#1A1F71]">VISA</span>
      </Mark>
      <Mark label="Mastercard">
        <svg viewBox="0 0 32 20" className="h-3.5 w-auto">
          <circle cx="13" cy="10" r="6.5" fill="#EB001B" />
          <circle cx="19" cy="10" r="6.5" fill="#F79E1B" opacity="0.9" />
        </svg>
      </Mark>
      <Mark label="American Express">
        <span className="font-extrabold tracking-tight text-[10px] text-[#006FCF]">AMEX</span>
      </Mark>
      <Mark label="PayPal">
        <span className="font-bold italic tracking-tight text-[11px]">
          <span className="text-[#003087]">Pay</span>
          <span className="text-[#009CDE]">Pal</span>
        </span>
      </Mark>
      <Mark label="Apple Pay">
        <svg viewBox="0 0 24 10" className="h-3 w-auto" fill="currentColor">
          <path d="M4.4 1.7c.4-.5.7-1.2.6-1.9-.6 0-1.4.4-1.8 1-.4.5-.7 1.2-.6 1.9.7.1 1.4-.4 1.8-1zM5 2.7c-1 0-1.8.6-2.3.6S1.4 2.7.6 2.7c-1 0-2 .6-2.5 1.6-1.1 1.9-.3 4.7.8 6.3.5.8 1.1 1.6 1.9 1.6.8 0 1.1-.5 2-.5s1.2.5 2 .5c.9 0 1.4-.8 1.9-1.5.6-.8.9-1.7.9-1.7-.1 0-1.7-.6-1.7-2.4 0-1.5 1.2-2.2 1.3-2.3-.7-1-1.7-1.1-2.1-1.2-1-.1-1.7.5-2.2.5z" transform="translate(3 -1)" />
          <text x="11" y="7.5" fontSize="6" fontWeight="700" fontFamily="system-ui, -apple-system, sans-serif">Pay</text>
        </svg>
      </Mark>
    </div>
  </div>
);

export default PaymentBadges;