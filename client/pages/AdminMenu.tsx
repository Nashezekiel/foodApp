import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Save, X, RefreshCw, Loader2, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { Meal, StockStatus } from "@shared/api";
import { apiFetch } from "../lib/api";
import { BAKERY_CATEGORIES } from "../lib/bakeryCatalog";

export default function AdminMenu() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  
  const [formData, setFormData] = useState<Omit<Meal, "id" | "rating" | "reviews">>({
    name: "",
    category: "Breads",
    price: 0,
    description: "",
    available: true,
    spicyLevel: 0,
    image: "",
  });

  const categories = BAKERY_CATEGORIES.map(({ name }) => name);

  const fetchMeals = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await apiFetch("/api/meals");
      if (!res.ok) throw new Error("Could not load bakery products.");
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("The product catalog response was invalid.");
      setMeals(data as Meal[]);
    } catch (err) {
      console.error("Error fetching bakery products:", err);
      setLoadError("Could not load products. Check your Supabase setup and try syncing again.");
      setMeals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const handleAdd = async () => {
    if (!formData.name || formData.price <= 0) return;
    setActionLoading(true);
    try {
      const res = await apiFetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        await fetchMeals();
        handleCancel();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = (id: number) => {
    const meal = meals.find((m) => m.id === id);
    if (meal) {
      setFormData({
        name: meal.name,
        category: meal.category,
        price: meal.price,
        description: meal.description,
        available: meal.available,
        spicyLevel: meal.spicyLevel,
        image: meal.image,
      });
      setEditingId(id);
      setIsAdding(false);
    }
  };

  const handleSave = async () => {
    if (!editingId || !formData.name || formData.price <= 0) return;
    setActionLoading(true);
    try {
      const res = await apiFetch(`/api/meals/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        await fetchMeals();
        handleCancel();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product from the catalog?")) return;
    try {
      const res = await apiFetch(`/api/meals/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchMeals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStockUpdate = async (id: number, stockStatus: StockStatus) => {
    try {
      const res = await apiFetch(`/api/meals/${id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockStatus }),
      });
      if (res.ok) {
        // Optimistic update in local state
        setMeals((prev) =>
          prev.map((m) =>
            m.id === id
              ? { ...m, stockStatus, available: stockStatus !== "finished" }
              : m
          )
        );
      }
    } catch (err) {
      console.error("Error updating stock status:", err);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData({
      name: "",
      category: "Breads",
      price: 0,
      description: "",
      available: true,
      spicyLevel: 0,
      image: "",
    });
  };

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
                onClick={fetchMeals}
                disabled={loading}
                className="text-xs sm:text-sm flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Sync Products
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
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Product Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage bakery products, descriptions, prices, and availability.</p>
        </div>

        {loadError && (
          <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </p>
        )}

        {/* Add Product Button */}
        {!isAdding && !editingId && (
          <div className="mb-6">
            <Button
              onClick={() => setIsAdding(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white text-sm sm:text-base py-4 sm:py-6 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Product
            </Button>
          </div>
        )}

        {/* Add/Edit Form */}
        {(isAdding || editingId) && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-6 shadow-sm">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              {editingId ? "Edit Product" : "Add Product"}
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Butter Croissant"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Price (₦)
                  </label>
                  <input
                    type="number"
                    value={formData.price || ""}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    placeholder="2500"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Availability
                  </label>
                  <select
                    value={formData.available ? "available" : "unavailable"}
                    onChange={(e) => setFormData({ ...formData, available: e.target.value === "available" })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="available">Available</option>
                    <option value="unavailable">Sold Out</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://example.com/product-photo.jpg"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the product, size, flavour, or box contents..."
                  rows={3}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  onClick={editingId ? handleSave : handleAdd}
                  disabled={actionLoading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2.5 flex items-center justify-center gap-1"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Product
                </Button>
                <Button
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="flex-1 bg-gray-300 text-gray-700 hover:bg-gray-400 font-bold text-xs py-2.5 flex items-center justify-center gap-1"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Product List */}
        {loading && meals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-500 text-sm font-semibold">Syncing product catalog...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {meals.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                <p className="text-gray-700 text-sm font-semibold">No products are configured yet.</p>
                <p className="text-gray-500 text-xs mt-2">
                  Run supabase-app-schema.sql for a new database, or supabase-bakery-catalog-migration.sql to update an existing catalog.
                </p>
              </div>
            ) : (
              meals.map((meal) => (
                <div
                  key={meal.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 hover:shadow-md transition-shadow shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <img
                        src={meal.image}
                        alt={meal.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0 border border-gray-200 shadow-inner bg-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 border-b border-gray-50 pb-1 flex-wrap">
                          <h3 className="text-sm sm:text-base font-bold text-gray-950 truncate">{meal.name}</h3>
                          <span className="text-[10px] font-bold bg-orange-50 text-orange-600 px-2 py-0.5 rounded uppercase">
                            {meal.category}
                          </span>
                          {!meal.available && (
                            <span className="text-[10px] font-bold bg-red-150 text-red-700 px-2 py-0.5 rounded uppercase">
                              Sold Out
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">{meal.description}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="text-[10px] font-semibold text-gray-500 mr-1">Stock:</span>
                          <button
                            onClick={() => handleStockUpdate(meal.id, "in_stock")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black border transition-all ${
                              (meal.stockStatus ?? "in_stock") === "in_stock"
                                ? "bg-green-500 text-white border-green-500 shadow-sm"
                                : "bg-white text-green-600 border-green-200 hover:bg-green-50"
                            }`}
                          >
                            <CheckCircle className="w-3 h-3" />
                            In Stock
                          </button>
                          <button
                            onClick={() => handleStockUpdate(meal.id, "low_stock")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black border transition-all ${
                              meal.stockStatus === "low_stock"
                                ? "bg-yellow-500 text-white border-yellow-500 shadow-sm"
                                : "bg-white text-yellow-600 border-yellow-200 hover:bg-yellow-50"
                            }`}
                          >
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </button>
                          <button
                            onClick={() => handleStockUpdate(meal.id, "finished")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black border transition-all ${
                              meal.stockStatus === "finished"
                                ? "bg-red-500 text-white border-red-500 shadow-sm"
                                : "bg-white text-red-600 border-red-200 hover:bg-red-50"
                            }`}
                          >
                            <XCircle className="w-3 h-3" />
                            Finished
                          </button>
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                           <p className="text-base sm:text-lg font-bold text-orange-600">₦{meal.price.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex sm:flex-col gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        onClick={() => handleEdit(meal.id)}
                        className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(meal.id)}
                        className="flex-1 sm:flex-none border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs flex items-center justify-center gap-0.5"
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
