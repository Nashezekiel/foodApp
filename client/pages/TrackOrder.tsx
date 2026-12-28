import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Package, ArrowRight, Clock, CheckCircle2, X, RefreshCw } from "lucide-react";
import { Order, OrderStatus } from "@shared/api";
import { apiFetch } from "../lib/api";

const STATUS_META: Record<OrderStatus, { label: string; badgeClass: string }> = {
  pending_payment: { label: "Awaiting Payment", badgeClass: "bg-gray-100 text-gray-700" },
  pending_confirmation: { label: "Awaiting Bakery Confirmation", badgeClass: "bg-amber-100 text-amber-700" },
  payment_under_review: { label: "Pending Approval", badgeClass: "bg-amber-100 text-amber-700" },
  payment_confirmed: { label: "Payment Confirmed", badgeClass: "bg-blue-100 text-blue-700" },
  preparing: { label: "Preparing", badgeClass: "bg-purple-100 text-purple-700" },
  assigned_to_rider: { label: "Rider Assigned", badgeClass: "bg-indigo-100 text-indigo-700" },
  out_for_delivery: { label: "Out for Delivery", badgeClass: "bg-orange-100 text-orange-700" },
  delivered: { label: "Delivered ✓", badgeClass: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", badgeClass: "bg-red-100 text-red-700" },
};

export default function TrackOrder() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [latestOrder, setLatestOrder] = useState<Order | null>(null);
  const [loadingLatest, setLoadingLatest] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("latestOrder");
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored);
      if (parsed.orderCode) {
        setLoadingLatest(true);
        apiFetch(`/api/orders/track/${encodeURIComponent(parsed.orderCode)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((result) => {
            if (result?.order) {
              const order = result.order as Order;
              setLatestOrder(order);
              localStorage.setItem("latestOrder", JSON.stringify(order));
            }
          })
          .catch((err) => console.error("Could not refresh latest order:", err))
          .finally(() => setLoadingLatest(false));
      }
    } catch {
      localStorage.removeItem("latestOrder");
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Please enter your order code.");
      return;
    }
    setError("");
    navigate(`/order-tracking/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50/60 pb-24 md:pb-0">

      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-100 text-3xl mb-4 shadow-sm">
            🏍️
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Track Your Order
          </h1>
          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
            Enter your order code to see status and delivery tracking.
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Order Code
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => { setCode(e.target.value); setError(""); }}
                  placeholder="e.g. ZLK-0123ABCD..."
                  className="flex-1 px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-gray-50 focus:bg-white transition-all font-mono"
                />
                <Button
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 rounded-xl flex items-center gap-2 shadow-md shadow-orange-100"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden sm:inline">Track</span>
                </Button>
              </div>
              {error && (
                <p className="text-xs text-red-600 font-semibold mt-2 flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-start gap-2 p-3 bg-orange-50 border border-orange-100 rounded-xl text-xs text-orange-800">
              <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>
                Your <strong>Order Code</strong> is shown on the order confirmation page. Keep it private; it is used to access tracking.
              </p>
            </div>
          </form>
        </div>

        {/* Latest Order Card */}
        {loadingLatest ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-gray-400 animate-spin" />
            <p className="text-sm text-gray-500">Loading your latest order...</p>
          </div>
        ) : latestOrder ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Latest Order
                </span>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  STATUS_META[latestOrder.status]?.badgeClass ?? "bg-gray-100 text-gray-700"
                }`}
              >
                {STATUS_META[latestOrder.status]?.label ?? latestOrder.status}
              </span>
            </div>

            <div className="p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-black text-gray-900">
                    {latestOrder.orderCode
                      ? `Code: ${latestOrder.orderCode}`
                      : `ID: ${latestOrder.id.slice(0, 12)}...`}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(latestOrder.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <p className="text-sm font-black text-orange-600">
                  ₦{latestOrder.total.toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Package className="w-4 h-4 text-gray-400" />
                <span>
                  {latestOrder.items.length} item{latestOrder.items.length !== 1 ? "s" : ""}
                </span>
                <span className="text-gray-300">•</span>
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span className="truncate max-w-[160px]">{latestOrder.deliveryAddress}</span>
              </div>

              <Link
                to={`/order-tracking/${encodeURIComponent(latestOrder.orderCode || "")}`}
              >
                <Button className="w-full mt-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Track This Order
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-semibold">No recent orders found</p>
            <p className="text-xs mt-1">Place your first order to track it here</p>
            <Link to="/menu" className="inline-block mt-4">
              <Button className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl px-6">
                Browse Menu
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
