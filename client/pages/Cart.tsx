import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, MapPin, Shield } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { OrderStatus } from "@shared/api";
import { apiFetch } from "../lib/api";

export default function Cart() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    updateNotes,
    subtotal,
    deliveryFee,
    total,
  } = useCart();

  const [latestOrder, setLatestOrder] = useState<{
    id: string;
    orderCode?: string;
    status: OrderStatus;
    createdAt?: string;
  } | null>(null);

  const totalItemsCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const stored = window.localStorage.getItem("latestOrder");
    if (!stored) return;

    try {
      const parsed = JSON.parse(stored);
      setLatestOrder(parsed);

      if (parsed.orderCode) {
        apiFetch(`/api/orders/track/${encodeURIComponent(parsed.orderCode)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((result) => {
            if (result?.order) {
              const order = result.order;
              setLatestOrder(order);
              window.localStorage.setItem("latestOrder", JSON.stringify(order));
            }
          })
          .catch((err) => console.error("Could not refresh latest order:", err));
      }
    } catch {
      window.localStorage.removeItem("latestOrder");
    }
  }, []);

  const statusMeta: Record<OrderStatus, { label: string; description: string; badgeClass: string }> = {
    pending_payment: {
      label: "Awaiting Payment",
      description: "Your order is waiting for payment completion.",
      badgeClass: "bg-gray-100 text-gray-700",
    },
    payment_under_review: {
      label: "Pending Approval",
      description: "Your transfer proof is under review by the admin.",
      badgeClass: "bg-amber-100 text-amber-700",
    },
    payment_confirmed: {
      label: "Payment Confirmed",
      description: "Your payment is confirmed and the kitchen is about to be approved.",
      badgeClass: "bg-blue-100 text-blue-700",
    },
    preparing: {
      label: "Meal in Progress",
      description: "The kitchen has started preparing your meal.",
      badgeClass: "bg-purple-100 text-purple-700",
    },
    assigned_to_rider: {
      label: "Rider Assigned",
      description: "A rider has been assigned and is getting ready for pickup.",
      badgeClass: "bg-indigo-100 text-indigo-700",
    },
    out_for_delivery: {
      label: "Out for Delivery",
      description: "Your meal is on the way to your address.",
      badgeClass: "bg-orange-100 text-orange-700",
    },
    delivered: {
      label: "Delivered",
      description: "Your meal has been delivered successfully.",
      badgeClass: "bg-green-100 text-green-700",
    },
    cancelled: {
      label: "Cancelled",
      description: "This order has been cancelled.",
      badgeClass: "bg-red-100 text-red-700",
    },
  };

  const currentStatus = latestOrder ? statusMeta[latestOrder.status] : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Page Header */}
      <div className="bg-white border-b border-gray-100 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Your Cart</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            {totalItemsCount > 0
              ? `${totalItemsCount} item${totalItemsCount > 1 ? "s" : ""} ready for checkout`
              : "Add meals from our menu to get started"}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
        {latestOrder && currentStatus && (
          <div className="mb-6 rounded-2xl border border-orange-100 bg-orange-50 p-4 sm:p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-orange-600">Meal Status</p>
                <h2 className="text-lg font-black text-gray-900">{currentStatus.label}</h2>
                <p className="text-sm text-gray-600 mt-1">{currentStatus.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${currentStatus.badgeClass}`}>
                  {currentStatus.label}
                </span>
                <Link to={`/order-tracking/${latestOrder.orderCode || latestOrder.id}`}>
                  <Button variant="outline" size="sm" className="border-orange-200 text-orange-600 hover:bg-orange-100">
                    View Tracking
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {cartItems.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 gap-5 text-center max-w-sm mx-auto">
            <div className="w-24 h-24 rounded-3xl bg-gray-100 border border-gray-200 flex items-center justify-center">
              <ShoppingBag className="w-12 h-12 text-gray-300" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">Your cart is empty</h2>
              <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                Browse our authentic Nigerian menu and add your favourite meals to get started!
              </p>
            </div>
            <Link to="/menu" className="w-full">
              <Button size="lg" className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl py-6 shadow-md shadow-orange-100">
                Browse Menu
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-base font-black text-gray-900 uppercase tracking-wider text-xs text-gray-400">Order Items</h2>

              <div className="space-y-3">
                {cartItems.map(item => (
                  <div key={item.mealId} className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex gap-3 sm:gap-4">
                      {/* Item Image */}
                      <img
                        src={item.image}
                        alt={item.mealName}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover flex-shrink-0 border border-gray-100"
                      />

                      {/* Item Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-black text-orange-500 uppercase tracking-wider">{item.category}</span>
                            <h3 className="font-extrabold text-gray-900 text-sm sm:text-base leading-snug line-clamp-1 mt-0.5">{item.mealName}</h3>
                            
                            {/* Render custom combo breakdown details */}
                            {item.category === "Custom Combo" && item.notes && (
                              <div className="mt-2 text-[11px] space-y-1.5 bg-gray-50 p-3 rounded-xl border border-gray-150 text-gray-700">
                                {(() => {
                                  try {
                                    const parsed = JSON.parse(item.notes);
                                    return Object.entries(parsed).map(([category, selectedItem]: [string, any]) => (
                                      <div key={category} className="flex justify-between gap-4">
                                        <span className="text-gray-400 font-bold">{category}:</span>
                                        <span className="font-extrabold text-gray-900">{selectedItem.name} (+₦{selectedItem.price.toLocaleString()})</span>
                                      </div>
                                    ));
                                  } catch (e) {
                                    return <p className="text-gray-400 italic">Custom combo elements</p>;
                                  }
                                })()}
                              </div>
                            )}

                            {/* Modify Button */}
                            {item.category === "Custom Combo" && (
                              <div className="mt-2">
                                <Link to={`/menu?editComboId=${item.mealId}`}>
                                  <Button variant="outline" size="sm" className="text-[10px] h-7 px-3 border-orange-250 text-orange-655 hover:bg-orange-50 font-bold rounded-lg">
                                    Modify Options
                                  </Button>
                                </Link>
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => removeFromCart(item.mealId)}
                            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3 gap-3 flex-wrap">
                          {/* Quantity Control */}
                          <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.mealId, item.quantity - 1)}
                              className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 font-bold text-gray-600 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 py-1 font-black text-gray-900 text-sm min-w-8 text-center border-x border-gray-200">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.mealId, item.quantity + 1)}
                              className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 font-bold text-gray-600 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-base sm:text-lg font-black text-orange-500">
                            ₦{(item.mealPrice * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <input
                        type="text"
                        placeholder="Special instructions (e.g., no pepper, extra meat)..."
                        value={item.notes}
                        onChange={e => updateNotes(item.mealId, e.target.value)}
                        className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all text-gray-700 placeholder-gray-400"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Add More */}
              <Link to="/menu" className="block mt-4">
                <button className="w-full border-2 border-dashed border-gray-200 hover:border-orange-300 rounded-2xl py-4 text-sm font-bold text-gray-400 hover:text-orange-500 transition-colors flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add More Items
                </button>
              </Link>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm sticky top-20 space-y-5">
                <h3 className="text-sm font-black text-gray-400 uppercase tracking-wider">Order Summary</h3>

                {/* Line Items */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal ({totalItemsCount} item{totalItemsCount > 1 ? "s" : ""})</span>
                    <span className="font-semibold text-gray-900">₦{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Delivery Fee</span>
                    <span className="font-semibold text-gray-900">
                      {deliveryFee > 0 ? `₦${deliveryFee.toLocaleString()}` : "—"}
                    </span>
                  </div>
                  <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                    <span className="font-black text-gray-900">Total</span>
                    <span className="text-xl sm:text-2xl font-black text-orange-500">₦{total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Trust Signals */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 rounded-xl p-3 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold text-gray-900">Map Drop-Pin</p>
                      <p className="text-[10px] text-gray-500">GPS location next</p>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 flex items-start gap-2">
                    <Shield className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold text-gray-900">Bank Transfer</p>
                      <p className="text-[10px] text-gray-500">Upload receipt proof</p>
                    </div>
                  </div>
                </div>

                {/* Checkout CTA */}
                <Link to="/checkout/address" className="block">
                  <Button size="lg" className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black py-6 rounded-xl shadow-lg shadow-orange-100 flex items-center justify-center gap-2 text-sm transition-all hover:-translate-y-0.5 hover:shadow-orange-200">
                    Proceed to Checkout
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>

                <p className="text-[11px] text-gray-400 text-center leading-relaxed">
                  You'll pin your delivery address on a map and upload bank receipt proof in the next steps.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800 mt-auto text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; 2024 Zeplynk Eats. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/rider/dashboard" className="hover:text-white transition-colors">Rider Dashboard</Link>
            <Link to="/admin/dashboard" className="hover:text-white text-orange-450 font-bold transition-colors">Admin Section</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
