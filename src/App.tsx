import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import ScrollToTop from "@/components/ScrollToTop";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import PeekabooElf from "@/components/christmas/PeekabooElf";
import SantaSleigh from "@/components/christmas/SantaSleigh";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider, FulfillmentProvider } from "@/lib/woo";
import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import { invalidateProductCaches } from "@/lib/woo/useDbProducts";
import { useRealtimeStorefront } from "@/lib/woo/useRealtimeProducts";
import CartDrawer from "@/components/cart/CartDrawer";
import MobileTabBar from "@/components/nav/MobileTabBar";
import SkipLink from "@/components/a11y/SkipLink";
import ErrorBoundary from "@/components/ErrorBoundary";
import ConsentBanner from "@/components/ConsentBanner";
import { loadGoogleAds } from "@/lib/ads-consent";

/** Loads the Google Ads tag once per page load (consent-aware). */
const GoogleAdsTag = () => {
  useEffect(() => {
    void loadGoogleAds();
  }, []);
  return null;
};


import Index from "./pages/Index.tsx";
import RequireAdmin from "./components/admin/RequireAdmin";

// Lazy-load non-landing routes to shrink the initial JS payload.
const Shop = lazy(() => import("./pages/Shop.tsx"));
const Product = lazy(() => import("./pages/Product.tsx"));
const Search = lazy(() => import("./pages/Search.tsx"));
const Cart = lazy(() => import("./pages/Cart.tsx"));
const Checkout = lazy(() => import("./pages/Checkout.tsx"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const ColorChart = lazy(() => import("./pages/ColorChart.tsx"));
const Contact = lazy(() => import("./pages/Contact.tsx"));
const BalloonBook = lazy(() => import("./pages/BalloonBook.tsx"));
const BalloonMenu = lazy(() => import("./pages/BalloonMenu.tsx"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy.tsx"));
const TermsOfService = lazy(() => import("./pages/TermsOfService.tsx"));
const Returns = lazy(() => import("./pages/Returns.tsx"));
const TrackOrder = lazy(() => import("./pages/TrackOrder.tsx"));
const SizeGuide = lazy(() => import("./pages/SizeGuide.tsx"));
const Delivery = lazy(() => import("./pages/Delivery.tsx"));
const PlanMyParty = lazy(() => import("./pages/PlanMyParty.tsx"));
const MetaCheckout = lazy(() => import("./pages/MetaCheckout.tsx"));
const CookieSettings = lazy(() => import("./pages/CookieSettings.tsx"));
const FAQs = lazy(() => import("./pages/FAQs.tsx"));
const Auth = lazy(() => import("./pages/Auth.tsx"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent.tsx"));
const Favorites = lazy(() => import("./pages/Favorites.tsx"));
const GuidesHub = lazy(() => import("./pages/guides/GuidesHub.tsx"));
const HowToMakeBalloonBouquets = lazy(() => import("./pages/guides/HowToMakeBalloonBouquets.tsx"));
const HowManyBalloonsForAnArch = lazy(() => import("./pages/guides/HowManyBalloonsForAnArch.tsx"));
const HowLongDoHeliumBalloonsLast = lazy(() => import("./pages/guides/HowLongDoHeliumBalloonsLast.tsx"));
const KidsBirthdayPartyChecklist = lazy(() => import("./pages/guides/KidsBirthdayPartyChecklist.tsx"));
const GenderRevealPartyIdeas = lazy(() => import("./pages/guides/GenderRevealPartyIdeas.tsx"));
const HalloweenDecoratingIdeas = lazy(() => import("./pages/guides/HalloweenDecoratingIdeas.tsx"));
const HowToPickACostumeSize = lazy(() => import("./pages/guides/HowToPickACostumeSize.tsx"));
const BalloonBouquetsTampa = lazy(() => import("./pages/landing/BalloonBouquetsTampa.tsx"));
const HeliumBalloonFilling = lazy(() => import("./pages/landing/HeliumBalloonFilling.tsx"));
const BalloonDecor = lazy(() => import("./pages/landing/BalloonDecor.tsx"));
const PartyStoreBrandon = lazy(() => import("./pages/landing/PartyStoreBrandon.tsx"));
const HalloweenCostumesTampa = lazy(() => import("./pages/landing/HalloweenCostumesTampa.tsx"));
const BalloonDeliveryTampa = lazy(() => import("./pages/landing/BalloonDeliveryTampa.tsx"));

const AdminAudit = lazy(() => import("./pages/admin/Audit.tsx"));
const AdminWooAudit = lazy(() => import("./pages/admin/WooAudit.tsx"));
const AdminDebug = lazy(() => import("./pages/admin/Debug.tsx"));
const AdminBouquets = lazy(() => import("./pages/admin/Bouquets.tsx"));
const AdminWooSetup = lazy(() => import("./pages/admin/WooSetup.tsx"));
const AdminSyncStatus = lazy(() => import("./pages/admin/SyncStatus.tsx"));
const AdminWebhookSecret = lazy(() => import("./pages/admin/WebhookSecret.tsx"));
const AdminOrderEmails = lazy(() => import("./pages/admin/OrderEmails.tsx"));
const AdminPaymentsAudit = lazy(() => import("./pages/admin/PaymentsAudit.tsx"));
const AdminFilterAdmin = lazy(() => import("./pages/admin/FilterAdmin.tsx"));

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
  // Only subscribe to Cloud Realtime on admin routes. Every visitor otherwise
  // opens `products` + `woo_categories` channels which was a top driver of
  // Realtime credit usage. Storefront visitors get fresh data via React
  // Query staleTime + navigation refetches instead.
  const isAdminRoute =
    typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
  // Debounce realtime invalidations so a burst of product/category writes
  // (e.g. a Woo sync updating many rows) doesn't refetch the entire query
  // cache on every row change — that made the UI feel like it was
  // constantly reloading.
  const timer = useRef<number | null>(null);
  const onChange = useCallback(() => {
    if (timer.current !== null) return;
    timer.current = window.setTimeout(() => {
      timer.current = null;
      // Skip while the user is checking out — realtime invalidations
      // compete with tax/shipping/order requests and slow the flow.
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/checkout")) {
        return;
      }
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
  useRealtimeStorefront(onChange, isAdminRoute);
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
    <TooltipProvider>
      <Toaster />
      {/* Added-to-cart (and other) toasts live top-center so they never sit
          under the cart drawer (desktop) or the mobile tab bar (bottom). */}
      <Sonner position="top-center" />
      <CartProvider>
        <FulfillmentProvider>
        <StorefrontRealtime />
        <BrowserRouter>
          <ScrollToTop />
          <SkipLink />
          <GoogleAdsTag />
          <ConsentBanner />
          <PeekabooElf />
          <SantaSleigh />
          <div id="main-content" tabIndex={-1} className="outline-none">
          <ErrorBoundary>
          <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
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
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/size-guide" element={<SizeGuide />} />
            <Route path="/delivery" element={<Delivery />} />
            <Route path="/plan-my-party" element={<PlanMyParty />} />
            <Route path="/meta-checkout" element={<MetaCheckout />} />
            <Route path="/cookies" element={<CookieSettings />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/guides" element={<GuidesHub />} />
            <Route path="/guides/how-to-make-balloon-bouquets" element={<HowToMakeBalloonBouquets />} />
            <Route path="/guides/how-many-balloons-for-an-arch" element={<HowManyBalloonsForAnArch />} />
            <Route path="/guides/how-long-do-helium-balloons-last" element={<HowLongDoHeliumBalloonsLast />} />
            <Route path="/guides/kids-birthday-party-checklist" element={<KidsBirthdayPartyChecklist />} />
            <Route path="/guides/gender-reveal-party-ideas" element={<GenderRevealPartyIdeas />} />
            <Route path="/guides/halloween-decorating-ideas" element={<HalloweenDecoratingIdeas />} />
            <Route path="/guides/how-to-pick-a-costume-size" element={<HowToPickACostumeSize />} />
            <Route path="/party-store-brandon-fl" element={<PartyStoreBrandon />} />
            <Route path="/halloween-costumes-tampa" element={<HalloweenCostumesTampa />} />
            <Route path="/balloon-delivery-tampa" element={<BalloonDeliveryTampa />} />
            <Route path="/balloon-bouquets-tampa" element={<BalloonBouquetsTampa />} />
            <Route path="/helium-balloon-filling-brandon" element={<HeliumBalloonFilling />} />
            <Route path="/balloon-decor-arches-columns" element={<BalloonDecor />} />

            <Route path="/admin/audit" element={<RequireAdmin><AdminAudit /></RequireAdmin>} />
            <Route path="/admin/woo-audit" element={<RequireAdmin><AdminWooAudit /></RequireAdmin>} />
            <Route path="/admin/debug" element={<RequireAdmin><AdminDebug /></RequireAdmin>} />
            <Route path="/admin/bouquets" element={<RequireAdmin><AdminBouquets /></RequireAdmin>} />
            <Route path="/admin/woo-setup" element={<RequireAdmin><AdminWooSetup /></RequireAdmin>} />
            <Route path="/admin/sync-status" element={<RequireAdmin><AdminSyncStatus /></RequireAdmin>} />
            <Route path="/admin/webhook-secret" element={<RequireAdmin><AdminWebhookSecret /></RequireAdmin>} />
            <Route path="/admin/order-emails" element={<RequireAdmin><AdminOrderEmails /></RequireAdmin>} />
            <Route path="/admin/payments-audit" element={<RequireAdmin><AdminPaymentsAudit /></RequireAdmin>} />
            <Route path="/admin/filters" element={<RequireAdmin><AdminFilterAdmin /></RequireAdmin>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>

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
