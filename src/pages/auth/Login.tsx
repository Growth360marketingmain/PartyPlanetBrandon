import { Link } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Button } from "@/components/ui/button";

const Login = () => {
  useDocumentMeta({ title: "Sign in | Party Planet" });
  return (
    <SiteLayout>
      <div className="max-w-md mx-auto py-10">
        <h1 className="text-2xl font-semibold text-foreground">Welcome back</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">Sign in to track orders and check out faster.</p>
        <form className="mt-6 space-y-3" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Email" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          <input type="password" placeholder="Password" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          <Button type="submit" className="w-full h-11">Sign in</Button>
        </form>
        <p className="mt-4 text-[13px] text-muted-foreground text-center">New here? <Link to="/register" className="text-foreground underline">Create an account</Link></p>
        <p className="mt-1 text-[13px] text-muted-foreground text-center"><Link to="/forgot-password" className="hover:text-foreground">Forgot your password?</Link></p>
      </div>
    </SiteLayout>
  );
};
export default Login;
