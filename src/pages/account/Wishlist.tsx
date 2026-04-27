import AccountLayout from "./AccountLayout";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Heart } from "lucide-react";
const Wishlist = () => {
  useDocumentMeta({ title: "My wishlist | Party Planet" });
  return (<AccountLayout title="Wishlist"><EmptyState icon={<Heart className="h-5 w-5" />} title="No saved items yet" description="Tap the heart on any product to save it here." /></AccountLayout>);
};
export default Wishlist;
