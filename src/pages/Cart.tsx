import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const Cart = () => {
  useDocumentMeta({ title: "Your cart | Party Planet" });
  return (
    <SiteLayout>
      <PageHero title="Your cart" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Cart" }]} />
      <EmptyState icon={<ShoppingBag className="h-5 w-5" />} title="Your cart is empty"
        description="Once you add items, you'll be able to review, apply promo codes, and check out."
        actions={<><Link to="/"><Button>Continue shopping</Button></Link><Link to="/collections/bestsellers" className="text-[13px] underline">Browse bestsellers</Link></>} />
    </SiteLayout>
  );
};
export default Cart;
