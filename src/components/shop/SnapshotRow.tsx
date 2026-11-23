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
    <section className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-6 md:py-10">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground sm:text-[24px]">
          {title}
        </h2>
        {action}
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <li key={item.slug} className="relative">
            <Link
              to={`/product/${item.slug}`}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-secondary">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  width={600}
                  height={600}
                  sizes="(min-width: 1024px) 16vw, 45vw"
                  className="absolute inset-0"
                  imgClassName="absolute inset-0 h-full w-full object-contain p-[12%] mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              </div>
              <div className="pt-3">
                <p className="line-clamp-2 text-[13.5px] font-medium leading-snug text-foreground decoration-foreground/30 underline-offset-4 group-hover:underline">
                  {item.name}
                </p>
                <p className="mt-1 text-[14px] font-semibold tabular-nums text-foreground">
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
                className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:text-badge-red"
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
