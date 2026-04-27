import { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { User, ShoppingBag, Heart, MapPin, Settings, LogOut } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";

const ITEMS = [
  { to: "/account", label: "Dashboard", icon: User, end: true },
  { to: "/account/orders", label: "Orders", icon: ShoppingBag },
  { to: "/account/wishlist", label: "Wishlist", icon: Heart },
  { to: "/account/addresses", label: "Addresses", icon: MapPin },
  { to: "/account/profile", label: "Profile & settings", icon: Settings },
];

const AccountLayout = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
  <SiteLayout>
    <PageHero
      eyebrow="My account"
      title={title}
      description={description}
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Account", to: "/account" }, { label: title }]}
    />
    <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
      <aside>
        <nav className="rounded-xl border border-border bg-card overflow-hidden">
          {ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-[13px] border-b last:border-b-0 border-border transition-colors ${
                  isActive ? "bg-sage-soft/30 text-foreground font-semibold" : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          <button className="w-full flex items-center gap-3 px-4 py-3 text-[13px] text-muted-foreground hover:bg-muted/40 hover:text-foreground transition-colors">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  </SiteLayout>
);

export default AccountLayout;
