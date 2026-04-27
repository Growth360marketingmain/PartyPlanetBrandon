import { Link } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Button } from "@/components/ui/button";

const Register = () => {
  useDocumentMeta({ title: "Create account | Party Planet" });
  return (
    <SiteLayout>
      <div className="max-w-md mx-auto py-10">
        <h1 className="text-2xl font-semibold text-foreground">Create your account</h1>
        <form className="mt-6 space-y-3" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="First name" className="h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
            <input placeholder="Last name" className="h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          </div>
          <input type="email" placeholder="Email" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          <input type="password" placeholder="Password" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          <Button type="submit" className="w-full h-11">Create account</Button>
        </form>
        <p className="mt-4 text-[13px] text-muted-foreground text-center">Already have an account? <Link to="/login" className="text-foreground underline">Sign in</Link></p>
      </div>
    </SiteLayout>
  );
};
export default Register;
