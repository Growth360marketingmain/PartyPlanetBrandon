import SnapshotRow from "@/components/shop/SnapshotRow";
import { useRecentlyViewed } from "@/lib/product-memory";

type Props = { excludeSlug?: string; title?: string };

/** Renders the shopper's locally remembered products; empty = renders nothing. */
const RecentlyViewedSection = ({ excludeSlug, title = "Pick up where you left off" }: Props) => {
  const items = useRecentlyViewed(excludeSlug);
  return <SnapshotRow items={items} title={title} />;
};

export default RecentlyViewedSection;
