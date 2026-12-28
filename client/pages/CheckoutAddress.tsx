import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin, Loader2, ArrowLeft } from "lucide-react";
import { useCart } from "../hooks/useCart";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default marker icon bug in Vite/Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Kaduna, Nigeria default center
const DEFAULT_LAT = 10.5105;
const DEFAULT_LNG = 7.4165;

export default function CheckoutAddress() {
  const { addressDetails, setAddressDetails, cartItems, deliveryFee, deliveryError, orderingOpen } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState(addressDetails.address);
  const [landmark, setLandmark] = useState(addressDetails.landmark);
  const [phone, setPhone] = useState(addressDetails.phone);
  const [customerName, setCustomerName] = useState(() => {
    if (addressDetails.customerName) return addressDetails.customerName;
    // Pre-fill from logged-in user
    try {
      const user = localStorage.getItem("zeplynk_user");
      if (user) return JSON.parse(user).name || "";
    } catch {}
    return "";
  });
  const [latitude, setLatitude] = useState<number | null>(addressDetails.latitude);
  const [longitude, setLongitude] = useState<number | null>(addressDetails.longitude);

  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    const initialLat = latitude || DEFAULT_LAT;
    const initialLng = longitude || DEFAULT_LNG;

    // Create Map
    const map = L.map("address-map").setView([initialLat, initialLng], 14);
    mapRef.current = map;

    // OpenStreetMap Tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    // Create Draggable Marker
    const marker = L.marker([initialLat, initialLng], { draggable: true }).addTo(map);
    markerRef.current = marker;

    // Listen to Drag Events
    marker.on("dragend", async () => {
      const position = marker.getLatLng();
      setLatitude(position.lat);
      setLongitude(position.lng);
      await performReverseGeocoding(position.lat, position.lng);
    });

    return () => {
      map.remove();
    };
  }, []);

  // Update map center when coordinates change (e.g. on geolocation)
  const updateMapMarker = (lat: number, lng: number) => {
    if (mapRef.current && markerRef.current) {
      mapRef.current.setView([lat, lng], 16);
      markerRef.current.setLatLng([lat, lng]);
      setLatitude(lat);
      setLongitude(lng);
    }
  };

  // Reverse Geocoding using free Nominatim OpenStreetMap API
  const performReverseGeocoding = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18`
      );
      if (response.ok) {
        const data = await response.json();
        // Remove city/postal code suffixes to keep it cleaner
        const cleanAddress = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        setAddress(cleanAddress);
      }
    } catch (err) {
      console.error("Reverse geocoding failed", err);
    }
  };

  // Browser Geolocation API
  const handleAutoDetect = () => {
    setLocating(true);
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser. Please enter address manually.");
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        updateMapMarker(lat, lng);
        await performReverseGeocoding(lat, lng);  
        setLocating(false);
      },
      (err) => {
        console.error("Geolocation error:", err);
        setError("Unable to retrieve location. Please check browser permissions or drag marker manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Redirect to menu if cart is empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/menu");
    }
  }, [cartItems, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !phone) return;

    setAddressDetails({
      address,
      landmark,
      phone,
      customerName,
      latitude,
      longitude,
    });

    navigate("/checkout/payment");
  };

  const isFormValid = address.trim() !== "" && phone.trim() !== "" && customerName.trim() !== "";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Link to="/cart" className="flex items-center gap-1 sm:gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Cart</span>
            </Link>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">Delivery Address</h1>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Progress Indicator */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-orange-600 uppercase tracking-wider">Step 2 of 3</span>
            <span className="text-xs sm:text-sm text-gray-500 font-medium">Payment is next</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
            <div className="bg-orange-500 h-1.5 sm:h-2 rounded-full w-2/3" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-8 shadow-sm">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Set Delivery Coordinates</h2>
          <p className="text-xs sm:text-sm text-gray-600 mb-6">
            Riders navigate using geographic coordinate pins. Use auto-detect to find your current location, or drag the marker to your precise spot.
          </p>

          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs sm:text-sm text-red-800 font-semibold">{error}</p>
            </div>
          )}
          {!orderingOpen && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
              The restaurant is temporarily not accepting new orders.
            </div>
          )}
          {deliveryError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              {deliveryError} Choose another delivery location or contact the restaurant.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Customer Name Field */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-950 mb-1.5">
                Your Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Chioma Adeyemi"
                required
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            {/* Interactive Leaflet Map */}
            <div className="space-y-2">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <label className="block text-xs sm:text-sm font-semibold text-gray-950">
                  Select Pinned Location
                </label>
                <Button
                  type="button"
                  onClick={handleAutoDetect}
                  disabled={locating}
                  variant="outline"
                  className="bg-orange-50 border-orange-200 text-orange-600 hover:bg-orange-100 hover:text-orange-700 h-8 sm:h-9 text-xs flex items-center gap-1 font-semibold"
                >
                  {locating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Locating...
                    </>
                  ) : (
                    <>
                      <MapPin className="w-3.5 h-3.5" />
                      Use Current Location
                    </>
                  )}
                </Button>
              </div>
              <div
                id="address-map"
                className="h-60 sm:h-72 rounded-xl border border-gray-200 shadow-inner z-10"
              />
              <p className="text-[10px] sm:text-xs text-gray-500 italic">
                💡 Tip: Drag the map pin to adjust for exact buildings, gates, or side-streets.
              </p>
            </div>

            {/* Address Field (reverse geocoded or typed) */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-950 mb-1.5">
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 123 Main Street, Kaduna (Reverse-geocoded or typed)"
                rows={3}
                required
                className="w-full px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Landmark Field */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-950 mb-1.5">
                Nearest Landmark / Directions
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Opposite the central mosque, behind NNPC filling station"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Phone Number Field */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-950 mb-1.5">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +234 80 1234 5678"
                required
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <p className="text-[10px] sm:text-xs text-gray-500 mt-1">
                Required so dispatch riders can contact you immediately on arrival.
              </p>
            </div>

            {/* Display Fee calculation */}
            {latitude && longitude && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 sm:p-4 text-xs sm:text-sm text-orange-950 flex justify-between items-center">
                <span>Calculated Distance Delivery Fee:</span>
                <span className="font-bold text-base text-orange-600">₦{deliveryFee.toLocaleString()}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 sm:gap-4 pt-2">
              <Link to="/cart" className="flex-1">
                <Button type="button" variant="outline" className="w-full py-5 text-xs sm:text-sm font-semibold">
                  Back to Cart
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={!isFormValid || !orderingOpen || Boolean(deliveryError)}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-5 text-xs sm:text-sm"
              >
                Continue to Payment
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
