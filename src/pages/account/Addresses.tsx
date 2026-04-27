import AccountLayout from "./AccountLayout";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { MapPin } from "lucide-react";
const Addresses = () => {
  useDocumentMeta({ title: "My addresses | Party Planet" });
  return (<AccountLayout title="Saved addresses"><EmptyState icon={<MapPin className="h-5 w-5" />} title="No saved addresses" description="Add a default shipping address to speed up checkout." /></AccountLayout>);
};
export default Addresses;
