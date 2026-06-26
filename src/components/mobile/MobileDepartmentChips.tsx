import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

type Dept = { label: string; href: string };

const DEPARTMENTS: Dept[] = [
  { label: "Balloons", href: "/shop/balloons" },
  { label: "Party Supplies", href: "/shop/party-supplies" },
  { label: "Tableware", href: "/shop/tableware" },
  { label: "Costumes", href: "/shop/costumes" },
  { label: "Birthdays", href: "/shop/birthdays" },
  { label: "Seasonal", href: "/shop/seasonal" },
  { label: "Themes", href: "/shop/themes-occasions" },
  { label: "Shop by Color", href: "/shop/shop-by-color" },
];

/**
 * Mobile-only horizontal pill rail of top departments. Renders below the
 * sticky search bar to make department-level navigation a single tap.
 */
export const MobileDepartmentChips = () => {
  const { pathname } = useLocation();

  return (
    <div className="md:hidden -mx-4 px-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <ul className="flex w-max gap-2 py-2 snap-x snap-mandatory">
        {DEPARTMENTS.map((d) => {
          const active = pathname === d.href || pathname.startsWith(d.href + "/");
          return (
            <li key={d.href} className="snap-start">
              <Link
                to={d.href}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-3.5 text-[12.5px] font-semibold whitespace-nowrap transition-all duration-200",
                  active
                    ? "border-sage bg-gradient-to-b from-sage to-sage/90 text-sage-foreground shadow-[0_6px_14px_-6px_hsl(var(--sage)/0.55)]"
                    : "border-header-border/60 bg-card text-foreground/75 active:bg-sage-soft/50 active:text-foreground",
                )}
              >
                {d.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default MobileDepartmentChips;