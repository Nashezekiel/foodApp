import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, MapPin, Phone, Clock, ArrowLeft, Loader2, Compass, Bell, XCircle } from "lucide-react";
import { Order, OrderStatus, RiderLocation, RestaurantSettings } from "@shared/api";
import { useOrderNotifications } from "../hooks/useOrderNotifications";
import { apiFetch } from "../lib/api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Restaurant location Kaduna
const RESTAURANT_LAT = 10.5105;
const RESTAURANT_LNG = 7.4165;

const restaurantIcon = L.divIcon({
  html: '<div class="w-8 h-8 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-white font-bold text-xs shadow-lg">🏪</div>',
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const customerIcon = L.divIcon({
  html: '<div class="w-8 h-8 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-white font-bold text-xs shadow-lg">🏠</div>',
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const riderIcon = L.divIcon({
  html: '<div class="w-10 h-10 rounded-full bg-orange-500 border-2 border-white flex items-center justify-center text-white font-bold text-base shadow-lg animate-pulse">🏍️</div>',
  className: "",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

function createPopupContent(title: string, detail: string) {
  const content = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = title;
  content.append(heading, document.createElement("br"), document.createTextNode(detail));
  return content;
}

const statusSteps: { status: OrderStatus; label: string; desc: string }[] = [
  { status: "pending_payment", label: "Awaiting Payment", desc: "Please complete transfer/checkout" },
  { status: "payment_under_review", label: "Payment Under Review", desc: "Admin verifying payment proof" },
  { status: "payment_confirmed", label: "Payment Confirmed", desc: "Payment received successfully" },
  { status: "preparing", label: "Preparing", desc: "The bakery is preparing your order" },
  { status: "assigned_to_rider", label: "Assigned Rider", desc: "Rider assigned and collecting package" },
  { status: "out_for_delivery", label: "Out for Delivery", desc: "Rider is heading to your location!" },
  { status: "delivered", label: "Delivered", desc: "Your order has arrived. Enjoy!" },
];

const unpaidStatusSteps: { status: OrderStatus; label: string; desc: string }[] = [
  { status: "pending_confirmation", label: "Order Received", desc: "The bakery is reviewing your order" },
  { status: "preparing", label: "Preparing", desc: "The bakery is preparing your order" },
  { status: "assigned_to_rider", label: "Assigned Rider", desc: "Rider assigned and collecting package" },
  { status: "out_for_delivery", label: "Out for Delivery", desc: "Rider is heading to your location!" },
  { status: "delivered", label: "Delivered", desc: "Your order has arrived. Enjoy!" },
];

export default function OrderTracking() {
  const { orderIdOrCode } = useParams<{ orderIdOrCode: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [riderLoc, setRiderLoc] = useState<RiderLocation | null>(null);
  const [restaurantLocation, setRestaurantLocation] = useState({
    lat: RESTAURANT_LAT,
    lng: RESTAURANT_LNG,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const { requestPermission, notificationPermission, notificationSupported } = useOrderNotifications(order);

  const mapRef = useRef<L.Map | null>(null);
  const restaurantMarkerRef = useRef<L.Marker | null>(null);
  const customerMarkerRef = useRef<L.Marker | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    apiFetch("/api/restaurant-settings")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load bakery map location.");
        const settings: RestaurantSettings = await response.json();
        setRestaurantLocation({ lat: settings.restaurantLat, lng: settings.restaurantLng });
      })
      .catch((settingsError) => console.error("Could not load bakery map location:", settingsError));
  }, []);

  // Refresh tracking while this page is open; public tracking uses the secret order code.
  useEffect(() => {
    let isMounted = true;

    const refreshTracking = async () => {
      try {
        const response = await apiFetch(
          `/api/orders/track/${encodeURIComponent(orderIdOrCode || "")}`
        );
        if (!response.ok) {
          if (response.status === 404) throw new Error("Order not found. Please verify your order code.");
          throw new Error("Unable to refresh order tracking.");
        }
        const payload: { order: Order; location: RiderLocation | null } = await response.json();
        if (isMounted) {
          setOrder(payload.order);
          setRiderLoc(payload.location);
          setError("");
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to refresh tracking data:", err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load order tracking.");
          setLoading(false);
        }
      }
    };

    refreshTracking();
    const interval = window.setInterval(refreshTracking, 8000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, [orderIdOrCode]);

  // 2. Initialize and Update Leaflet Map
  useEffect(() => {
    if (!order) return;

    const custLat = order.deliveryLat ?? restaurantLocation.lat;
    const custLng = order.deliveryLng ?? restaurantLocation.lng;

    // Create Map if it doesn't exist
    if (!mapRef.current) {
      const map = L.map("tracking-map").setView([restaurantLocation.lat, restaurantLocation.lng], 13);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      restaurantMarkerRef.current = L.marker([restaurantLocation.lat, restaurantLocation.lng], { icon: restaurantIcon })
        .addTo(map)
        .bindPopup("<b>Joaquin Bakery</b><br/>Preparing and packaging");
    } else if (restaurantMarkerRef.current) {
      restaurantMarkerRef.current.setLatLng([restaurantLocation.lat, restaurantLocation.lng]);
    }

    const map = mapRef.current;
    if (!map) return;

    if (order.deliveryLat !== undefined && order.deliveryLng !== undefined) {
      if (!customerMarkerRef.current) {
        customerMarkerRef.current = L.marker([custLat, custLng], { icon: customerIcon })
          .addTo(map)
          .bindPopup(createPopupContent("Your Address", order.deliveryAddress));
      } else {
        customerMarkerRef.current.setLatLng([custLat, custLng]);
      }
    } else if (customerMarkerRef.current) {
      map.removeLayer(customerMarkerRef.current);
      customerMarkerRef.current = null;
    }

    const bounds = L.latLngBounds([
      [restaurantLocation.lat, restaurantLocation.lng],
      [custLat, custLng],
    ]);
    map.fitBounds(bounds, { padding: [40, 40] });

    // Update or Create Rider Marker
    if (order.status === "out_for_delivery" && riderLoc) {
      if (!riderMarkerRef.current) {
        riderMarkerRef.current = L.marker([riderLoc.lat, riderLoc.lng], { icon: riderIcon })
          .addTo(map)
          .bindPopup(createPopupContent(`Dispatch: ${order.riderName || "Rider"}`, "En route!"));
      } else {
        riderMarkerRef.current.setLatLng([riderLoc.lat, riderLoc.lng]);
      }

      // Dynamically fit map bounds to show rider and customer together
      const riderBounds = L.latLngBounds([
        [riderLoc.lat, riderLoc.lng],
        [custLat, custLng],
      ]);
      map.fitBounds(riderBounds, { padding: [50, 50] });
    } else {
      // Remove rider marker if not out for delivery
      if (riderMarkerRef.current) {
        map.removeLayer(riderMarkerRef.current);
        riderMarkerRef.current = null;
      }
    }
  }, [order, riderLoc, restaurantLocation]);

  // Calculate live remaining distance and ETA
  const getEtaInfo = () => {
    if (!order) return null;
    if (order.status === "delivered") return "Delivered";
    if (order.status === "cancelled") return "Order Cancelled";

    if (order.status === "out_for_delivery" && riderLoc && order.deliveryLat && order.deliveryLng) {
      // Straight-line distance
      const dLat = order.deliveryLat - riderLoc.lat;
      const dLng = order.deliveryLng - riderLoc.lng;
      const distKm = Math.sqrt(dLat * dLat + dLng * dLng) * 111.32;
      // Assume average speed 30km/h (0.5km/min)
      const minutesRemaining = Math.max(1, Math.round(distKm / 0.5));
      return `${distKm.toFixed(1)} km away • ~${minutesRemaining} mins left`;
    }

    if (order.status === "preparing") return "Preparing your order • ~15 mins";
    if (order.status === "payment_under_review") return "Awaiting admin approval";
    if (order.status === "pending_payment") return "Awaiting payment confirmation";
    if (order.status === "pending_confirmation") return "Waiting for the bakery to confirm your order";
    if (order.status === "assigned_to_rider") return "Rider packaging order • ~5 mins";

    return "Awaiting progress updates";
  };

  const getActiveStepIndex = () => {
    if (!order) return -1;
    const steps = order.paymentMethod === "unpaid" ? unpaidStatusSteps : statusSteps;
    return steps.findIndex((step) => step.status === order.status);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
        <p className="text-gray-600 font-semibold">Connecting to live tracking stream...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <div className="max-w-md bg-white border border-gray-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <p className="text-red-600 font-bold text-lg mb-2">Error Tracking Order</p>
          <p className="text-gray-600 text-sm mb-6">{error || "Could not retrieve order details."}</p>
          <Link to="/menu">
            <Button className="bg-orange-500 hover:bg-orange-600">Back to Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  const activeStepIdx = getActiveStepIndex();
  const etaInfo = getEtaInfo();
  const isAwaitingBakeryConfirmation = order.status === "pending_confirmation";
  const isPendingApproval = isAwaitingBakeryConfirmation || order.status === "pending_payment" || order.status === "payment_under_review";
  const statusMeta: Record<OrderStatus, { label: string; description: string; badgeClass: string }> = {
    pending_payment: {
      label: "Awaiting Payment",
      description: "Your order is waiting for payment completion.",
      badgeClass: "bg-gray-100 text-gray-700",
    },
    pending_confirmation: {
      label: "Awaiting Bakery Confirmation",
      description: "A bakery team member will review and confirm your order.",
      badgeClass: "bg-amber-100 text-amber-700",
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
      description: "The bakery has started preparing your order.",
      badgeClass: "bg-purple-100 text-purple-700",
    },
    assigned_to_rider: {
      label: "Rider Assigned",
      description: "A rider has been assigned and is getting ready for pickup.",
      badgeClass: "bg-indigo-100 text-indigo-700",
    },
    out_for_delivery: {
      label: "Out for Delivery",
      description: "Your order is on the way to your address.",
      badgeClass: "bg-orange-100 text-orange-700",
    },
    delivered: {
      label: "Delivered",
      description: "Your order has been delivered successfully.",
      badgeClass: "bg-green-100 text-green-700",
    },
    cancelled: {
      label: "Cancelled",
      description: "This order has been cancelled.",
      badgeClass: "bg-red-100 text-red-700",
    },
  };
  const currentStatus = statusMeta[order.status];

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await apiFetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Order-Code": order.orderCode || "",
        },
        body: JSON.stringify({ reason: cancelReason || "Cancelled by customer" }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrder(updated);
        setShowCancelConfirm(false);
      } else {
        alert("Could not cancel order. It may have already been accepted or processed.");
      }
    } catch {
      alert("Failed to cancel order. Please check your connection.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Link to="/menu" className="flex items-center gap-1 sm:gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Browse Menu</span>
            </Link>
            <div className="text-right">
              <p className="text-xs text-gray-500">Order Code</p>
              <p className="text-sm font-bold text-gray-900">{order.orderCode || "Verification Pending"}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* Left Side: Info & Stepper */}
        <div className="flex-1 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Track Order Status</h2>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${currentStatus.badgeClass}`}>
                {currentStatus.label}
              </span>
            </div>

            <div className="mb-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-black text-gray-900">Current order status</p>
              <p className="mt-1 text-sm text-gray-600">{currentStatus.description}</p>
            </div>

            {isPendingApproval && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-black">
                  {isAwaitingBakeryConfirmation
                    ? "Your order is waiting for bakery confirmation."
                    : "Your order is waiting for admin approval."}
                </p>
                <p className="mt-1 text-amber-700">
                  {isAwaitingBakeryConfirmation
                    ? "The bakery will contact you to confirm the order and arrange payment directly."
                    : "We will update this page as soon as your transfer is verified and the bakery begins preparing your order."}
                </p>
                <Button
                  onClick={() => setShowCancelConfirm(true)}
                  variant="outline"
                  size="sm"
                  className="mt-3 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold text-xs flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel Order
                </Button>
              </div>
            )}

            {/* Browser Notifications Enable Prompt */}
            {notificationSupported && notificationPermission === "default" && (
              <div className="mb-4 rounded-xl border border-orange-200 bg-orange-50/60 p-3 flex items-center justify-between text-xs text-orange-950">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <span>Get browser notifications when order status changes</span>
                </div>
                <Button
                  onClick={requestPermission}
                  size="sm"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs h-7 px-3 rounded-lg"
                >
                  Enable
                </Button>
              </div>
            )}

            {/* Stepper */}
            <div className="relative pl-6 sm:pl-8 space-y-6 sm:space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
              {(order.paymentMethod === "unpaid" ? unpaidStatusSteps : statusSteps).map((step, idx) => {
                const isCompleted = idx < activeStepIdx;
                const isActive = idx === activeStepIdx;
                const isCancelled = order.status === "cancelled";

                // Don't show payment under review if order is checked out with Paystack
                if (order.paymentMethod === "paystack" && step.status === "payment_under_review") {
                  return null;
                }

                return (
                  <div key={step.status} className="relative flex gap-3 sm:gap-4 items-start">
                    {/* Step circle indicator */}
                    <div
                      className={`absolute -left-6 sm:-left-8 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all z-10 ${
                        isCompleted
                          ? "bg-green-500 border-green-500 text-white"
                          : isActive
                          ? isCancelled
                            ? "bg-red-500 border-red-500 text-white"
                            : "bg-orange-500 border-orange-500 text-white scale-110 shadow-md"
                          : "bg-white border-gray-300 text-gray-400"
                      }`}
                    >
                      {isCompleted ? "✓" : idx + 1}
                    </div>

                    <div className="min-w-0">
                      <p
                        className={`text-sm sm:text-base font-bold ${
                          isActive
                            ? isCancelled
                              ? "text-red-600"
                              : "text-orange-600"
                            : isCompleted
                            ? "text-gray-900 font-semibold"
                            : "text-gray-400"
                        }`}
                      >
                        {isCancelled && isActive ? "Order Cancelled" : step.label}
                      </p>
                      <p className={`text-xs sm:text-sm ${isActive ? "text-gray-700 font-medium" : "text-gray-500"}`}>
                        {isCancelled && isActive ? "The order has been cancelled." : step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Details */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-950 text-sm sm:text-base border-b border-gray-100 pb-2">
              Delivery Details
            </h3>
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex gap-2">
                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-gray-900">Delivery Address</p>
                  <p className="text-gray-600">{order.deliveryAddress}</p>
                  {order.landmark && (
                    <p className="text-xs text-gray-500 mt-0.5"><strong>Landmark:</strong> {order.landmark}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-gray-900">Contact Phone</p>
                  <p className="text-gray-600">{order.customerPhone}</p>
                </div>
              </div>
              {order.riderName && (
                <div className="flex gap-2 p-3 bg-orange-50 border border-orange-100 rounded-lg">
                  <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-lg shadow-inner">
                    🚴
                  </div>
                  <div>
                    <p className="font-bold text-orange-950 text-xs sm:text-sm">Assigned Dispatch Rider</p>
                    <p className="text-orange-900 text-xs font-semibold">{order.riderName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Map & ETA */}
        <div className="w-full lg:w-96 flex flex-col gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4 flex flex-col h-full">
            <h3 className="font-bold text-gray-950 text-sm sm:text-base flex items-center gap-1.5">
              <Compass className="w-5 h-5 text-orange-500" />
              Live Delivery Route
            </h3>

            {/* ETA Card */}
            {etaInfo && (
              <div className="bg-orange-500 text-white rounded-lg p-3 sm:p-4 text-center shadow-md animate-pulse">
                <p className="text-xs uppercase font-bold tracking-wider opacity-90">Estimated Arrival Status</p>
                <p className="text-base sm:text-lg font-extrabold flex items-center justify-center gap-1 mt-0.5">
                  <Clock className="w-5 h-5" />
                  {etaInfo}
                </p>
              </div>
            )}

            {/* Map Container */}
            <div
              id="tracking-map"
              className="h-64 sm:h-80 lg:h-96 rounded-xl border border-gray-200 shadow-inner flex-1 z-10"
            />
          </div>
        </div>

      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                <XCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-gray-900">Cancel This Order?</h3>
              <p className="text-xs text-gray-500 mt-1">
                Are you sure you want to cancel order #{order.orderCode || order.id.slice(0, 8)}?
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Reason for cancellation (optional)</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Ordered by mistake, wrong address"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={() => setShowCancelConfirm(false)}
                variant="outline"
                className="flex-1 font-semibold text-xs py-5"
              >
                Keep Order
              </Button>
              <Button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-5"
              >
                {cancelling ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Confirm Cancel"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
