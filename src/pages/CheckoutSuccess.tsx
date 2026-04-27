import { useParams, Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Button } from "@/components/ui/button";

const CheckoutSuccess = () => {
  const { orderId = "PLACEHOLDER" } = useParams();
  useDocumentMeta({ title: `Order ${orderId} confirmed | Party Planet` });
  return (
    <SiteLayout>
      <div className="max-w-xl mx-auto py-12 text-center">
        <div className="mx-auto h-14 w-14 rounded-full bg-sage-soft/40 text-sage flex items-center justify-center">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-3xl font-semibold text-foreground">Thanks for your order!</h1>
        <p className="mt-2 text-muted-foreground">Order <strong>{orderId}</strong> is confirmed.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/account/orders"><Button variant="outline">View orders</Button></Link>
          <Link to="/"><Button>Continue shopping</Button></Link>
        </div>
      </div>
    </SiteLayout>
  );
};
export default CheckoutSuccess;
