import { Store } from "lucide-react";

/**
 * Slim mobile-only announcement strip that sits above the sticky header
 * to surface the in-store pickup value prop.
 */
export const MobileAnnouncementBar = () => (
  <div className="md:hidden bg-primary text-primary-foreground">
    <div className="mx-auto flex h-7 max-w-[1400px] items-center justify-center gap-1.5 px-3 text-[11.5px] text-primary-foreground/85">
      <Store className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span className="truncate">Need it today? Shop online &amp; pick up in store.</span>
    </div>
  </div>
);

export default MobileAnnouncementBar;