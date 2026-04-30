import type { Product } from "@/lib/woo";
import Stars from "../Stars";

export const ReviewsSection = ({ product }: { product: Product }) => {
  const reviews = product.reviews ?? [];
  return (
    <section aria-labelledby="reviews-heading" className="w-full">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id="reviews-heading" className="text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground">
            Customer reviews
          </h2>
          <div className="mt-2 flex items-center gap-3">
            <Stars rating={product.rating} size={18} />
            <span className="text-[14px] text-foreground/70">
              <strong className="text-foreground">{product.rating.toFixed(1)}</strong> · {product.reviewCount} reviews
            </span>
          </div>
        </div>
        <button
          type="button"
          className="hidden h-10 items-center justify-center rounded-full border border-header-border bg-white px-4 text-[13px] font-semibold text-foreground hover:bg-sage-soft sm:inline-flex"
        >
          Write a review
        </button>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {reviews.map((r) => (
          <li
            key={r.id}
            className="flex flex-col gap-2 rounded-[12px] bg-white p-4 ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-foreground">{r.author}</span>
              <span className="text-[12px] text-foreground/50">{r.date}</span>
            </div>
            <Stars rating={r.rating} size={14} />
            {r.title && <p className="text-[14px] font-semibold text-foreground">{r.title}</p>}
            <p className="text-[14px] leading-relaxed text-foreground/75">{r.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ReviewsSection;