import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

export const SidebarPromoCard = () => (
  <div className="relative overflow-hidden rounded-[14px] bg-sage-soft/60 p-5 ring-1 ring-sage/15">
    <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sage/10" aria-hidden />
    <div className="absolute -bottom-8 -left-6 h-20 w-20 rounded-full bg-sage/10" aria-hidden />
    <div className="relative">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage">
        Buy 1 Get 1 Free
      </p>
      <h3 className="mt-1.5 font-display text-[22px] font-semibold leading-tight text-foreground">
        Unbeatable
        <br />
        Quality
      </h3>
      <Link
        to="/shop"
        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sage px-3.5 py-2 text-[12px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90"
      >
        <ShoppingBag className="h-3.5 w-3.5" />
        Shop Now
      </Link>
    </div>
  </div>
);

export default SidebarPromoCard;