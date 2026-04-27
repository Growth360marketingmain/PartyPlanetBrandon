import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { CreditCard } from "lucide-react";

const Checkout = () => {
  useDocumentMeta({ title: "Checkout | Party Planet" });
  return (
    <SiteLayout>
      <PageHero title="Checkout" description="Multi-step checkout with address autocomplete and express wallets."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Checkout" }]} />
      <EmptyState icon={<CreditCard className="h-5 w-5" />} title="Checkout flow coming in Phase 5" />
    </SiteLayout>
  );
};
export default Checkout;
