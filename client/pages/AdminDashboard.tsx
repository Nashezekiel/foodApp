import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BarChart3, ShoppingBag, Users, Star, TrendingUp, ChefHat, Eye, RefreshCw, Loader2, Bell, X, Package } from "lucide-react";
import { Order, Rider, AdminNotification } from "@shared/api";
import { apiFetch } from "../lib/api";

interface AnalyticsData {
  todayOrders: number;
  todayRevenue: number;
  totalRevenue: number;
  statusCounts: Record<string, number>;
  dailyRevenue: { date: string; revenue: number }[];
  topMeals: { name: string; sold: number; revenue: number }[];
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  // Notification state
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toastNotif, setToastNotif] = useState<AdminNotification | null>(null);
  const knownNotificationIds = useRef<Set<string>>(new Set());
  const hasLoadedNotifications = useRef(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const fetchData = async () => {
    setLoading(true);
    try {
      const ordersRes = await apiFetch("/api/orders");
      if (!ordersRes.ok) throw new Error("Could not load bakery orders.");
      const ordersData = await ordersRes.json();
      setOrders(ordersData);

      const analyticsRes = await apiFetch("/api/analytics");
      if (!analyticsRes.ok) throw new Error("Could not load bakery reports.");
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData);

      const ridersRes = await apiFetch("/api/riders");
      if (!ridersRes.ok) throw new Error("Could not load the rider list.");
      const ridersData = await ridersRes.json();
      setRiders(ridersData);
      setDashboardError("");
    } catch (err) {
      console.error("Error fetching admin data:", err);
      setDashboardError(err instanceof Error ? err.message : "Could not load dashboard information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const fetchNotifications = async () => {
      try {
        const response = await apiFetch("/api/admin/notifications");
        if (!response.ok) throw new Error("Unable to load notifications.");
        const next: AdminNotification[] = await response.json();
        const firstLoad = !hasLoadedNotifications.current;
        const newest = next.find((notification) => !knownNotificationIds.current.has(notification.id));
        if (!firstLoad && newest) {
          setToastNotif(newest);
          window.setTimeout(() => setToastNotif(null), 5000);
          fetchData();
        }
        knownNotificationIds.current = new Set(next.map((notification) => notification.id));
        hasLoadedNotifications.current = true;
        setNotifications(next);
      } catch (err) {
        console.error("Error fetching admin notifications:", err);
      }
    };
    fetchNotifications();
    const interval = window.setInterval(fetchNotifications, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const handleConfirmPayment = async (orderId: string) => {
    setVerifyingId(orderId);
    setActionError("");
    try {
      const res = await apiFetch(`/api/orders/${orderId}/confirm-payment`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Could not confirm this payment. Refresh and try again.");
      await fetchData();
      setShowModal(false);
    } catch (err) {
      console.error("Error confirming payment:", err);
      setActionError(err instanceof Error ? err.message : "Could not confirm this payment.");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleRejectPayment = async (orderId: string) => {
    setVerifyingId(orderId);
    setActionError("");
    try {
      const res = await apiFetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (!res.ok) throw new Error("Could not cancel this order. Refresh and try again.");
      await fetchData();
      setShowModal(false);
    } catch (err) {
      console.error("Error cancelling order:", err);
      setActionError(err instanceof Error ? err.message : "Could not cancel this order.");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleAcceptOrder = async (orderId: string) => {
    setVerifyingId(orderId);
    setActionError("");
    try {
      const response = await apiFetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "preparing" }),
      });
      if (!response.ok) throw new Error("Could not accept this order. Refresh and try again.");
      await fetchData();
      setShowModal(false);
    } catch (err) {
      console.error("Error accepting order:", err);
      setActionError(err instanceof Error ? err.message : "Could not accept this order.");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleNotificationToggle = async () => {
    const opening = !showNotifications;
    setShowNotifications(opening);
    if (!opening) return;
    const previousNotifications = notifications;
    setNotifications((previous) => previous.map((notification) => ({ ...notification, read: true })));
    try {
      const response = await apiFetch("/api/admin/notifications/read", { method: "POST" });
      if (!response.ok) throw new Error("Could not mark notifications as read.");
    } catch (err) {
      setNotifications(previousNotifications);
      console.error("Error marking notifications read:", err);
    }
  };

  const ordersNeedingAction = orders.filter(
    (order) => order.status === "pending_confirmation" || order.status === "payment_under_review"
  );
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-1 sm:gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm sm:text-lg flex-shrink-0">
                J
              </div>
              <h1 className="text-sm sm:text-2xl font-bold text-gray-900 hidden xs:inline">Joaquin Bakery Admin</h1>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={handleNotificationToggle}
                  className="relative w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-150 shadow-2xl z-20 overflow-hidden">
                      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                        <h4 className="font-black text-sm text-gray-900">Notifications</h4>
                        <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                        {notifications.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-10 gap-2 text-gray-400">
                            <Bell className="w-8 h-8" />
                            <p className="text-xs font-semibold">No notifications yet</p>
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className={`px-4 py-3 flex gap-3 items-start ${n.read ? "" : "bg-orange-50/50"}`}>
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${ n.type === "new_order" ? "bg-orange-100" : "bg-green-100" }`}>
                                {n.type === "new_order" ? <Package className="w-4 h-4 text-orange-600" /> : <ShoppingBag className="w-4 h-4 text-green-600" />}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-gray-900">{n.message}</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">Total: ₦{n.total?.toLocaleString()}</p>
                                <p className="text-[10px] text-gray-400">{new Date(n.createdAt).toLocaleTimeString()}</p>
                              </div>
                              {!n.read && <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 flex-shrink-0" />}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={fetchData}
                disabled={loading}
                className="text-xs sm:text-sm flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Link to="/rider/dashboard">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">Rider Portal</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Floating Toast Notification */}
      {toastNotif && (
        <div className="fixed top-20 right-4 z-50">
          <div className={`flex items-start gap-3 p-4 rounded-2xl shadow-2xl border max-w-xs ${
            toastNotif.type === "new_order"
              ? "bg-orange-500 border-orange-400 text-white"
              : "bg-green-500 border-green-400 text-white"
          }`}>
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              {toastNotif.type === "new_order" ? <Package className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-sm">{toastNotif.type === "new_order" ? "🔔 New Order!" : "💳 Payment Uploaded!"}</p>
              <p className="text-xs opacity-90 mt-0.5">{toastNotif.message}</p>
              <p className="text-xs font-bold opacity-80 mt-0.5">₦{toastNotif.total?.toLocaleString()}</p>
            </div>
            <button onClick={() => setToastNotif(null)} className="text-white/70 hover:text-white mt-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {loading && !analytics ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
          <p className="text-gray-500 font-semibold">Loading dashboard metrics...</p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          {dashboardError && (
            <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              {dashboardError}
            </div>
          )}
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-xs sm:text-base text-gray-600 mt-1">Welcome back! Here's an overview of your bakery.</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-xs sm:text-base text-gray-600 font-semibold">Today's Orders</h3>
                <ShoppingBag className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">{analytics?.todayOrders ?? 0}</p>
              <p className="text-xs text-gray-500 mt-1">Orders placed today</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-xs sm:text-base text-gray-600 font-semibold">Today's Recorded Sales</h3>
                <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">₦{(analytics?.todayRevenue ?? 0).toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">Only orders marked as payment-confirmed</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-xs sm:text-base text-gray-600 font-semibold">Active Orders</h3>
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">
                {orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length}
              </p>
              <p className="text-xs text-gray-500 mt-1">Orders currently processing</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-xs sm:text-base text-gray-600 font-semibold">Recorded Sales</h3>
                <Star className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">₦{(analytics?.totalRevenue ?? 0).toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">Payment-confirmed orders only</p>
            </div>
          </div>

          {/* Admin Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 sm:mb-12">
            {/* Orders Section */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">Recent Order Logs</h3>
                <Link to="/admin/orders" className="text-xs text-orange-500 font-bold hover:underline">
                  View All Orders →
                </Link>
              </div>
              <div className="space-y-3">
                {recentOrders.length === 0 ? (
                  <p className="text-xs text-gray-500 py-4 text-center">No orders placed yet.</p>
                ) : (
                  recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="min-w-0">
                        <p className="font-semibold text-xs sm:text-sm text-gray-900">
                          {order.orderCode || "Order " + order.id.slice(0, 8)}
                        </p>
                        <p className="text-[10px] sm:text-xs text-gray-500">
                          {order.items.length} items • ₦{order.total.toLocaleString()} • {order.customerName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${
                          order.status === "delivered" ? "bg-green-100 text-green-700" :
                          order.status === "cancelled" ? "bg-red-100 text-red-700" :
                          order.status === "pending_confirmation" || order.status === "payment_under_review"
                            ? "bg-yellow-100 text-yellow-700 animate-pulse" :
                          "bg-blue-100 text-blue-700"
                        }`}>
                          {order.status === "pending_confirmation"
                            ? "Needs confirmation"
                            : order.status.replace(/_/g, " ")}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowModal(true);
                          }}
                          className="h-7 text-xs px-2 flex items-center gap-1 text-gray-600"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Quick Navigation</h3>
                <div className="grid grid-cols-1 gap-2.5">
                  <Link to="/admin/orders">
                    <Button variant="outline" className="w-full justify-start gap-2 h-11 text-sm border-gray-200">
                      <ShoppingBag className="w-4 h-4 text-orange-500" />
                      Orders Dashboard
                    </Button>
                  </Link>
                  <Link to="/admin/kitchen">
                    <Button variant="outline" className="w-full justify-start gap-2 h-11 text-sm border-gray-200">
                      <ChefHat className="w-4 h-4 text-orange-500" />
                      Kitchen Queue
                    </Button>
                  </Link>
                  <Link to="/admin/menu">
                    <Button variant="outline" className="w-full justify-start gap-2 h-11 text-sm border-gray-200">
                      <ChefHat className="w-4 h-4 text-purple-500" />
                      Menu Planner
                    </Button>
                  </Link>
                  <Link to="/admin/riders">
                    <Button variant="outline" className="w-full justify-start gap-2 h-11 text-sm border-gray-200">
                      <Users className="w-4 h-4 text-indigo-500" />
                      Manage Riders
                    </Button>
                  </Link>
                  <Link to="/admin/analytics">
                    <Button variant="outline" className="w-full justify-start gap-2 h-11 text-sm border-gray-200">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      Sales Analytics
                    </Button>
                  </Link>
                  <Link to="/admin/settings">
                    <Button variant="outline" className="w-full justify-start gap-2 h-11 text-sm border-gray-200">
                      <RefreshCw className="w-4 h-4 text-gray-500" />
                      Bakery Settings
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900">Riders Fleet</h3>
                  <Link to="/admin/riders" className="text-xs text-orange-500 font-bold hover:underline">
                    Manage Fleet →
                  </Link>
                </div>
                <div className="space-y-3">
                  {riders.length === 0 ? (
                    <p className="text-xs text-gray-500 py-2 text-center">No riders registered yet.</p>
                  ) : (
                    riders.slice(0, 4).map((rider) => (
                      <div key={rider.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg text-xs">
                        <div>
                          <p className="font-bold text-gray-900">{rider.name}</p>
                          <p className="text-[10px] text-gray-500 capitalize">{rider.vehicleType} • Rating: ★{rider.rating?.toFixed(1) || "5.0"}</p>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                          rider.status === "active" ? "bg-green-150 text-green-700" :
                          rider.status === "on_delivery" ? "bg-orange-150 text-orange-700 animate-pulse" :
                          "bg-gray-150 text-gray-700"
                        }`}>
                          {rider.status.replace(/_/g, " ")}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Orders needing staff action */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Orders Needing Confirmation</h3>
              {ordersNeedingAction.length > 0 && (
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">
                  {ordersNeedingAction.length} to review
                </span>
              )}
            </div>
            {ordersNeedingAction.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-6">No orders need confirmation right now.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ordersNeedingAction.map((order) => (
                  <div key={order.id} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50 hover:bg-gray-100/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-xs sm:text-sm text-gray-900">{order.orderCode || `Order #${order.id.slice(0, 8)}`}</p>
                        <p className="text-[10px] text-gray-500">{order.customerName} • {order.customerPhone}</p>
                      </div>
                      <p className="font-bold text-orange-600 text-sm">₦{order.total.toLocaleString()}</p>
                    </div>
                    {order.status === "pending_confirmation" && (
                      <p className="text-xs text-gray-600">
                        New order. Review the details, then accept to begin preparation. Payment is arranged directly with the customer.
                      </p>
                    )}
                    {order.status === "payment_under_review" && order.proofUrl && (
                      <div className="aspect-video w-full rounded border border-gray-300 bg-gray-200 overflow-hidden relative group">
                        <img
                          src={order.proofUrl}
                          alt="Receipt proof"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="sm"
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowModal(true);
                            }}
                            className="bg-white text-gray-900 hover:bg-gray-100 text-xs px-2.5 py-1"
                          >
                            Expand Receipt
                          </Button>
                        </div>
                      </div>
                    )}
                    {order.status === "pending_confirmation" ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleAcceptOrder(order.id)}
                          disabled={verifyingId !== null}
                          className="flex-1 bg-orange-600 hover:bg-orange-700 text-white text-xs"
                        >
                          {verifyingId === order.id ? "Updating..." : "Accept & Start Preparation"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectPayment(order.id)}
                          disabled={verifyingId !== null}
                          className="border-red-200 text-red-600 hover:bg-red-50 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleConfirmPayment(order.id)}
                          disabled={verifyingId !== null}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs"
                        >
                          {verifyingId === order.id ? "Confirming..." : "Confirm Payment"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectPayment(order.id)}
                          disabled={verifyingId !== null}
                          className="border-red-200 text-red-600 hover:bg-red-50 text-xs"
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {actionError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              {actionError}
            </p>
          )}
        </div>
      )}

      {/* Order Detail Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Order Logs Detail</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xl"
              >
                ✕
              </button>
            </div>
            
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {actionError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
                  {actionError}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Tracking Code</p>
                  <p className="text-sm font-bold text-gray-900">
                    {selectedOrder.orderCode || "Payment Pending"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Customer</p>
                  <p className="text-sm font-bold text-gray-900">{selectedOrder.customerName}</p>
                  <p className="text-xs text-gray-600">{selectedOrder.customerPhone}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Address & Landmarking</p>
                  <p className="text-sm text-gray-900">{selectedOrder.deliveryAddress}</p>
                  {selectedOrder.landmark && (
                    <p className="text-xs text-gray-500 mt-0.5"><strong>Landmark:</strong> {selectedOrder.landmark}</p>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Ordered Meal Items</p>
                <div className="space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span>{item.quantity}x {item.mealName} {item.notes && <span className="text-[10px] text-orange-500">({item.notes})</span>}</span>
                      <span className="font-semibold">₦{(item.mealPrice * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-xs sm:text-sm">
                    <span>Total Bill</span>
                    <span className="text-orange-600">₦{selectedOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Payment Proof expanded */}
              {selectedOrder.proofUrl && (
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Receipt Uploaded Proof</p>
                  <div className="bg-gray-100 border border-gray-300 rounded-lg p-2 text-center overflow-hidden">
                    <img
                      src={selectedOrder.proofUrl}
                      alt="Payment proof"
                      className="max-h-80 mx-auto rounded object-contain max-w-full"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons inside Modal */}
              {selectedOrder.status === "pending_confirmation" && (
                <Button
                  onClick={() => handleAcceptOrder(selectedOrder.id)}
                  disabled={verifyingId !== null}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm py-3"
                >
                  {verifyingId === selectedOrder.id ? "Updating..." : "Accept & Start Preparation"}
                </Button>
              )}
              {selectedOrder.status === "payment_under_review" && (
                <div className="flex gap-3 pt-3 border-t border-gray-200 flex-shrink-0">
                  <Button
                    onClick={() => handleConfirmPayment(selectedOrder.id)}
                    disabled={verifyingId !== null}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2"
                  >
                    Confirm Payment
                  </Button>
                  <Button
                    onClick={() => handleRejectPayment(selectedOrder.id)}
                    disabled={verifyingId !== null}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2"
                  >
                    Reject Payment
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
