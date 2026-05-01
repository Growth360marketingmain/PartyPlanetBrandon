import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Product } from "@/lib/woo";
import SpecTable from "./SpecTable";
import ReviewsSection from "./ReviewsSection";
import { getKeyBenefits } from "./derived";

export const ProductTabs = ({ product }: { product: Product }) => {
  const benefits = getKeyBenefits(product);
  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-header-border bg-transparent p-0">
        <TabsTrigger
          value="description"
          className="relative rounded-none border-0 bg-transparent px-0 pb-3 pt-2 text-[15px] font-semibold text-foreground/60 shadow-none data-[state=active]:bg-transparent data-[state=active]:text-sage data-[state=active]:shadow-none after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-sage after:opacity-0 data-[state=active]:after:opacity-100"
        >
          Description
        </TabsTrigger>
        <TabsTrigger
          value="reviews"
          className="relative rounded-none border-0 bg-transparent px-0 pb-3 pt-2 text-[15px] font-semibold text-foreground/60 shadow-none data-[state=active]:bg-transparent data-[state=active]:text-sage data-[state=active]:shadow-none after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-sage after:opacity-0 data-[state=active]:after:opacity-100"
        >
          Reviews ({product.reviewCount})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="mt-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="text-[16px] font-bold text-foreground">Specification</h3>
            <p className="mt-3 text-[14px] leading-relaxed text-foreground/75">
              {product.description}
            </p>
            <h4 className="mt-6 text-[15px] font-bold text-foreground">Key Benefits</h4>
            <ul className="mt-2 space-y-2">
              {benefits.map((b) => (
                <li
                  key={b}
                  className="relative pl-4 text-[14px] leading-relaxed text-foreground/75 before:absolute before:left-0 before:top-[10px] before:h-1 before:w-1 before:rounded-full before:bg-sage"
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

      <TabsContent value="reviews" className="mt-6">
        <ReviewsSection product={product} />
      </TabsContent>
    </Tabs>
  );
};

export default ProductTabs;