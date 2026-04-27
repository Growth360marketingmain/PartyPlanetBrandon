import AccountLayout from "./AccountLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const AccountDashboard = () => {
  useDocumentMeta({ title: "My account | Party Planet" });
  return (
    <AccountLayout title="Dashboard" description="Recent orders, wishlist activity, loyalty rewards.">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[{ label: "Orders", value: "0" }, { label: "Wishlist", value: "0" }, { label: "Reward points", value: "0" }].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-[12px] uppercase tracking-widest text-muted-foreground">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>
    </AccountLayout>
  );
};
export default AccountDashboard;
