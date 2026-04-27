import AccountLayout from "./AccountLayout";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { ShoppingBag } from "lucide-react";
const Orders = () => {
  useDocumentMeta({ title: "My orders | Party Planet" });
  return (<AccountLayout title="Orders"><EmptyState icon={<ShoppingBag className="h-5 w-5" />} title="No orders yet" description="When you place an order, it'll show up here with tracking and one-tap reorder." /></AccountLayout>);
};
export default Orders;
