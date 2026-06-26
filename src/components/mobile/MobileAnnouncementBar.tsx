import { Store } from "lucide-react";

/**
 * Slim mobile-only announcement strip that sits above the sticky header
 * to surface the in-store pickup value prop.
 */
export const MobileAnnouncementBar = () => (
  <div className="md:hidden bg-[linear-gradient(90deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] text-white">
    <div className="mx-auto flex h-8 max-w-[1450px] items-center justify-center gap-1.5 px-3 text-[11.5px] font-semibold tracking-[0.01em]">
      <Store className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
      <span className="truncate">Need it today? Shop online &amp; pick up in store.</span>
    </div>
  </div>
);

export default MobileAnnouncementBar;