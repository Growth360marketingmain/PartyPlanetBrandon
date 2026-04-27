import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Mail, Package, Sparkles, Truck } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const CheckoutSuccess = () => {
  const { orderId = "PP-XXXXXX" } = useParams();
  useDocumentMeta({ title: `Order ${orderId} confirmed | Party Planet` });

  const today = new Date();
  const eta = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000);
  const etaStr = eta.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <SiteLayout>
      <div className="mx-auto max-w-2xl py-10 sm:py-14">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft/40 text-sage animate-in zoom-in-50 duration-500">
            <CheckCircle2 className="h-8 w-8" strokeWidth={2.5} />
          </div>
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-sage-soft/30 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-wider text-sage">
            <Sparkles className="h-3 w-3" /> Order confirmed
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-semibold text-foreground">
            Thanks for your order!
          </h1>
          <p className="mt-3 text-muted-foreground">
            Order <strong className="text-foreground">{orderId}</strong> is on its way.
            We've sent a confirmation to your inbox.
          </p>
        </div>

        {/* Status timeline */}
        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <Step icon={CheckCircle2} title="Order placed" desc="Just now" done />
            <Step icon={Package} title="Preparing" desc="Within 24 hours" />
            <Step icon={Truck} title="Estimated delivery" desc={etaStr} />
          </div>
        </div>

        {/* Next steps */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <Mail className="h-5 w-5 text-sage" />
            <h3 className="mt-2 text-sm font-semibold text-foreground">Check your inbox</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              You'll receive tracking details as soon as your package ships.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <Package className="h-5 w-5 text-sage" />
            <h3 className="mt-2 text-sm font-semibold text-foreground">Track anytime</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Visit your account to follow your order from prep to delivery.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Button variant="outline" asChild>
            <Link to="/account/orders">View my orders</Link>
          </Button>
          <Button asChild>
            <Link to="/">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
};

const Step = ({
  icon: Icon, title, desc, done,
}: { icon: typeof CheckCircle2; title: string; desc: string; done?: boolean }) => (
  <div className="flex items-start gap-3">
    <div
      className={[
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
        done ? "bg-sage text-sage-foreground" : "bg-muted text-muted-foreground",
      ].join(" ")}
    >
      <Icon className="h-4 w-4" />
    </div>
    <div>
      <p className="text-[13px] font-semibold text-foreground">{title}</p>
      <p className="text-[12.5px] text-muted-foreground">{desc}</p>
    </div>
  </div>
);

export default CheckoutSuccess;
