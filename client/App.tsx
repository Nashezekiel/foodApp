import "./global.css";

import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import CheckoutAddress from "./pages/CheckoutAddress";
import CheckoutReview from "./pages/CheckoutReview";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderTracking from "./pages/OrderTracking";
import TrackOrder from "./pages/TrackOrder";
import MyOrders from "./pages/MyOrders";
import RiderDashboard from "./pages/RiderDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminMenu from "./pages/AdminMenu";
import AdminRiders from "./pages/AdminRiders";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminKitchen from "./pages/AdminKitchen";
import AdminSettings from "./pages/AdminSettings";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Pricing from "./pages/Pricing";
import NotFound from "./pages/NotFound";
import AuthGuard from "./components/AuthGuard";
import MobileNav from "./components/MobileNav";
import NetworkStatus from "./components/NetworkStatus";
import Navbar from "./components/Navbar";
import { CartProvider } from "./hooks/useCart";
import { AuthProvider } from "./hooks/useAuth";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
        console.error("Service worker registration failed.", error);
      });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <NetworkStatus />
            <Navbar />
            <main className="min-h-screen pb-24 md:pb-0">
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout/address" element={<CheckoutAddress />} />
                <Route path="/checkout/review" element={<CheckoutReview />} />
                <Route path="/checkout/payment" element={<CheckoutReview />} />
                <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
                <Route path="/track" element={<TrackOrder />} />
                <Route path="/track/:orderIdOrCode" element={<OrderTracking />} />
                <Route path="/order-tracking/:orderIdOrCode" element={<OrderTracking />} />
                <Route path="/my-orders" element={<MyOrders />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/pricing" element={<Pricing />} />

                {/* Rider Protected Routes */}
                <Route
                  path="/rider/dashboard"
                  element={
                    <AuthGuard role="rider">
                      <RiderDashboard />
                    </AuthGuard>
                  }
                />

                {/* Admin Protected Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <AuthGuard role="admin">
                      <AdminDashboard />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <AuthGuard role="admin">
                      <AdminOrders />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/menu"
                  element={
                    <AuthGuard role="admin">
                      <AdminMenu />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/riders"
                  element={
                    <AuthGuard role="admin">
                      <AdminRiders />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/analytics"
                  element={
                    <AuthGuard role="admin">
                      <AdminAnalytics />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/kitchen"
                  element={
                    <AuthGuard role="admin">
                      <AdminKitchen />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <AuthGuard role="admin">
                      <AdminSettings />
                    </AuthGuard>
                  }
                />

                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <MobileNav />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </TooltipProvider>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
