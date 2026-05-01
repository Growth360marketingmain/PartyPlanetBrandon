import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Product } from "@/lib/woo";
import SpecTable from "./SpecTable";
import ReviewsSection from "./ReviewsSection";
import { getKeyBenefits } from "./derived";

export const ProductTabs = ({ product }: { product: Product }) => {
  const benefits = getKeyBenefits(product);
  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="h-auto w-full justify-start gap-10 rounded-none border-b border-border-subtle bg-transparent p-0">
        <TabsTrigger
          value="description"
          className="relative rounded-none border-0 bg-transparent px-0 pb-4 pt-2 font-display text-[16px] font-medium tracking-[-0.005em] text-foreground/50 shadow-none data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-sage after:opacity-0 data-[state=active]:after:opacity-100"
        >
          Description
        </TabsTrigger>
        <TabsTrigger
          value="reviews"
          className="relative rounded-none border-0 bg-transparent px-0 pb-4 pt-2 font-display text-[16px] font-medium tracking-[-0.005em] text-foreground/50 shadow-none data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-sage after:opacity-0 data-[state=active]:after:opacity-100"
        >
          Reviews ({product.reviewCount})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="mt-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <p className="text-[15px] leading-[1.7] text-foreground/75">
              {product.description}
            </p>
            <h4 className="mt-8 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
              Key benefits
            </h4>
            <ul className="mt-3 space-y-2.5">
              {benefits.map((b) => (
                <li
                  key={b}
                  className="relative pl-5 text-[14px] leading-relaxed text-foreground/75 before:absolute before:left-0 before:top-[11px] before:h-px before:w-3 before:bg-foreground/40"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SpecTable product={product} />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="reviews" className="mt-8">
        <ReviewsSection product={product} />
      </TabsContent>
    </Tabs>
  );
};

export default ProductTabs;