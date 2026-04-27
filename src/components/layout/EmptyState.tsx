import { ReactNode } from "react";
import { Construction } from "lucide-react";

type Props = {
  icon?: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
};

const EmptyState = ({ icon, title, description, actions }: Props) => (
  <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
    <div className="mx-auto h-12 w-12 rounded-full bg-sage-soft/40 text-sage flex items-center justify-center mb-4">
      {icon ?? <Construction className="h-5 w-5" />}
    </div>
    <h2 className="text-lg font-semibold text-foreground">{title}</h2>
    {description && (
      <p className="mt-2 max-w-md mx-auto text-[14px] text-muted-foreground leading-relaxed">{description}</p>
    )}
    {actions && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
  </div>
);

export default EmptyState;
