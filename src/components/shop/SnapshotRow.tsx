import { Link } from "react-router-dom";
import { X } from "lucide-react";
import type { ProductSnapshot } from "@/lib/product-memory";
import { ProductImage } from "@/components/shop/ProductImage";

type Props = {
  items: ProductSnapshot[];
  title: string;
  /** Optional per-item remove handler (used on the saved-items page). */
  onRemove?: (slug: string) => void;
  /** Rendered under the title when there is at least one item. */
  action?: React.ReactNode;
};

/**
 * Compact horizontal row of remembered products (saved items / recently
 * viewed). Renders nothing when the list is empty so it never leaves a hole.
 */
const SnapshotRow = ({ items, title, onRemove, action }: Props) => {
  if (!items.length) return null;

  return (
    <section className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-[20px] sm:text-[24px] font-bold tracking-tight text-foreground">
          {title}
        </h2>
        {action}
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <li key={item.slug} className="relative">
            <Link
              to={`/product/${item.slug}`}
              className="group block overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative aspect-square w-full bg-white p-2">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  width={600}
                  height={600}
                  sizes="(min-width: 1024px) 16vw, 45vw"
                  className="absolute inset-0"
                />
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-[13px] font-medium leading-snug text-foreground">
                  {item.name}
                </p>
                <p className="mt-1 text-[13px] font-bold text-foreground">
                  ${item.price.toFixed(2)}
                  {item.compareAtPrice ? (
                    <span className="ml-1.5 text-[12px] font-normal text-muted-foreground line-through">
                      ${item.compareAtPrice.toFixed(2)}
                    </span>
                  ) : null}
                </p>
              </div>
            </Link>
            {onRemove ? (
              <button
                type="button"
                aria-label={`Remove ${item.name} from saved items`}
                onClick={() => onRemove(item.slug)}
                className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-card/95 text-foreground/70 ring-1 ring-foreground/10 backdrop-blur-sm transition-colors hover:text-badge-red"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SnapshotRow;
