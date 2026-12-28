import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, MapPin, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Order } from "@shared/api";
import { useCart } from "../hooks/useCart";
import { apiFetch } from "../lib/api";

export default function CheckoutReview() {
  const {
    cartItems,
    addressDetails,
    subtotal,
    deliveryFee,
    total,
    clearCart,
    deliveryError,
    orderingOpen,
  } = useCart();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/menu");
      return;
    }
    if (!addressDetails.customerName || !addressDetails.phone || !addressDetails.address) {
      navigate("/checkout/address");
    }
  }, [addressDetails, cartItems.length, navigate]);

  const handlePlaceOrder = async () => {
    if (!orderingOpen || deliveryError || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      idempotencyKey.current ||= crypto.randomUUID();
      const orderRes = await apiFetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify({
          customerName: addressDetails.customerName.trim(),
          customerPhone: addressDetails.phone,
          items: cartItems,
          subtotal,
          deliveryFee,
          total,
          paymentMethod: "unpaid",
          deliveryAddress: addressDetails.address,
          deliveryLat: addressDetails.latitude,
          deliveryLng: addressDetails.longitude,
          landmark: addressDetails.landmark,
        }),
      });

      if (!orderRes.ok) {
        const response = await orderRes.json().catch(() => null) as { error?: string } | null;
        throw new Error(response?.error || "We couldn't place your order. Please try again.");
      }

      const createdOrder = await orderRes.json() as Order;
      if (!createdOrder.orderCode) {
        throw new Error(`Your order was received, but its tracking code is missing. Please contact the bakery with reference ${createdOrder.id}.`);
      }
      clearCart();
      window.localStorage.setItem("latestOrder", JSON.stringify(createdOrder));
      navigate(`/order-confirmation/${encodeURIComponent(createdOrder.orderCode)}`);
    } catch (err) {
      console.error("Could not place bakery order:", err);
      setErrorMessage(err instanceof Error ? err.message : "We couldn't place your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const canPlaceOrder = orderingOpen && !deliveryError && !isSubmitting;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
          <Link to="/checkout/address" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to Address</span>
          </Link>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">Review Your Order</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-orange-600 uppercase tracking-wider">Step 3 of 3</span>
            <span className="text-xs sm:text-sm text-green-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Ready to place order
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-orange-500 h-2 rounded-full w-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-8 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Everything look right?</h2>
            <p className="text-sm text-gray-600">
              Place your order now. A bakery team member will confirm it with you before preparation.
            </p>
          </div>

          {errorMessage && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
              {errorMessage}
            </div>
          )}
          {!orderingOpen && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
              The bakery is temporarily not taking orders.
            </div>
          )}
          {deliveryError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              {deliveryError}
            </div>
          )}

          <section className="rounded-xl border border-gray-200 p-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
              <PackageCheck className="w-4 h-4 text-orange-500" />
              Your Items
            </h3>
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.mealId} className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-700">{item.quantity} × {item.mealName}</span>
                  <span className="font-semibold text-gray-900">
                    ₦{(item.mealPrice * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 p-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-orange-500" />
              Delivery Details
            </h3>
            <p className="text-sm font-semibold text-gray-900">{addressDetails.customerName}</p>
            <p className="text-sm text-gray-600">{addressDetails.phone}</p>
            <p className="text-sm text-gray-600 mt-1">{addressDetails.address}</p>
            {addressDetails.landmark && (
              <p className="text-sm text-gray-500 mt-1">Near: {addressDetails.landmark}</p>
            )}
          </section>

          <section className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span><span>₦{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span><span>₦{deliveryFee.toLocaleString()}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-base">
              <span className="text-gray-900">Order Total</span>
              <span className="text-orange-600">₦{total.toLocaleString()}</span>
            </div>
          </section>

          <p className="rounded-lg bg-orange-50 p-3 text-xs leading-relaxed text-orange-900">
            No online payment is collected here. The bakery will contact you to confirm your order
            and arrange payment directly.
          </p>
        </div>

        <div className="flex gap-3 sm:gap-4 mt-5">
          <Link to="/checkout/address" className="flex-1">
            <Button variant="outline" size="lg" className="w-full py-6 text-sm font-semibold">
              Edit Address
            </Button>
          </Link>
          <Button
            onClick={handlePlaceOrder}
            disabled={!canPlaceOrder}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-6 text-sm disabled:bg-gray-300 disabled:text-gray-500"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Placing Order...
              </span>
            ) : (
              "Place Order"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
