import { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type Props = {
  children: ReactNode;
  /** Constrain main content width. Default true. */
  contained?: boolean;
};

const SiteLayout = ({ children, contained = true }: Props) => (
  <div className="min-h-screen w-full overflow-x-hidden bg-background flex flex-col">
    <Header />
    <main className="flex-1">
      {contained ? (
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8">
          {children}
        </div>
      ) : (
        children
      )}
    </main>
    <Footer />
  </div>
);

export default SiteLayout;
