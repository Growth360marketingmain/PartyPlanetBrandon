import { Star } from "lucide-react";

export const Stars = ({
  rating,
  size = 14,
  showNumber = false,
  count,
}: {
  rating: number;
  size?: number;
  showNumber?: boolean;
  count?: number;
}) => {
  // Don't render empty star skeletons for unrated products — most of our
  // catalog has no reviews yet, and ghost stars on every card look broken.
  if (!rating || rating <= 0) return null;
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-1.5" aria-label={`Rated ${rating} out of 5`}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            style={{ width: size, height: size }}
            strokeWidth={1.5}
            className={
              i < rounded
                ? "fill-logo-yellow text-logo-yellow"
                : "text-muted-foreground/40"
            }
          />
        ))}
      </div>
      {showNumber && (
        <span className="text-[12px] font-medium text-foreground/70">
          {rating.toFixed(1)}
          {typeof count === "number" && (
            <span className="ml-1 text-foreground/50">({count})</span>
          )}
        </span>
      )}
    </div>
  );
};

export default Stars;