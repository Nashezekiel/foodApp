import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Zap, RefreshCw, Loader2, User } from "lucide-react";
import { Rider } from "@shared/api";
import { apiFetch } from "../lib/api";

export default function AdminRiders() {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [newRider, setNewRider] = useState({
    name: "",
    phone: "",
    email: "",
    vehicleType: "motorcycle" as const,
  });

  const fetchRiders = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/riders");
      const data = await res.json();
      setRiders(data);
    } catch (err) {
      console.error("Error fetching riders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiders();
  }, []);

  const handleAddRider = async () => {
    if (!newRider.name || !newRider.phone || !newRider.email) return;
    setActionLoading(true);
    try {
      const res = await apiFetch("/api/riders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newRider,
          status: "active",
          activeOrders: 0,
          totalDeliveries: 0,
          rating: 4.8,
          joinedDate: new Date().toISOString().split("T")[0],
        }),
      });
      if (res.ok) {
        await fetchRiders();
        setNewRider({
          name: "",
          phone: "",
          email: "",
          vehicleType: "motorcycle",
        });
        setShowAddForm(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRider = async (id: string) => {
    if (!confirm("Are you sure you want to remove this rider from the fleet?")) return;
    try {
      const res = await apiFetch(`/api/riders/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchRiders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const statusColors = {
    active: "bg-green-150 text-green-700",
    inactive: "bg-gray-150 text-gray-700",
    on_delivery: "bg-orange-150 text-orange-700",
  };

  const activeRiders = riders.filter((r) => r.status !== "inactive").length;
  const onDeliveryCount = riders.filter((r) => r.status === "on_delivery").length;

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
              <Button
                variant="outline"
                size="sm"
                onClick={fetchRiders}
                disabled={loading}
                className="text-xs sm:text-sm flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Sync Fleet
              </Button>
              <Link to="/admin/dashboard">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page Title */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Rider Management</h2>
          <p className="text-sm text-gray-650 mt-1">Manage dispatch rider fleet, assign details, and monitor statuses</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Total Riders</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900">{riders.length}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Available</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600">{activeRiders - onDeliveryCount}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">On Delivery</p>
            <p className="text-2xl sm:text-3xl font-bold text-orange-600">{onDeliveryCount}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Inactive</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-550">{riders.filter(r => r.status === "inactive").length}</p>
          </div>
        </div>

        {/* Add Rider Button */}
        {!showAddForm && (
          <div className="mb-6">
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white text-sm sm:text-base py-4 sm:py-6 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Rider
            </Button>
          </div>
        )}

        {/* Add Rider Form */}
        {showAddForm && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-6 shadow-sm">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Register New Dispatch Rider</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newRider.name}
                    onChange={(e) => setNewRider({ ...newRider, name: e.target.value })}
                    placeholder="e.g., Emeka Johnson"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={newRider.phone}
                    onChange={(e) => setNewRider({ ...newRider, phone: e.target.value })}
                    placeholder="+234 (0) 701 234 5678"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newRider.email}
                    onChange={(e) => setNewRider({ ...newRider, email: e.target.value })}
                    placeholder="rider@zeplynk.com"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Vehicle Type
                  </label>
                  <select
                    value={newRider.vehicleType}
                    onChange={(e) => setNewRider({ ...newRider, vehicleType: e.target.value as any })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="motorcycle">Motorcycle</option>
                    <option value="bicycle">Bicycle</option>
                    <option value="car">Car</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  onClick={handleAddRider}
                  disabled={actionLoading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2.5"
                >
                  Add Rider
                </Button>
                <Button
                  onClick={() => setShowAddForm(false)}
                  disabled={actionLoading}
                  className="flex-1 bg-gray-300 text-gray-700 hover:bg-gray-400 font-bold text-xs py-2.5"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Riders Grid */}
        {loading && riders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-500 text-sm font-semibold">Updating rider fleet list...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {riders.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-6 text-center shadow-sm">
                <p className="text-gray-500 text-sm">No riders currently registered.</p>
              </div>
            ) : (
              riders.map((rider) => (
                <div
                  key={rider.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 hover:shadow-md transition-shadow shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 pb-1 border-b border-gray-50">
                        <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-gray-950">{rider.name}</h3>
                          <p className="text-xs text-gray-500">{rider.email}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] mb-3.5">
                        <div>
                          <p className="text-gray-400 uppercase font-semibold">Phone</p>
                          <p className="font-bold text-gray-900">{rider.phone}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 uppercase font-semibold">Vehicle</p>
                          <p className="font-bold text-gray-900 capitalize">{rider.vehicleType}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 uppercase font-semibold">Deliveries</p>
                          <p className="font-bold text-gray-900">{rider.totalDeliveries}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 uppercase font-semibold">Avg Rating</p>
                          <p className="font-bold text-yellow-600">★ {rider.rating?.toFixed(1) || "5.0"}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${statusColors[rider.status] || "bg-gray-100 text-gray-700"}`}>
                          {rider.status === "on_delivery"
                            ? `On Delivery`
                            : rider.status === "active"
                            ? "Available / Active"
                            : "Inactive"}
                        </span>
                        {rider.status === "on_delivery" && (
                          <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            Active Order
                          </span>
                        )}
                        <span className="text-[10px] font-semibold bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full">
                          Joined {rider.joinedDate}
                        </span>
                        <span className="text-[10px] font-bold bg-purple-50 text-purple-650 px-2.5 py-0.5 rounded-full">
                          ID: {rider.id}
                        </span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteRider(rider.id)}
                        className="flex-1 sm:flex-none border-red-200 text-red-650 hover:bg-red-50 font-bold text-xs flex items-center justify-center gap-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
