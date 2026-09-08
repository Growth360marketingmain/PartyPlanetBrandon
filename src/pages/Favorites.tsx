import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import SnapshotRow from "@/components/shop/SnapshotRow";
import { useFavorites, useRecentlyViewed } from "@/lib/product-memory";

const Favorites = () => {
  const { items, remove, clear } = useFavorites();
  const recent = useRecentlyViewed();

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title="Saved Items | Party Planet Brandon"
        description="The products you've saved at Party Planet Brandon, ready when you are."
        path="/favorites"
        noindex
      />
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Saved items" }]} />
          <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
            Saved items
          </h1>
          <p className="mt-2 text-[15px] text-foreground/70">
            Tap the heart on any product to keep it here on this device.
          </p>
        </div>

        {items.length ? (
          <SnapshotRow
            items={items}
            title={`${items.length} saved`}
            onRemove={remove}
            action={
              <button
                type="button"
                onClick={clear}
                className="text-[13px] font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Clear all
              </button>
            }
          />
        ) : (
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-10">
            <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
              <Heart className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-[16px] font-semibold text-foreground">
                Nothing saved yet
              </p>
              <p className="mt-1 text-[14px] text-foreground/70">
                Hearts you tap while browsing show up here.
              </p>
              <Link
                to="/shop"
                className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-[14px] font-semibold text-primary-foreground hover:opacity-90"
              >
                Start shopping
              </Link>
            </div>
          </div>
        )}

        <SnapshotRow items={recent} title="Recently viewed" />
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;
