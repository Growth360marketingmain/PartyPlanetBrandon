import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import LiveBouquetPreview, {
  type LatexSelection,
  type TopperOption,
  type WeightOption,
} from "@/components/product/LiveBouquetPreview";
import BouquetCustomizer, {
  TOPPER_OPTIONS,
  WEIGHT_OPTIONS,
} from "@/components/product/BouquetCustomizer";

const ProductBalloonBouquet = () => {
  const [topper, setTopper] = useState<TopperOption>(TOPPER_OPTIONS[0]);
  const [latexSelections, setLatexSelections] = useState<LatexSelection[]>([]);
  const [weight, setWeight] = useState<WeightOption>(WEIGHT_OPTIONS[0]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-4 sm:py-6">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1 text-[12px] text-muted-foreground"
          >
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="hover:text-foreground">Balloons</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium">Balloon Bouquet</span>
          </nav>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="lg:sticky lg:top-6 lg:self-start">
              <LiveBouquetPreview
                topper={topper}
                weight={weight}
                latexSelections={latexSelections}
              />
            </div>
            <div>
              <BouquetCustomizer
                topper={topper}
                latexSelections={latexSelections}
                weight={weight}
                onTopperChange={setTopper}
                onLatexSelectionsChange={setLatexSelections}
                onWeightChange={setWeight}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductBalloonBouquet;
