import { Link } from "react-router-dom";

export const EmptyState = ({
  emoji = "🎈",
  title,
  description,
  ctaLabel = "Continue shopping",
  ctaHref = "/shop",
}: {
  emoji?: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) => (
  <div className="flex flex-col items-center justify-center rounded-[14px] bg-sage-soft/40 px-6 py-14 text-center ring-1 ring-sage/15">
    <span className="text-5xl" aria-hidden>
      {emoji}
    </span>
    <h3 className="mt-4 text-[18px] sm:text-[20px] font-bold text-foreground">{title}</h3>
    {description && (
      <p className="mt-2 max-w-md text-[14px] text-foreground/65">{description}</p>
    )}
    <Link
      to={ctaHref}
      className="mt-5 inline-flex items-center justify-center rounded-full bg-sage px-6 py-2.5 text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90"
    >
      {ctaLabel}
    </Link>
  </div>
);

export default EmptyState;