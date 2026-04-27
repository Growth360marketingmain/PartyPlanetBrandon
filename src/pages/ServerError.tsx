import { Link } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const ServerError = () => {
  useDocumentMeta({ title: "Something went wrong | Party Planet" });
  return (
    <SiteLayout>
      <div className="text-center py-16">
        <p className="text-[12px] uppercase tracking-widest text-badge-red font-semibold">500</p>
        <h1 className="mt-2 text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-muted-foreground">We've logged the error. Please try again.</p>
        <Link to="/" className="inline-block mt-6"><Button>Back to home</Button></Link>
      </div>
    </SiteLayout>
  );
};
export default ServerError;
