import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat, Clock, Loader2, RefreshCw, Truck } from "lucide-react";
import { Order, OrderStatus } from "@shared/api";
import { apiFetch } from "../lib/api";

export default function AdminKitchen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await apiFetch("/api/orders");
      if (!response.ok) throw new Error("Unable to load kitchen orders.");
      const data: Order[] = await response.json();
      setOrders(data.filter((order) => order.status === "payment_confirmed" || order.status === "preparing"));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load kitchen orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = window.setInterval(refresh, 10000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  const updateStatus = async (order: Order, status: OrderStatus) => {
    setUpdatingId(order.id);
    setError("");
    try {
      const response = await apiFetch(`/api/orders/${order.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Order could not be updated.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order could not be updated.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/admin/dashboard" className="text-sm font-semibold text-gray-600">← Admin dashboard</Link>
          <h1 className="flex items-center gap-2 font-bold text-gray-900"><ChefHat className="h-5 w-5 text-orange-500" /> Kitchen queue</h1>
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-black text-gray-900">Preparation queue</h2>
          <p className="mt-1 text-sm text-gray-500">Confirmed orders appear here. Mark each order ready when the full ticket is packed.</p>
        </div>
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        {loading && orders.length === 0 ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-orange-500" /></div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-500">
            No orders are waiting for kitchen preparation.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <p className="font-black text-gray-900">{order.orderCode}</p>
                    <p className="mt-1 text-xs text-gray-500">{order.customerName} · {order.customerPhone}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${order.status === "preparing" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                    {order.status === "preparing" ? "Preparing" : "Needs preparation"}
                  </span>
                </div>
                <ul className="space-y-2">
                  {order.items.map((item, index) => (
                    <li key={`${item.mealId}-${index}`} className="text-sm">
                      <div className="flex justify-between gap-3">
                        <span className="font-semibold text-gray-800">{item.quantity}× {item.mealName}</span>
                        <span className="shrink-0 text-gray-600">₦{(item.mealPrice * item.quantity).toLocaleString()}</span>
                      </div>
                      {item.notes && (
                        <p className="mt-1 break-words text-xs text-gray-500">
                          {item.notes.startsWith("{") ? "Custom combo selection" : item.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(order.createdAt).toLocaleTimeString()}</span>
                  <span>{order.riderName ? `Rider: ${order.riderName}` : "No rider assigned"}</span>
                </div>
                <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
                  <strong>Delivery:</strong> {order.deliveryAddress}{order.landmark ? ` · ${order.landmark}` : ""}
                </p>
                {order.status === "payment_confirmed" ? (
                  <Button
                    className="mt-4 w-full bg-orange-500 font-bold hover:bg-orange-600"
                    disabled={updatingId === order.id}
                    onClick={() => updateStatus(order, "preparing")}
                  >
                    {updatingId === order.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ChefHat className="mr-2 h-4 w-4" />}
                    Start preparation
                  </Button>
                ) : (
                  <Button
                    className="mt-4 w-full bg-green-600 font-bold hover:bg-green-700"
                    disabled={updatingId === order.id}
                    onClick={() => updateStatus(order, "assigned_to_rider")}
                  >
                    {updatingId === order.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Truck className="mr-2 h-4 w-4" />}
                    Mark ready for rider
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
