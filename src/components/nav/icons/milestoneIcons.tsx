import type { CategoryIcon } from "./categoryIconRegistry";

import a100 from "@/assets/milestones/100th.png.asset.json";
import a16 from "@/assets/milestones/16th.png.asset.json";
import a18 from "@/assets/milestones/18th.png.asset.json";
import a21 from "@/assets/milestones/21st.png.asset.json";
import a30 from "@/assets/milestones/30th.png.asset.json";
import a40 from "@/assets/milestones/40th.png.asset.json";
import a50 from "@/assets/milestones/50th.png.asset.json";
import a60 from "@/assets/milestones/60th.png.asset.json";
import a70 from "@/assets/milestones/70th.png.asset.json";
import a80 from "@/assets/milestones/80th.png.asset.json";

/**
 * Milestone-age categories use custom illustrated cake icons (full colour),
 * so they render as <img> rather than stroked SVG. `strokeWidth` is accepted
 * and ignored to stay drop-in compatible with the lucide-style icon contract.
 */
function imageIcon(src: string, label: string): CategoryIcon {
  const Icon: CategoryIcon = ({ className, strokeWidth: _sw, ...rest }) => (
    <img
      src={src}
      alt={label}
      loading="lazy"
      decoding="async"
      className={className}
      style={{ objectFit: "contain" }}
      {...(rest as Record<string, unknown>)}
    />
  );
  Icon.displayName = `MilestoneIcon(${label})`;
  return Icon;
}

export const MILESTONE_ICONS: Record<string, CategoryIcon> = {
  "16th": imageIcon(a16.url, "16th birthday"),
  "18th": imageIcon(a18.url, "18th birthday"),
  "21st": imageIcon(a21.url, "21st birthday"),
  "30th": imageIcon(a30.url, "30th birthday"),
  "40th": imageIcon(a40.url, "40th birthday"),
  "50th": imageIcon(a50.url, "50th birthday"),
  "60th": imageIcon(a60.url, "60th birthday"),
  "70th": imageIcon(a70.url, "70th birthday"),
  "80th": imageIcon(a80.url, "80th birthday"),
  "100th": imageIcon(a100.url, "100th birthday"),
};
