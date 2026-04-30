import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/woo";
import { useCart } from "@/lib/woo";
import { Stars } from "./Stars";
import { SaleBadge } from "./SaleBadge";

export const ProductCard = ({ product }: { product: Product }) => {
  const { addItem } = useCart();
  const effectivePrice = product.salePrice ?? product.price;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: effectivePrice,
    });
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[12px] bg-white ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:ring-sage/30 hover:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.08),0_24px_40px_-16px_rgba(0,0,0,0.18)]"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        {product.salePrice && <SaleBadge price={product.price} salePrice={product.salePrice} />}
        {product.isNew && !product.salePrice && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-background shadow-md">
            New
          </span>
        )}
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute inset-x-3 bottom-3 z-10 flex h-10 translate-y-3 items-center justify-center gap-2 rounded-full bg-foreground text-[13px] font-semibold text-background opacity-0 shadow-lg transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 hover:bg-foreground/90"
        >
          <ShoppingBag className="h-4 w-4" />
          Quick add
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-foreground/50">
          {product.categoryLabel}
        </p>
        <h3 className="line-clamp-2 text-[14px] sm:text-[15px] font-semibold text-foreground">
          {product.name}
        </h3>
        <Stars rating={product.rating} count={product.reviewCount} showNumber />
        <div className="mt-1 flex items-baseline gap-2">
          {product.salePrice ? (
            <>
              <span className="text-[15px] font-bold text-badge-red">
                ${product.salePrice.toFixed(2)}
              </span>
              <span className="text-[12px] text-foreground/50 line-through">
                ${product.price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-[15px] font-semibold text-sage">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;