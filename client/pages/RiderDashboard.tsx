import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { QrCode, MapPin, Navigation, CheckCircle2, Phone, Bike, RefreshCw, AlertCircle } from "lucide-react";
import { Order, Rider } from "@shared/api";

// Restaurant location Kaduna
const RESTAURANT_LAT = 10.5105;
const RESTAURANT_LNG = 7.4165;

export default function RiderDashboard() {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [selectedRiderId, setSelectedRiderId] = useState<string>("");
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [scanCode, setScanCode] = useState("");
  const [scanError, setScanError] = useState("");
  const [scanSuccess, setScanSuccess] = useState("");
  const [simulatingOrderId, setSimulatingOrderId] = useState<string | null>(null);
  const [simIntervalId, setSimIntervalId] = useState<number | null>(null);
  const [simLat, setSimLat] = useState<number>(RESTAURANT_LAT);
  const [simLng, setSimLng] = useState<number>(RESTAURANT_LNG);
  const [simProgress, setSimProgress] = useState(0); // 0 to 100%

  // 1. Fetch available riders and select first by default
  useEffect(() => {
    fetch("/api/riders")
      .then((res) => res.json())
      .then((data) => {
        setRiders(data);
        if (data.length > 0) {
          setSelectedRiderId(data[0].id);
        }
      })
      .catch((err) => console.error("Error fetching riders:", err));
  }, []);

  // 2. Fetch assigned orders when selected rider changes
  const fetchRiderOrders = () => {
    if (!selectedRiderId) return;
    setLoadingOrders(true);
    fetch("/api/orders")
      .then((res) => res.json())
      .then((orders: Order[]) => {
        // Filter orders assigned to this rider that are not yet delivered/cancelled
        const filtered = orders.filter(
          (o) =>
            o.riderId === selectedRiderId &&
            o.status !== "delivered" &&
            o.status !== "cancelled"
        );
        setActiveOrders(filtered);
        setLoadingOrders(false);
      })
      .catch((err) => {
        console.error("Error fetching rider orders:", err);
        setLoadingOrders(false);
      });
  };

  useEffect(() => {
    fetchRiderOrders();
    // Clean up simulation if rider changes
    stopSimulation();
  }, [selectedRiderId]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (simIntervalId) clearInterval(simIntervalId);
    };
  }, [simIntervalId]);

  // Simulate scanning the order QR code
  const handleQrScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanError("");
    setScanSuccess("");
    if (!scanCode.trim()) return;

    try {
      const res = await fetch(`/api/orders/code/${scanCode.trim().toUpperCase()}`);
      if (!res.ok) {
        throw new Error("Invalid order QR code. Order not found.");
      }

      const order: Order = await res.json();
      if (order.riderId !== selectedRiderId) {
        throw new Error(`This order is assigned to another rider: ${order.riderName || "Unknown"}`);
      }

      if (order.status !== "assigned_to_rider") {
        throw new Error(`Order is currently in status: ${order.status.replace(/_/g, " ")}. Cannot scan.`);
      }

      // Flip status to out_for_delivery
      const statusRes = await fetch(`/api/orders/${order.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "out_for_delivery" }),
      });

      if (!statusRes.ok) {
        throw new Error("Failed to update status to out for delivery.");
      }

      setScanSuccess(`✓ Order #${scanCode.toUpperCase()} successfully scanned! You are now out for delivery.`);
      setScanCode("");
      fetchRiderOrders();
    } catch (err: any) {
      setScanError(err.message || "Scanning failed.");
    }
  };

  // Start route coordinates simulation
  const startSimulation = (order: Order) => {
    if (simIntervalId) {
      clearInterval(simIntervalId);
    }

    setSimulatingOrderId(order.id);
    setSimProgress(0);
    setSimLat(RESTAURANT_LAT);
    setSimLng(RESTAURANT_LNG);

    const targetLat = order.deliveryLat || RESTAURANT_LAT;
    const targetLng = order.deliveryLng || RESTAURANT_LNG;

    // Send initial location
    sendLocationUpdate(selectedRiderId, RESTAURANT_LAT, RESTAURANT_LNG);

    const steps = 15;
    let currentStep = 0;

    const interval = window.setInterval(() => {
      currentStep++;
      const progressPercent = Math.round((currentStep / steps) * 100);
      setSimProgress(progressPercent);

      // Linear interpolation between restaurant and customer
      const lat = RESTAURANT_LAT + (targetLat - RESTAURANT_LAT) * (currentStep / steps);
      const lng = RESTAURANT_LNG + (targetLng - RESTAURANT_LNG) * (currentStep / steps);
      setSimLat(lat);
      setSimLng(lng);

      sendLocationUpdate(selectedRiderId, lat, lng);

      if (currentStep >= steps) {
        clearInterval(interval);
        setSimIntervalId(null);
      }
    }, 3000); // Send coordinates update every 3 seconds

    setSimIntervalId(interval);
  };

  const stopSimulation = () => {
    if (simIntervalId) {
      clearInterval(simIntervalId);
      setSimIntervalId(null);
    }
    setSimulatingOrderId(null);
    setSimProgress(0);
  };

  const sendLocationUpdate = (riderId: string, lat: number, lng: number) => {
    fetch(`/api/riders/${riderId}/location`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lng }),
    }).catch((err) => console.error("Error updating location:", err));
  };

  // Mark delivery complete
  const handleDeliverComplete = async (orderId: string) => {
    stopSimulation();
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "delivered" }),
      });

      if (res.ok) {
        fetchRiderOrders();
      }
    } catch (err) {
      console.error("Error marking delivered:", err);
    }
  };

  const activeRider = riders.find((r) => r.id === selectedRiderId);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950 p-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bike className="w-6 h-6 text-orange-500" />
            <h1 className="text-lg font-bold">Rider Portal</h1>
          </div>
          
          {/* Select Persona Switcher */}
          <select
            value={selectedRiderId}
            onChange={(e) => setSelectedRiderId(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-xs rounded-lg px-2.5 py-1.5 focus:ring-orange-500 focus:border-orange-500"
          >
            {riders.map((r) => (
              <option key={r.id} value={r.id}>
                👤 {r.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Main Panel */}
      <main className="max-w-md w-full mx-auto px-4 py-6 flex-1 space-y-6">
        
        {/* Rider Status Summary */}
        {activeRider && (
          <div className="bg-gray-950 rounded-xl border border-gray-800 p-4 flex justify-between items-center shadow-md">
            <div>
              <p className="text-gray-400 text-xs">Rider Name</p>
              <h2 className="text-base font-bold text-gray-100">{activeRider.name}</h2>
              <p className="text-[10px] text-gray-500 font-mono mt-0.5">{activeRider.phone}</p>
            </div>
            <div className="text-right">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                activeRider.status === "on_delivery" ? "bg-orange-900/50 text-orange-400" : "bg-green-900/50 text-green-400"
              }`}>
                {activeRider.status === "on_delivery" ? "On Duty" : "Available"}
              </span>
            </div>
          </div>
        )}

        {/* QR Code Scanner Emulator */}
        <div className="bg-gray-950 rounded-xl border border-gray-800 p-4 sm:p-5 space-y-4 shadow-md">
          <div className="flex items-center gap-2 border-b border-gray-800 pb-2">
            <QrCode className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold text-sm">Simulate QR Pickup Scan</h3>
          </div>

          {scanError && (
            <div className="bg-red-950/40 border border-red-800 rounded-lg p-2.5 flex gap-2 items-start text-xs text-red-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}

          {scanSuccess && (
            <div className="bg-green-950/40 border border-green-800 rounded-lg p-2.5 text-xs text-green-300">
              {scanSuccess}
            </div>
          )}

          <form onSubmit={handleQrScan} className="flex gap-2">
            <input
              type="text"
              value={scanCode}
              onChange={(e) => setScanCode(e.target.value)}
              placeholder="Enter Order Code (e.g. ZLK-1234)"
              className="flex-1 bg-gray-900 border border-gray-700 text-xs rounded-lg px-3 py-2 focus:ring-orange-500 focus:border-orange-500 placeholder-gray-500 uppercase"
            />
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-3">
              Scan
            </Button>
          </form>

          {/* Quick-fill helper */}
          {activeOrders.some((o) => o.status === "assigned_to_rider") && (
            <div className="pt-2">
              <p className="text-[10px] text-gray-400 mb-1.5 font-medium">Quick Scan Shortcut:</p>
              {activeOrders
                .filter((o) => o.status === "assigned_to_rider")
                .map((o) => (
                  <button
                    key={o.id}
                    onClick={() => setScanCode(o.orderCode || "")}
                    className="text-[10px] bg-gray-900 border border-gray-700 text-orange-400 font-semibold px-2 py-1 rounded hover:bg-gray-800 mr-2 mb-2"
                  >
                    ⚡ Auto-Fill {o.orderCode}
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Assigned Orders Queue */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400">My Deliveries</h3>
            <button
              onClick={fetchRiderOrders}
              className="p-1 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {loadingOrders ? (
            <p className="text-xs text-gray-500 text-center py-6">Checking queue...</p>
          ) : activeOrders.length === 0 ? (
            <div className="bg-gray-950 rounded-xl border border-gray-800 p-6 text-center shadow-md">
              <p className="text-xs text-gray-500 font-medium">No orders currently assigned to you.</p>
              <p className="text-[10px] text-gray-600 mt-1">Admin will assign orders from the dashboard.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => {
                const isPreparing = order.status === "preparing" || order.status === "payment_confirmed";
                const isAssigned = order.status === "assigned_to_rider";
                const isOut = order.status === "out_for_delivery";

                return (
                  <div key={order.id} className="bg-gray-950 rounded-xl border border-gray-800 p-4 space-y-4 shadow-md">
                    <div className="flex justify-between items-start border-b border-gray-800 pb-2">
                      <div>
                        <span className="text-[10px] bg-orange-950 text-orange-400 font-bold px-2 py-0.5 rounded">
                          {order.orderCode || "PENDING PAYMENT"}
                        </span>
                        <h4 className="font-bold text-sm mt-1.5">{order.customerName}</h4>
                      </div>
                      <span className="text-[10px] font-semibold bg-gray-800 text-gray-300 px-2 py-0.5 rounded capitalize">
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-gray-300">
                      <div className="flex gap-2">
                        <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        <div>
                          <p className="text-gray-400 text-[10px]">Delivery Address</p>
                          <p className="font-medium">{order.deliveryAddress}</p>
                          {order.landmark && (
                            <p className="text-[10px] text-gray-500">Landmark: {order.landmark}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        <div>
                          <p className="text-gray-400 text-[10px]">Customer Phone</p>
                          <p className="font-medium">{order.customerPhone}</p>
                        </div>
                      </div>
                    </div>

                    {/* Simulation Console */}
                    {isOut && (
                      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 space-y-3 shadow-inner">
                        <div className="flex justify-between items-center flex-wrap gap-1">
                          <span className="text-[10px] font-bold text-orange-400 uppercase flex items-center gap-1">
                            <Navigation className="w-3 h-3 animate-pulse" />
                            Live GPS Broadcaster
                          </span>
                          <span className="text-[10px] font-semibold text-gray-400">
                            {simulatingOrderId === order.id ? `Broadcasting: ${simProgress}%` : "Idle"}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        {simulatingOrderId === order.id && (
                          <div className="w-full bg-gray-800 rounded-full h-1.5">
                            <div
                              className="bg-orange-500 h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${simProgress}%` }}
                            />
                          </div>
                        )}

                        <div className="flex gap-2">
                          {simulatingOrderId !== order.id ? (
                            <Button
                              onClick={() => startSimulation(order)}
                              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white text-xs h-8 font-semibold"
                            >
                              Simulate Route Broadcast
                            </Button>
                          ) : (
                            <Button
                              onClick={stopSimulation}
                              variant="outline"
                              className="flex-1 bg-red-950 border-red-800 text-red-200 text-xs h-8 font-semibold"
                            >
                              Stop Broadcast
                            </Button>
                          )}
                          <Button
                            onClick={() => handleDeliverComplete(order.id)}
                            className="bg-green-600 hover:bg-green-700 text-white text-xs h-8 font-semibold"
                          >
                            Force Deliver
                          </Button>
                        </div>

                        {simulatingOrderId === order.id && (
                          <div className="text-[10px] text-gray-500 flex justify-between">
                            <span>Lat: {simLat.toFixed(5)}</span>
                            <span>Lng: {simLng.toFixed(5)}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step guidance */}
                    {isAssigned && (
                      <div className="bg-orange-950/20 border border-orange-900/50 rounded-lg p-2.5 text-[10px] text-orange-400 flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Please enter the order code <b>{order.orderCode}</b> in the scanner above to initiate pick-up.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
