// Quiet, monochrome row of payment marks. No card, no label, no shouting.
const Mark = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <span
    aria-label={label}
    className="inline-flex h-5 items-center text-foreground/45"
  >
    {children}
  </span>
);

export const PaymentBadges = () => (
  <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.18em] text-foreground/45">
    <span>Secure checkout</span>
    <span className="h-px flex-1 bg-border-subtle" aria-hidden />
    <div className="flex items-center gap-3.5">
      <Mark label="Visa">
        <span className="font-bold tracking-tight text-[13px]">VISA</span>
      </Mark>
      <Mark label="Mastercard">
        <svg viewBox="0 0 32 20" className="h-4 w-auto" fill="currentColor">
          <circle cx="13" cy="10" r="6.5" />
          <circle cx="19" cy="10" r="6.5" opacity="0.55" />
        </svg>
      </Mark>
      <Mark label="American Express">
        <span className="font-bold tracking-tight text-[11px]">AMEX</span>
      </Mark>
      <Mark label="PayPal">
        <span className="font-bold tracking-tight text-[12px] italic">PayPal</span>
      </Mark>
      <Mark label="Apple Pay">
        <svg viewBox="0 0 24 12" className="h-3 w-auto" fill="currentColor">
          <path d="M3.4 3.5c.5-.6.8-1.4.7-2.2-.7 0-1.5.5-2 1.1-.4.5-.8 1.3-.7 2.1.7.1 1.5-.4 2-1zM4 4.6c-1.1 0-2.1.6-2.6.6S.2 4.6-.7 4.6c-1.2 0-2.3.7-2.9 1.8-1.2 2.2-.3 5.4.9 7.2.6.9 1.3 1.8 2.2 1.8.9 0 1.2-.6 2.3-.6 1.1 0 1.4.6 2.3.6 1 0 1.6-.9 2.2-1.7.7-1 1-2 1-2-.1 0-1.9-.7-1.9-2.8 0-1.7 1.4-2.5 1.5-2.6-.8-1.2-2-1.3-2.4-1.4-1.1-.1-2 .6-2.5.6z" transform="translate(4 -2)" />
        </svg>
      </Mark>
    </div>
  </div>
);

export default PaymentBadges;