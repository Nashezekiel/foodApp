import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, MapPin, Package, ArrowRight, Clock, Copy, Check, Loader2 } from "lucide-react";
import { Order } from "@shared/api";
import { apiFetch } from "../lib/api";

export default function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    apiFetch(`/api/orders/track/${encodeURIComponent(orderId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setOrder(data?.order ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [orderId]);

  const handleCopyCode = async () => {
    const code = order?.orderCode || order?.id || "";
    await navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <p className="text-gray-600 font-semibold mb-4">Order not found.</p>
        <Link to="/menu">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white font-bold">
            Back to Menu
          </Button>
        </Link>
      </div>
    );
  }

  const isPaystack = order.paymentMethod === "paystack";
  const isBankTransfer = order.paymentMethod === "bank_transfer";
  const isAwaitingConfirmation = order.status === "pending_confirmation";

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/60 via-white to-amber-50/30 flex flex-col pb-24 md:pb-0">
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full">

        {/* Animated Success Badge */}
        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute w-24 h-24 rounded-full bg-green-100 animate-ping opacity-30" />
            <div className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-200 relative">
              <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-5 tracking-tight">
            {isAwaitingConfirmation ? "Order Received!" : "Order Confirmed!"} 🎉
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            {isAwaitingConfirmation
              ? "Your order is with the bakery. A team member will contact you to confirm it."
              : isPaystack
              ? "Your payment is confirmed. The bakery is being notified now."
              : "Your order was placed! Awaiting payment verification by admin."}
          </p>
        </div>

        {/* Order Code Card */}
        <div
          className={`rounded-2xl p-5 mb-6 text-center border-2 ${
            !isAwaitingConfirmation && isPaystack
              ? "bg-green-50 border-green-200"
              : "bg-amber-50 border-amber-200"
          }`}
        >
          {order.orderCode ? (
            <>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">
                Your Order Code
              </p>
              <p className="text-3xl font-black tracking-widest text-gray-900">
                {order.orderCode}
              </p>
              <button
                onClick={handleCopyCode}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors"
              >
                {copied ? (
                  <><Check className="w-3.5 h-3.5 text-green-500" /> Copied!</>
                ) : (
                  <><Copy className="w-3.5 h-3.5" /> Copy Code</>
                )}
              </button>
            </>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">
                Order Reference
              </p>
              <p className="text-base font-black text-gray-900 font-mono break-all">
                {order.id}
              </p>
              <p className="text-xs text-amber-700 mt-2 font-semibold">
                Keep this reference to track your order
              </p>
            </>
          )}
        </div>

        {isAwaitingConfirmation && (
          <div className="bg-white rounded-2xl border border-orange-200 p-5 mb-6 space-y-2">
            <div className="font-bold text-gray-900 text-sm">What happens next?</div>
            <p className="text-xs text-gray-600 leading-relaxed">
              The bakery will review your items and delivery details, then contact you to confirm
              the order and arrange payment directly. No online payment has been taken.
            </p>
          </div>
        )}

        {/* Bank Transfer Alert */}
        {isBankTransfer && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6 space-y-3">
            <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
              <span className="text-lg">🏦</span>
              Payment Under Review
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Your bank transfer proof has been submitted. Our admin will verify and confirm your
              payment within <strong>5 minutes</strong>. You can close this tab — we'll update your
              order status and you can check it anytime.
            </p>
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-800 font-semibold">
              💡 Keep your order code handy — you'll need it to track your delivery.
            </div>
          </div>
        )}

        {/* Paystack Confirmed */}
        {isPaystack && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6 text-sm text-green-800 font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            Payment auto-confirmed via Paystack. Your order has been sent to the kitchen!
          </div>
        )}

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Package className="w-4 h-4 text-orange-500" />
              Order Summary
            </h2>
          </div>
          <div className="p-5 space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-gray-700 font-medium max-w-[65%] leading-snug">
                  {item.quantity}× {item.mealName}
                </span>
                <span className="font-bold text-gray-900">
                  ₦{(item.mealPrice * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
            <div className="border-t border-gray-100 pt-3 space-y-1.5">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Subtotal</span>
                <span>₦{order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Delivery Fee</span>
                <span>₦{order.deliveryFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-gray-900 pt-1 border-t border-gray-100">
                <span>Order Total</span>
                <span className="text-orange-600">₦{order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-8 flex items-start gap-3 text-sm">
          <MapPin className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-gray-900 mb-0.5">Delivery Address</p>
            <p className="text-gray-600 text-xs leading-relaxed">{order.deliveryAddress}</p>
            {order.landmark && (
              <p className="text-gray-500 text-xs mt-1">
                <strong>Landmark:</strong> {order.landmark}
              </p>
            )}
          </div>
        </div>

        {/* ETA Info */}
        <div className="flex items-center gap-3 bg-orange-50 border border-orange-100 rounded-2xl p-4 mb-8 text-sm text-orange-900">
          <Clock className="w-5 h-5 text-orange-500 flex-shrink-0" />
          <p>
            <strong>Estimated delivery:</strong> 30–45 minutes after the bakery confirms your order.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={`/order-tracking/${encodeURIComponent(order.orderCode || "")}`}
            className="flex-1"
          >
            <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl py-6 flex items-center justify-center gap-2 text-sm shadow-md shadow-orange-100">
              Track Live Order
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/menu" className="flex-1">
            <Button
              variant="outline"
              className="w-full py-6 font-semibold border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl text-sm"
            >
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
