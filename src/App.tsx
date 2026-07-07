import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import ScrollToTop from "@/components/ScrollToTop";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider, FulfillmentProvider } from "@/lib/woo";
import { useCallback, useEffect, useRef } from "react";
import { invalidateProductCaches } from "@/lib/woo/useDbProducts";
import { useRealtimeStorefront } from "@/lib/woo/useRealtimeProducts";
import CartDrawer from "@/components/cart/CartDrawer";
import MobileTabBar from "@/components/nav/MobileTabBar";
import SkipLink from "@/components/a11y/SkipLink";
import Index from "./pages/Index.tsx";
import Shop from "./pages/Shop.tsx";
import Product from "./pages/Product.tsx";
import Search from "./pages/Search.tsx";
import Cart from "./pages/Cart.tsx";
import Checkout from "./pages/Checkout.tsx";
import OrderConfirmation from "./pages/OrderConfirmation.tsx";
import NotFound from "./pages/NotFound.tsx";
import About from "./pages/About.tsx";
import ColorChart from "./pages/ColorChart.tsx";
import Contact from "./pages/Contact.tsx";
import BalloonBook from "./pages/BalloonBook.tsx";
import BalloonMenu from "./pages/BalloonMenu.tsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.tsx";
import TermsOfService from "./pages/TermsOfService.tsx";
import Returns from "./pages/Returns.tsx";
import Delivery from "./pages/Delivery.tsx";
import CookieSettings from "./pages/CookieSettings.tsx";
import FAQs from "./pages/FAQs.tsx";
import Unsubscribe from "./pages/Unsubscribe.tsx";
import HowToMakeBalloonBouquets from "./pages/guides/HowToMakeBalloonBouquets.tsx";
import AdminAudit from "./pages/admin/Audit.tsx";
import AdminClassification from "./pages/admin/Classification.tsx";
import AdminVirtualGroups from "./pages/admin/VirtualGroups.tsx";
import AdminDebug from "./pages/admin/Debug.tsx";
import AdminBouquets from "./pages/admin/Bouquets.tsx";
import AdminWooSetup from "./pages/admin/WooSetup.tsx";
import AdminSyncStatus from "./pages/admin/SyncStatus.tsx";
import AdminCategoryCoverage from "./pages/admin/CategoryCoverage.tsx";
import AdminWebhookSecret from "./pages/admin/WebhookSecret.tsx";
import AdminOrderEmails from "./pages/admin/OrderEmails.tsx";
import RequireAdmin from "./components/admin/RequireAdmin";

// Single QueryClient — also powers the WooGraphQL data layer in src/lib/woo.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const StorefrontRealtime = () => {
  // Debounce realtime invalidations so a burst of product/category writes
  // (e.g. a Woo sync updating many rows) doesn't refetch the entire query
  // cache on every row change — that made the UI feel like it was
  // constantly reloading.
  const timer = useRef<number | null>(null);
  const onChange = useCallback(() => {
    if (timer.current !== null) return;
    timer.current = window.setTimeout(() => {
      timer.current = null;
      invalidateProductCaches();
      // Only refetch product/category queries instead of the whole cache.
      queryClient.invalidateQueries({
        predicate: (q) => {
          const key = q.queryKey?.[0];
          return typeof key === "string" && (key.startsWith("products") || key.startsWith("woo") || key.startsWith("category") || key.startsWith("categories"));
        },
      });
      window.dispatchEvent(new Event("storefront:invalidate"));
    }, 4000);
  }, []);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);
  useRealtimeStorefront(onChange);
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CartProvider>
        <FulfillmentProvider>
        <StorefrontRealtime />
        <BrowserRouter>
          <ScrollToTop />
          <SkipLink />
          <div id="main-content" tabIndex={-1} className="outline-none">
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/shop/*" element={<Shop />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/search" element={<Search />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
            <Route path="/about" element={<About />} />
            <Route path="/color-chart" element={<ColorChart />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/balloon-book" element={<BalloonBook />} />
            <Route path="/balloon-menu" element={<BalloonMenu />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/returns" element={<Returns />} />
            <Route path="/delivery" element={<Delivery />} />
            <Route path="/cookies" element={<CookieSettings />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/guides/how-to-make-balloon-bouquets" element={<HowToMakeBalloonBouquets />} />
            <Route path="/admin/audit" element={<RequireAdmin><AdminAudit /></RequireAdmin>} />
            <Route path="/admin/classification" element={<RequireAdmin><AdminClassification /></RequireAdmin>} />
            <Route path="/admin/virtual-groups" element={<RequireAdmin><AdminVirtualGroups /></RequireAdmin>} />
            <Route path="/admin/debug" element={<RequireAdmin><AdminDebug /></RequireAdmin>} />
            <Route path="/admin/bouquets" element={<RequireAdmin><AdminBouquets /></RequireAdmin>} />
            <Route path="/admin/woo-setup" element={<RequireAdmin><AdminWooSetup /></RequireAdmin>} />
            <Route path="/admin/sync-status" element={<RequireAdmin><AdminSyncStatus /></RequireAdmin>} />
            <Route path="/admin/category-coverage" element={<RequireAdmin><AdminCategoryCoverage /></RequireAdmin>} />
            <Route path="/admin/webhook-secret" element={<RequireAdmin><AdminWebhookSecret /></RequireAdmin>} />
            <Route path="/admin/order-emails" element={<RequireAdmin><AdminOrderEmails /></RequireAdmin>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </div>
          <CartDrawer />
          <MobileTabBar />
        </BrowserRouter>
        </FulfillmentProvider>
      </CartProvider>
    </TooltipProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
