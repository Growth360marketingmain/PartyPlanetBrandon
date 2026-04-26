import { useState } from "react";
import heroBalloons from "@/assets/hero-balloons.jpg";
import categoryBalloons from "@/assets/category-balloons.jpg";
import heroBirthday from "@/assets/hero-birthday.jpg";
import { cn } from "@/lib/utils";

const images = [
  { src: heroBalloons, alt: "Custom balloon bouquet — main view" },
  { src: categoryBalloons, alt: "Balloon bouquet detail" },
  { src: heroBirthday, alt: "Balloon bouquet styled for celebration" },
];

const ProductGallery = () => {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-muted ring-1 ring-black/[0.06] shadow-[0_4px_18px_-6px_rgba(0,0,0,0.10)]">
        <img
          src={images[active].src}
          alt={images[active].alt}
          className="h-full w-full object-cover transition-opacity duration-300"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`View image ${i + 1}`}
            className={cn(
              "relative aspect-square overflow-hidden rounded-[10px] ring-1 ring-black/[0.06] transition-all",
              active === i ? "ring-2 ring-primary ring-offset-2" : "hover:ring-black/20",
            )}
          >
            <img src={img.src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductGallery;