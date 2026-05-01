import { Link } from "react-router-dom";

export const SidebarPromoCard = () => (
  <div>
    <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
      Member Perk
    </p>
    <h3 className="mt-2 font-display text-[20px] font-medium leading-[1.25] tracking-[-0.005em] text-foreground">
      Free shipping on
      <br />
      orders over $75.
    </h3>
    <Link
      to="/shop"
      className="mt-3 inline-block border-b border-sage pb-0.5 text-[12.5px] font-medium text-sage transition-colors hover:text-foreground hover:border-foreground"
    >
      Learn more
    </Link>
  </div>
);

export default SidebarPromoCard;