import { Star } from "lucide-react";

type Props = {
  value: number; // 0..5
  size?: number;
  reviewCount?: number;
  className?: string;
};

const StarRating = ({ value, size = 16, reviewCount, className = "" }: Props) => {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`} aria-label={`Rated ${value} out of 5`}>
      <div className="flex items-center" style={{ gap: 1 }}>
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i < full || (i === full && half);
          return (
            <Star
              key={i}
              width={size}
              height={size}
              className={filled ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}
            />
          );
        })}
      </div>
      <span className="text-[12px] text-muted-foreground">
        {value.toFixed(1)}
        {typeof reviewCount === "number" && ` · ${reviewCount.toLocaleString()} reviews`}
      </span>
    </div>
  );
};

export default StarRating;
