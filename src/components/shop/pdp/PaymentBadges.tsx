const Badge = ({ label, bg, fg, children }: { label: string; bg: string; fg: string; children: React.ReactNode }) => (
  <span
    aria-label={label}
    className="inline-flex h-7 w-11 items-center justify-center rounded-[5px] text-[10px] font-bold tracking-wide ring-1 ring-black/5"
    style={{ background: bg, color: fg }}
  >
    {children}
  </span>
);

export const PaymentBadges = () => (
  <div className="rounded-[10px] border border-header-border bg-white px-4 py-3 text-center">
    <div className="relative mb-2 flex items-center justify-center">
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-header-border" aria-hidden />
      <span className="relative bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
        Guaranteed <span className="text-sage">Safe</span> Checkout
      </span>
    </div>
    <div className="flex items-center justify-center gap-2">
      <Badge label="Visa" bg="#1a1f71" fg="#ffffff">VISA</Badge>
      <Badge label="Mastercard" bg="#ffffff" fg="#222">
        <span className="flex">
          <span className="h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
          <span className="-ml-1.5 h-3.5 w-3.5 rounded-full bg-[#f79e1b] mix-blend-multiply" />
        </span>
      </Badge>
      <Badge label="PayPal" bg="#ffffff" fg="#003087">PayPal</Badge>
      <Badge label="American Express" bg="#1f72cd" fg="#ffffff">AMEX</Badge>
      <Badge label="Bitcoin" bg="#f7931a" fg="#ffffff">₿</Badge>
    </div>
    <p className="mt-2 text-[11px] text-foreground/55">Your Payment is 100% Secure</p>
  </div>
);

export default PaymentBadges;