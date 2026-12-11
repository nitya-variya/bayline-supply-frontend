import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AccountProvider } from "@/context/AccountContext";
import { VehicleProvider } from "@/context/VehicleContext";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";

import Home from "./pages/Home";
import MainLayout from "./components/layout/MainLayout";
import { Preloader, RouteLoader } from "./components/ui/Preloader";

const Shop = lazy(() => import("./pages/Shop"));
const Product = lazy(() => import("./pages/Product"));
const QuickOrder = lazy(() => import("./pages/QuickOrder"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Account = lazy(() => import("./pages/Account"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const RequestQuote = lazy(() => import("./pages/RequestQuote"));
const PolicyPage = lazy(() => import("./pages/PolicyPage"));
const Sitemap = lazy(() => import("./pages/Sitemap"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <AccountProvider>
      <VehicleProvider>
        <CartProvider>
          <ToastProvider>
            <BrowserRouter>
              <ScrollManager />
              <Preloader />
              <Suspense fallback={<RouteLoader />}>
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/product/:slug" element={<Product />} />
                    <Route path="/quick-order" element={<QuickOrder />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/request-quote" element={<RequestQuote />} />
                    <Route path="/terms" element={<PolicyPage docKey="terms" />} />
                    <Route path="/privacy" element={<PolicyPage docKey="privacy" />} />
                    <Route path="/returns" element={<PolicyPage docKey="returns" />} />
                    <Route path="/sitemap" element={<Sitemap />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ToastProvider>
        </CartProvider>
      </VehicleProvider>
    </AccountProvider>
  );
}

export default App;