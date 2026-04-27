import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cart";
import CartDrawer from "@/components/cart/CartDrawer";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import ProductBalloonBouquet from "./pages/ProductBalloonBouquet.tsx";
import CategoryPage from "./pages/Category.tsx";
import Product from "./pages/Product.tsx";
import Search from "./pages/Search.tsx";
import Brands from "./pages/Brands.tsx";
import Brand from "./pages/Brand.tsx";
import Collection from "./pages/Collection.tsx";
import Cart from "./pages/Cart.tsx";
import Checkout from "./pages/Checkout.tsx";
import CheckoutSuccess from "./pages/CheckoutSuccess.tsx";
import Login from "./pages/auth/Login.tsx";
import Register from "./pages/auth/Register.tsx";
import ForgotPassword from "./pages/auth/ForgotPassword.tsx";
import AccountDashboard from "./pages/account/AccountDashboard.tsx";
import Orders from "./pages/account/Orders.tsx";
import OrderDetail from "./pages/account/OrderDetail.tsx";
import Addresses from "./pages/account/Addresses.tsx";
import Wishlist from "./pages/account/Wishlist.tsx";
import Profile from "./pages/account/Profile.tsx";
import About from "./pages/content/About.tsx";
import Contact from "./pages/content/Contact.tsx";
import Stores from "./pages/content/Stores.tsx";
import Blog from "./pages/content/Blog.tsx";
import BlogPost from "./pages/content/BlogPost.tsx";
import Help from "./pages/content/Help.tsx";
import Shipping from "./pages/content/Shipping.tsx";
import Returns from "./pages/content/Returns.tsx";
import SizeGuide from "./pages/content/SizeGuide.tsx";
import CareGuide from "./pages/content/CareGuide.tsx";
import Privacy from "./pages/content/Privacy.tsx";
import Terms from "./pages/content/Terms.tsx";
import Accessibility from "./pages/content/Accessibility.tsx";
import ServerError from "./pages/ServerError.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <CartDrawer />
          <Routes>
          <Route path="/" element={<Index />} />
        <Route path="/product/balloon-bouquet" element={<ProductBalloonBouquet />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/search" element={<Search />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/brand/:slug" element={<Brand />} />
          <Route path="/collections/:slug" element={<Collection />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/success/:orderId" element={<CheckoutSuccess />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/account" element={<AccountDashboard />} />
          <Route path="/account/orders" element={<Orders />} />
          <Route path="/account/orders/:id" element={<OrderDetail />} />
          <Route path="/account/addresses" element={<Addresses />} />
          <Route path="/account/wishlist" element={<Wishlist />} />
          <Route path="/account/profile" element={<Profile />} />

          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/stores" element={<Stores />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/help" element={<Help />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/size-guide" element={<SizeGuide />} />
          <Route path="/care-guide" element={<CareGuide />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/accessibility" element={<Accessibility />} />

          <Route path="/500" element={<ServerError />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
