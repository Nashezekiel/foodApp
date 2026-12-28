import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Bike, Loader2, MapPin, Navigation, Phone, RefreshCw } from "lucide-react";
import { Order, OrderStatus, Rider } from "@shared/api";
import { apiFetch } from "../lib/api";
import { useAuth } from "../hooks/useAuth";

export default function RiderDashboard() {
  const { logout } = useAuth();
  const [rider, setRider] = useState<Rider | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [sharingLocation, setSharingLocation] = useState(false);
  const [error, setError] = useState("");
  const watchId = useRef<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [riderResponse, ordersResponse] = await Promise.all([
        apiFetch("/api/rider/me"),
        apiFetch("/api/rider/orders"),
      ]);
      if (!riderResponse.ok || !ordersResponse.ok) {
        throw new Error("Could not load your rider account or delivery queue.");
      }
      setRider(await riderResponse.json());
      setOrders(await ordersResponse.json());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your delivery queue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = window.setInterval(refresh, 10000);
    return () => {
      window.clearInterval(interval);
      if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
    };
  }, [refresh]);

  const stopLocationSharing = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setSharingLocation(false);
  };

  const startLocationSharing = () => {
    setError("");
    if (!navigator.geolocation) {
      setError("This device does not support live location.");
      return;
    }
    if (watchId.current !== null) return;

    watchId.current = navigator.geolocation.watchPosition(
      async ({ coords }) => {
        try {
          const response = await apiFetch("/api/rider/location", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lat: coords.latitude, lng: coords.longitude }),
          });
          if (!response.ok) {
            const body = await response.json();
            throw new Error(body.error || "Location update was rejected.");
          }
          setError("");
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not update location.");
        }
      },
      (geoError) => {
        setError(geoError.message || "Location permission is required to share your route.");
        stopLocationSharing();
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    setSharingLocation(true);
  };

  const updateStatus = async (order: Order, status: OrderStatus) => {
    setBusyOrder(order.id);
    setError("");
    try {
      const response = await apiFetch(`/api/orders/${order.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Order status could not be updated.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order status could not be updated.");
    } finally {
      setBusyOrder(null);
    }
  };

  const hasDeliveryInProgress = orders.some((order) => order.status === "out_for_delivery");

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-2">
            <Bike className="h-6 w-6 text-orange-500" />
            <h1 className="font-bold">Rider portal</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="outline" size="sm" onClick={() => void logout()}>Sign out</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        {rider && (
          <section className="flex items-center justify-between rounded-2xl border border-gray-800 bg-gray-900 p-4">
            <div>
              <p className="text-xs text-gray-400">Signed in as</p>
              <h2 className="font-bold">{rider.name}</h2>
              <a className="text-xs text-gray-400" href={`tel:${rider.phone}`}>{rider.phone}</a>
            </div>
            <span className="rounded-full bg-green-900/60 px-3 py-1 text-xs font-semibold text-green-300">
              {rider.status === "on_delivery" ? "On delivery" : rider.status}
            </span>
          </section>
        )}

        {error && <div role="alert" className="rounded-xl border border-red-800 bg-red-950/60 p-3 text-sm text-red-200">{error}</div>}

        <section className="rounded-2xl border border-gray-800 bg-gray-900 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold">Live location</h2>
              <p className="mt-1 text-xs text-gray-400">
                Share GPS while delivering. Keep this page open; background location depends on device/browser support.
              </p>
            </div>
            <Navigation className={`h-5 w-5 shrink-0 ${sharingLocation ? "animate-pulse text-orange-400" : "text-gray-500"}`} />
          </div>
          {sharingLocation ? (
            <Button className="mt-4 w-full bg-red-700 hover:bg-red-800" onClick={stopLocationSharing}>
              Stop sharing location
            </Button>
          ) : (
            <Button
              className="mt-4 w-full bg-orange-600 hover:bg-orange-700"
              onClick={startLocationSharing}
              disabled={!hasDeliveryInProgress}
            >
              Share live location
            </Button>
          )}
          {!hasDeliveryInProgress && <p className="mt-2 text-center text-[11px] text-gray-500">Location sharing becomes available when a delivery starts.</p>}
        </section>

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Assigned deliveries</h2>
          <span className="text-xs text-gray-500">Refreshes automatically</span>
        </div>

        {loading && orders.length === 0 ? (
          <div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-orange-500" /></div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-sm text-gray-400">
            No active deliveries are assigned to you.
          </div>
        ) : orders.map((order) => (
          <article key={order.id} className="space-y-4 rounded-2xl border border-gray-800 bg-gray-900 p-4">
            <div className="flex items-start justify-between gap-3 border-b border-gray-800 pb-3">
              <div>
                <p className="text-xs font-bold text-orange-400">{order.orderCode}</p>
                <h3 className="mt-1 font-bold">{order.customerName}</h3>
              </div>
              <span className="rounded-full bg-gray-800 px-2.5 py-1 text-[10px] capitalize text-gray-300">
                {order.status.replace(/_/g, " ")}
              </span>
            </div>
            <div className="space-y-2 text-xs text-gray-300">
              <p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-gray-500" />{order.deliveryAddress}{order.landmark ? ` · ${order.landmark}` : ""}</p>
              <a className="flex gap-2 text-orange-300" href={`tel:${order.customerPhone}`}>
                <Phone className="h-4 w-4 shrink-0" />{order.customerPhone}
              </a>
              <div className="border-t border-gray-800 pt-2">
                {order.items.map((item, index) => (
                  <p key={`${item.mealId}-${index}`}>{item.quantity}× {item.mealName}</p>
                ))}
              </div>
            </div>
            {order.status === "assigned_to_rider" && (
              <Button
                className="w-full bg-orange-600 font-bold hover:bg-orange-700"
                disabled={busyOrder === order.id}
                onClick={() => updateStatus(order, "out_for_delivery")}
              >
                Start delivery
              </Button>
            )}
            {order.status === "out_for_delivery" && (
              <Button
                className="w-full bg-green-700 font-bold hover:bg-green-800"
                disabled={busyOrder === order.id}
                onClick={() => updateStatus(order, "delivered")}
              >
                Mark delivered
              </Button>
            )}
          </article>
        ))}
        <Link to="/track" className="block text-center text-xs text-gray-500 underline">Customer order tracking</Link>
      </main>
    </div>
  );
}
