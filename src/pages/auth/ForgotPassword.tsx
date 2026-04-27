import { Link } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Button } from "@/components/ui/button";

const ForgotPassword = () => {
  useDocumentMeta({ title: "Reset your password | Party Planet" });
  return (
    <SiteLayout>
      <div className="max-w-md mx-auto py-10">
        <h1 className="text-2xl font-semibold text-foreground">Reset your password</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">We'll send a reset link to your email.</p>
        <form className="mt-6 space-y-3" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Email" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          <Button type="submit" className="w-full h-11">Send reset link</Button>
        </form>
        <p className="mt-4 text-[13px] text-muted-foreground text-center">Remembered it? <Link to="/login" className="text-foreground underline">Sign in</Link></p>
      </div>
    </SiteLayout>
  );
};
export default ForgotPassword;
