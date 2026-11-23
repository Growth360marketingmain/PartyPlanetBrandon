import { cartLineKey } from "@/lib/woo/cart-store";
import { AlertTriangle, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { POLICY_BULLETS } from "@/lib/checkout/policy-consent";
import type { CartItem } from "@/lib/woo/types";

interface Props {
  checked: boolean;
  onChange: (next: boolean) => void;
  finalSaleItems: CartItem[];
  showError?: boolean;
  className?: string;
}

export const PolicyAgreement = ({
  checked,
  onChange,
  finalSaleItems,
  showError,
  className,
}: Props) => {
  return (
    <div
      className={cn(
        "rounded-xl border p-4 sm:p-5",
        showError && !checked ? "border-badge-red bg-badge-red/5" : "border-border-subtle bg-secondary/50",
        className,
      )}
    >
      <h3 className="flex items-center gap-2 text-[14.5px] font-semibold text-foreground">
        <FileText className="h-4 w-4 text-foreground/60" /> Return &amp; refund policy
      </h3>
      <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-muted-foreground">
        {POLICY_BULLETS.map((b) => (
          <li key={b} className="flex gap-1.5">
            <span aria-hidden className="text-foreground/40">
              •
            </span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      {finalSaleItems.length > 0 && (
        <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-2.5 text-[11.5px] text-amber-900">
          <p className="flex items-start gap-1.5 font-semibold">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            These items in your order are final sale:
          </p>
          <ul className="mt-1 space-y-0.5 pl-5">
            {finalSaleItems.map((i) => (
              <li key={`${cartLineKey(i)}`} className="list-disc">
                {i.name}
                {i.quantity > 1 ? ` × ${i.quantity}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[13.5px] leading-snug text-foreground">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-subtle accent-foreground"
          aria-describedby="policy-agreement-help"
        />
        <span id="policy-agreement-help">
          <span className="font-semibold">
            I have read and agree to the Return &amp; Refund Policy.
          </span>{" "}
          I understand balloons, costumes, wigs, masks, props, animatronics, fog machines, fog juice,
          fake blood, and custom items are final sale, and all other items may be returned within
          10 days.{" "}
          <a
            href="/returns"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-foreground underline underline-offset-2"
          >
            Returns &amp; Refunds
          </a>{" "}
          ·{" "}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-foreground underline underline-offset-2"
          >
            Terms of Service
          </a>
        </span>
      </label>

      {showError && !checked && (
        <p className="mt-2 text-[12px] font-medium text-badge-red">
          Please accept the return policy to continue.
        </p>
      )}
    </div>
  );
};

export default PolicyAgreement;
