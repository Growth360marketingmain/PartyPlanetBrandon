import { useParams } from "react-router-dom";
import AccountLayout from "./AccountLayout";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const OrderDetail = () => {
  const { id = "" } = useParams();
  useDocumentMeta({ title: `Order ${id} | Party Planet` });
  return (<AccountLayout title={`Order ${id}`}><EmptyState title="Order details" description="Line items, shipping status, tracking, invoice download." /></AccountLayout>);
};
export default OrderDetail;
