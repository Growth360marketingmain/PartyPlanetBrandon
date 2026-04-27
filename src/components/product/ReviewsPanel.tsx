import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import StarRating from "./StarRating";
import type { ProductReview } from "@/lib/productCatalog";

type Props = {
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
};

const ReviewsPanel = ({ rating, reviewCount, reviews }: Props) => {
  const [filter, setFilter] = useState<number | null>(null);

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      const idx = Math.max(0, Math.min(4, Math.round(r.rating) - 1));
      counts[idx] += 1;
    });
    return counts; // index 0 = 1-star
  }, [reviews]);

  const visible = filter ? reviews.filter((r) => Math.round(r.rating) === filter) : reviews;
  const total = reviews.length || 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <aside className="md:col-span-1">
        <p className="text-4xl font-semibold text-foreground">{rating.toFixed(1)}</p>
        <StarRating value={rating} size={18} />
        <p className="text-[12px] text-muted-foreground mt-1">{reviewCount.toLocaleString()} verified reviews</p>

        <div className="mt-5 space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star - 1];
            const pct = (count / total) * 100;
            return (
              <button
                key={star}
                onClick={() => setFilter(filter === star ? null : star)}
                className={`w-full flex items-center gap-2 text-[12px] hover:text-foreground transition-colors ${
                  filter === star ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <span className="w-3">{star}</span>
                <span className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                  <span className="block h-full bg-amber-400" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-7 text-right tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <button className="mt-5 w-full h-10 rounded-md border border-border text-[13px] font-medium hover:bg-muted/40 transition-colors">
          Write a review
        </button>
      </aside>

      <div className="md:col-span-2 divide-y divide-border">
        {visible.length === 0 && (
          <p className="text-[13px] text-muted-foreground py-6">No reviews match that filter.</p>
        )}
        {visible.map((r) => (
          <article key={r.id} className="py-5 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3 mb-1.5">
              <StarRating value={r.rating} size={14} />
              {r.verified && (
                <span className="inline-flex items-center gap-1 text-[11px] text-sage">
                  <CheckCircle2 className="h-3 w-3" /> Verified buyer
                </span>
              )}
            </div>
            <h4 className="text-[14px] font-semibold text-foreground">{r.title}</h4>
            <p className="text-[13px] text-muted-foreground mt-1 leading-relaxed">{r.body}</p>
            <p className="mt-2 text-[11px] text-muted-foreground">
              {r.author} · {new Date(r.date).toLocaleDateString()}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
};

export default ReviewsPanel;
