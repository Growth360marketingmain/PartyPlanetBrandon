import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { MapPin } from "lucide-react";
const Stores = () => {
  useDocumentMeta({ title: "Find a store | Party Planet" });
  return (<SiteLayout><PageHero eyebrow="Locations" title="Find a store near you" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Stores" }]} /><EmptyState icon={<MapPin className="h-5 w-5" />} title="Store locator coming soon" description="Enter your ZIP to find your nearest Party Planet, with hours and live stock." /></SiteLayout>);
};
export default Stores;
