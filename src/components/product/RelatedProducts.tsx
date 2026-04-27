import { Link } from "react-router-dom";
import StarRating from "./StarRating";
import { formatPrice, type CatalogProduct } from "@/lib/productCatalog";

const RelatedProducts = ({ products, heading = "You may also like" }: { products: CatalogProduct[]; heading?: string }) => {
  if (!products.length) return null;
  return (
    <section className="mt-14">
      <div className="flex items-end justify-between mb-5">
        <h2 className="text-xl font-semibold text-foreground">{heading}</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {products.map((p) => (
          <Link
            to={`/product/${p.slug}`}
            key={p.slug}
            className="group block rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="aspect-square bg-muted/30 overflow-hidden">
              <img
                src={p.images[0]?.src ?? "/placeholder.svg"}
                alt={p.images[0]?.alt ?? p.name}
                className="w-full h-full object-contain transition-transform group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
            <div className="p-3 sm:p-4">
              <h3 className="text-[13px] font-medium text-foreground line-clamp-2 min-h-[2.4em]">{p.name}</h3>
              <div className="mt-1.5">
                <StarRating value={p.rating} size={12} reviewCount={p.reviewCount} />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-[14px] font-semibold text-foreground">{formatPrice(p.price)}</span>
                {p.compareAtPrice && p.compareAtPrice > p.price && (
                  <span className="text-[12px] text-muted-foreground line-through">
                    {formatPrice(p.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;
