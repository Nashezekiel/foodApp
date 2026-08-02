import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Package, MapPin, Clock, ArrowRight, RefreshCw, ShoppingBag, Eye, RotateCcw, Loader2 } from "lucide-react";
import { Order, OrderStatus } from "@shared/api";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

const STATUS_META: Record<OrderStatus, { label: string; badgeClass: string; icon: string }> = {
  pending_payment: { label: "Awaiting Payment", badgeClass: "bg-gray-100 text-gray-700", icon: "⏳" },
  payment_under_review: { label: "Pending Approval", badgeClass: "bg-amber-100 text-amber-700", icon: "🔍" },
  payment_confirmed: { label: "Payment Confirmed", badgeClass: "bg-blue-100 text-blue-700", icon: "✅" },
  preparing: { label: "Preparing", badgeClass: "bg-purple-100 text-purple-700", icon: "👨‍🍳" },
  assigned_to_rider: { label: "Rider Assigned", badgeClass: "bg-indigo-100 text-indigo-700", icon: "🏍️" },
  out_for_delivery: { label: "Out for Delivery", badgeClass: "bg-orange-100 text-orange-700", icon: "🚀" },
  delivered: { label: "Delivered ✓", badgeClass: "bg-green-100 text-green-700", icon: "🎉" },
  cancelled: { label: "Cancelled", badgeClass: "bg-red-100 text-red-700", icon: "❌" },
};

export default function MyOrders() {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.phone) {
      fetchOrders(user.phone);
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchOrders = async (phone: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/by-phone/${encodeURIComponent(phone)}`);
      if (res.ok) {
        const data = await res.json();
        // Sort newest first
        setOrders(data.sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    } catch {
      setError("Failed to load orders. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50/60 pb-24 md:pb-0">
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-4">
            <div className="text-5xl">🔐</div>
            <h1 className="text-xl font-black text-gray-900">Sign In to View Orders</h1>
            <p className="text-sm text-gray-500">
              Create an account or log in to access your full order history and re-order favourites.
            </p>
            <Button
              onClick={() => navigate("/login")}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
            >
              Log In
            </Button>
            <Button
              onClick={() => navigate("/signup")}
              variant="outline"
              className="w-full font-bold rounded-xl"
            >
              Create Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!user.phone) {
    return (
      <div className="min-h-screen bg-gray-50/60 pb-24 md:pb-0">
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-4">
            <div className="text-5xl">📱</div>
            <h1 className="text-xl font-black text-gray-900">Phone Number Required</h1>
            <p className="text-sm text-gray-500">
              Your account needs a phone number to look up orders. Please place an order with your phone number.
            </p>
            <Link to="/menu">
              <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl">
                Place an Order
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/60 pb-24 md:pb-0">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900">My Orders</h1>
            <p className="text-sm text-gray-500 mt-1">
              {user.name}'s order history · {user.phone}
            </p>
          </div>
          <Button
            onClick={() => fetchOrders(user!.phone!)}
            variant="outline"
            size="sm"
            className="flex items-center gap-1.5 text-xs font-semibold border-gray-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <p className="text-red-600 font-semibold text-sm">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-4">
            <ShoppingBag className="w-14 h-14 mx-auto text-gray-200" />
            <div>
              <p className="font-black text-gray-900 text-lg">No orders yet</p>
              <p className="text-sm text-gray-500 mt-1">
                When you place orders with phone number <strong>{user.phone}</strong>, they'll appear here.
              </p>
            </div>
            <Link to="/menu">
              <Button className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl px-8 mt-2">
                Browse Menu <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const meta = STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-gray-150 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{meta.icon}</span>
                      <div>
                        <p className="text-xs font-black text-gray-900">
                          {order.orderCode ? `#${order.orderCode}` : `ID: ${order.id.slice(6, 14)}`}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {new Date(order.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-3">
                    {/* Items preview */}
                    <div className="space-y-1">
                      {order.items.slice(0, 2).map((item, i) => (
                        <div key={i} className="flex justify-between text-xs text-gray-700">
                          <span className="truncate max-w-[220px] font-medium">
                            {item.quantity}× {item.mealName}
                          </span>
                          <span className="font-semibold text-gray-900 flex-shrink-0 ml-2">
                            ₦{(item.mealPrice * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <p className="text-[11px] text-gray-400 font-medium">
                          +{order.items.length - 2} more item{order.items.length - 2 > 1 ? "s" : ""}
                        </p>
                      )}
                    </div>

                    {/* Address + total */}
                    <div className="flex items-start justify-between pt-2 border-t border-gray-100">
                      <div className="flex items-start gap-1.5 text-xs text-gray-500 max-w-[60%]">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2 leading-relaxed">{order.deliveryAddress}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-gray-400">Total</p>
                        <p className="text-sm font-black text-orange-600">₦{order.total.toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-1">
                      <Link
                        to={`/order-tracking/${order.orderCode || order.id}`}
                        className="flex-1"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full text-xs font-bold border-gray-200 flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Track / View
                        </Button>
                      </Link>
                      {order.status === "delivered" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            order.items.forEach((item) => {
                              addToCart(
                                {
                                  id: item.mealId,
                                  name: item.mealName,
                                  price: item.mealPrice,
                                  category: "Custom Combo",
                                  image: "",
                                  rating: 0,
                                  reviews: 0,
                                  spicyLevel: 0,
                                  available: true,
                                  description: "",
                                  stockStatus: "in_stock",
                                },
                                item.quantity,
                                item.notes
                              );
                            });
                            navigate("/cart");
                          }}
                          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Re-order
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
