import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Eye, Check, X, Clock, Truck, RefreshCw, Loader2 } from "lucide-react";
import { Order, OrderStatus, Rider } from "@shared/api";
import { apiFetch } from "../lib/api";

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "all">("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedRiderId, setSelectedRiderId] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const ordersRes = await apiFetch("/api/orders");
      if (!ordersRes.ok) throw new Error("Could not load bakery orders.");
      const ordersData = await ordersRes.json();
      setOrders(ordersData);

      const ridersRes = await apiFetch("/api/riders");
      if (!ridersRes.ok) throw new Error("Could not load the rider list.");
      const ridersData = await ridersRes.json();
      setRiders(ridersData);
      setErrorMessage("");
    } catch (err) {
      console.error("Error fetching orders data:", err);
      setErrorMessage(err instanceof Error ? err.message : "Could not load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = window.setInterval(fetchData, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const handleConfirmPayment = async (orderId: string) => {
    setActionLoading(true);
    try {
      const res = await apiFetch(`/api/orders/${orderId}/confirm-payment`, { method: "POST" });
      if (!res.ok) throw new Error("Could not confirm this payment. Refresh and try again.");
      await fetchData();
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : "Could not confirm this payment.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusTransition = async (orderId: string, nextStatus: OrderStatus) => {
    setActionLoading(true);
    try {
      const res = await apiFetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Could not update this order. Refresh and try again.");
      await fetchData();
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : "Could not update this order.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignRider = async (orderId: string) => {
    if (!selectedRiderId) return;
    setActionLoading(true);
    try {
      const res = await apiFetch(`/api/orders/${orderId}/assign-rider`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riderId: selectedRiderId }),
      });
      if (!res.ok) throw new Error("Could not assign this rider. Refresh and try again.");
      await fetchData();
      setSelectedRiderId("");
      setShowModal(false);
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : "Could not assign this rider.");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredOrders = orders.filter(
    (order) => filterStatus === "all" || order.status === filterStatus
  );

  const statusColors: Record<OrderStatus, { bg: string; text: string; icon: any }> = {
    pending_payment: { bg: "bg-gray-100", text: "text-gray-700", icon: Clock },
    pending_confirmation: { bg: "bg-amber-100", text: "text-amber-700", icon: Clock },
    payment_under_review: { bg: "bg-yellow-100", text: "text-yellow-700", icon: Clock },
    payment_confirmed: { bg: "bg-blue-100", text: "text-blue-700", icon: Check },
    preparing: { bg: "bg-purple-100", text: "text-purple-700", icon: Clock },
    assigned_to_rider: { bg: "bg-indigo-100", text: "text-indigo-700", icon: Truck },
    out_for_delivery: { bg: "bg-orange-100", text: "text-orange-700", icon: Truck },
    delivered: { bg: "bg-green-100", text: "text-green-700", icon: Check },
    cancelled: { bg: "bg-red-100", text: "text-red-700", icon: X },
  };

  const statusLabels: Record<OrderStatus, string> = {
    pending_payment: "Awaiting Payment",
    pending_confirmation: "Needs Confirmation",
    payment_under_review: "Payment Under Review",
    payment_confirmed: "Payment Confirmed",
    preparing: "Preparing",
    assigned_to_rider: "Ready for Rider",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  const pendingCount = orders.filter((o) => o.status === "pending_confirmation").length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to="/admin/dashboard" className="flex items-center gap-1 sm:gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm sm:text-lg">
                J
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Joaquin Bakery Admin</h1>
            </Link>
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 hidden xs:block">
                  <p className="text-xs text-red-700 font-semibold">{pendingCount} orders need confirmation</p>
                </div>
              )}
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
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page Title */}
        <div className="mb-6 sm:mb-8 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Bakery Orders</h2>
            <p className="text-sm text-gray-600 mt-1">Review new orders and keep each delivery moving.</p>
          </div>
        </div>

        {/* Status Filters */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { label: "All Orders", value: "all" as const },
            { label: "Needs Confirmation", value: "pending_confirmation" as const },
            { label: "Payment Review", value: "payment_under_review" as const },
            { label: "Payment Confirmed", value: "payment_confirmed" as const },
            { label: "Preparing", value: "preparing" as const },
            { label: "Out for Delivery", value: "out_for_delivery" as const },
            { label: "Delivered", value: "delivered" as const },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setFilterStatus(filter.value)}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap text-xs sm:text-sm flex-shrink-0 transition-all ${
                filterStatus === filter.value
                  ? "bg-orange-500 text-white shadow-sm"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {errorMessage && (
          <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
            {errorMessage}
          </div>
        )}

        {/* Orders Table */}
        {loading && orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-500 text-sm font-semibold">Syncing order status...</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-semibold text-gray-750 uppercase tracking-wider">
                      Order / Code
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-750 uppercase tracking-wider hidden sm:table-cell">
                      Customer Details
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-750 uppercase tracking-wider hidden md:table-cell">
                      Items
                    </th>
                    <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-semibold text-gray-750 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-4 sm:px-6 py-3.5 text-left text-xs font-semibold text-gray-750 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 sm:px-6 py-3.5 text-right text-xs font-semibold text-gray-750 uppercase tracking-wider">
                      Manage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-xs text-gray-500">
                        No orders matched this status filter.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const statusColor = statusColors[order.status] || { bg: "bg-gray-100", text: "text-gray-700", icon: Clock };
                      const StatusIcon = statusColor.icon;
                      return (
                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 sm:px-6 py-4">
                            <div>
                              <p className="text-xs sm:text-sm font-bold text-gray-950">
                                {order.orderCode || "Pending"}
                              </p>
                              <p className="text-[10px] text-gray-400 mt-1">
                                {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 hidden sm:table-cell">
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{order.customerName}</p>
                              <p className="text-xs text-gray-500">{order.customerPhone}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            <div className="text-xs text-gray-600 max-w-xs truncate">
                              {order.items.map((item, idx) => (
                                <span key={idx}>
                                  {idx > 0 && ", "}
                                  {item.quantity}x {item.mealName}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 sm:px-6 py-4">
                            <p className="text-sm font-bold text-orange-600">₦{order.total.toLocaleString()}</p>
                          </td>
                          <td className="px-4 sm:px-6 py-4">
                            <div className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusColor.bg} ${statusColor.text}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              <span>{statusLabels[order.status]}</span>
                            </div>
                          </td>
                          <td className="px-4 sm:px-6 py-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setShowModal(true);
                              }}
                              className="text-orange-500 hover:text-orange-600 font-bold text-xs sm:text-sm"
                            >
                              <Eye className="w-4 h-4 inline mr-1" />
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Order Details</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            
            <div className="p-5 space-y-5 overflow-y-auto flex-1 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Order Code</p>
                  <p className="text-sm font-bold text-gray-900">{selectedOrder.orderCode || "Not available"}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Customer info</p>
                  <p className="font-bold text-gray-950">{selectedOrder.customerName}</p>
                  <p className="text-xs text-gray-600">{selectedOrder.customerPhone}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Delivery Address</p>
                  <p className="text-gray-950 font-medium">{selectedOrder.deliveryAddress}</p>
                  {selectedOrder.landmark && (
                    <p className="text-xs text-gray-500 mt-0.5"><strong>Landmark:</strong> {selectedOrder.landmark}</p>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Ordered items</p>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-2">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span>{item.quantity}x {item.mealName} {item.notes && <span className="text-[10px] text-orange-500">({item.notes})</span>}</span>
                      <span className="font-semibold">₦{(item.mealPrice * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-xs sm:text-sm text-orange-600">
                    <span>Order Total</span>
                    <span>₦{selectedOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Bank Transfer Receipt */}
              {selectedOrder.proofUrl && (
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Bank Receipt</p>
                  <div className="bg-gray-100 border border-gray-300 rounded p-2 text-center max-h-52 overflow-hidden">
                    <img src={selectedOrder.proofUrl} alt="Receipt Screenshot" className="max-h-48 mx-auto rounded object-contain max-w-full" />
                  </div>
                </div>
              )}

              {selectedOrder.status === "pending_confirmation" && (
                <div className="space-y-2 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm font-bold text-amber-950">New order — ready for your review</p>
                  <p className="text-xs text-amber-800">
                    Confirm the items and delivery details, then accept to start preparation. Payment is arranged directly with the customer.
                  </p>
                  <Button
                    onClick={() => handleStatusTransition(selectedOrder.id, "preparing")}
                    disabled={actionLoading}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold"
                  >
                    {actionLoading ? "Updating order..." : "Accept & Start Preparation"}
                  </Button>
                </div>
              )}

              {/* Action: Verify Manual Payment */}
              {selectedOrder.status === "payment_under_review" && (
                <div className="flex gap-2 p-3 bg-yellow-50 border border-yellow-150 rounded-lg">
                  <Button
                    onClick={() => handleConfirmPayment(selectedOrder.id)}
                    disabled={actionLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-xs"
                  >
                    Confirm Payment & Auto-Gen Code
                  </Button>
                  <Button
                    onClick={() => handleStatusTransition(selectedOrder.id, "cancelled")}
                    disabled={actionLoading}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
                  >
                    Reject & Cancel
                  </Button>
                </div>
              )}

              {/* Action: Approve for preparation */}
              {selectedOrder.status === "payment_confirmed" && (
                <div className="space-y-2.5 p-4 bg-blue-50 border border-blue-150 rounded-lg">
                  <p className="text-xs font-bold text-blue-900 uppercase">Payment confirmed</p>
                  <Button
                    onClick={() => handleStatusTransition(selectedOrder.id, "preparing")}
                    disabled={actionLoading}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold"
                  >
                    Start Bakery Preparation
                  </Button>

                  <label className="block text-xs font-bold text-blue-900 uppercase pt-2">
                    Assign Order to Dispatch Rider
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    <select
                      value={selectedRiderId}
                      onChange={(e) => setSelectedRiderId(e.target.value)}
                      className="flex-1 bg-white border border-gray-300 text-xs rounded-lg px-2.5 py-1.5 focus:ring-orange-500 focus:border-orange-500"
                    >
                      <option value="">Select available rider...</option>
                      {riders
                        .filter((r) => r.status === "active")
                        .map((r) => (
                          <option key={r.id} value={r.id}>
                            🚴 {r.name} ({r.vehicleType})
                          </option>
                        ))}
                    </select>
                    <Button
                      onClick={() => handleAssignRider(selectedOrder.id)}
                      disabled={!selectedRiderId || actionLoading}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs py-1.5 font-semibold"
                    >
                      Assign Rider
                    </Button>
                  </div>
                </div>
              )}

              {/* Admin Cancel option for active orders */}
              {selectedOrder.status !== "delivered" && selectedOrder.status !== "cancelled" && (
                <div className="pt-2 border-t border-gray-100 flex justify-end">
                  <Button
                    onClick={() => handleStatusTransition(selectedOrder.id, "cancelled")}
                    disabled={actionLoading}
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 text-xs font-semibold"
                  >
                    Cancel Order
                  </Button>
                </div>
              )}

              {/* Action: Manual Transition for preparing orders */}
              {selectedOrder.status === "preparing" && (
                <div className="p-3.5 bg-purple-50 border border-purple-150 rounded-lg space-y-2">
                  <p className="text-xs font-bold text-purple-900 uppercase">Meal Preparation Status</p>
                  <Button
                    onClick={() => handleStatusTransition(selectedOrder.id, "assigned_to_rider")}
                    disabled={actionLoading}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
                  >
                    Mark Ready for Rider Pickup
                  </Button>
                </div>
              )}

              {/* Rider Assigned Details */}
              {selectedOrder.riderId && (
                <div className="bg-gray-100 rounded-lg p-3 text-xs border border-gray-200">
                  <p className="text-gray-500 font-semibold">Rider Assigned Details</p>
                  <p className="text-gray-900 font-bold mt-1">🚴 {selectedOrder.riderName}</p>
                  <p className="text-gray-500 mt-0.5">ID Reference: {selectedOrder.riderId}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
