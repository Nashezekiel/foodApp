import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Star, ShoppingCart, Search, Loader2, ArrowRight, ArrowLeft, Check, Sparkles, RefreshCw } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { Meal } from "@shared/api";
import { apiFetch } from "../lib/api";

type StepCategory = "Swallow" | "Soups" | "Proteins" | "Drinks" | "Rice";

interface SelectedCombo {
  Swallow?: Meal;
  Soups?: Meal;
  Proteins?: Meal;
  Drinks?: Meal;
  Rice?: Meal;
}

const STEP_ORDER: StepCategory[] = ["Swallow", "Soups", "Proteins", "Drinks", "Rice"];

const STEP_INFO: Record<StepCategory, { title: string; desc: string; emoji: string }> = {
  Swallow: { title: "Choose Swallow", desc: "Select Semo, Amala, Pounded Yam, or Garri...", emoji: "🫙" },
  Soups: { title: "Choose Soup", desc: "Select Egusi, Ewedu, Okra, Efo Riro...", emoji: "🍲" },
  Proteins: { title: "Choose Protein", desc: "Select Chicken, Turkey, Fish, Beef...", emoji: "🍖" },
  Drinks: { title: "Choose Drink", desc: "Select Zobo, Soft Drink, Orange Juice...", emoji: "🥤" },
  Rice: { title: "Choose Rice / Rich", desc: "Select Jollof Rice, Fried Rice, Coconut Rice...", emoji: "🍚" },
};

export default function Menu() {
  const { cartItems, addToCart, subtotal, removeFromCart } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editComboId = searchParams.get("editComboId");

  const [activeTab, setActiveTab] = useState<"combo" | "alacarte">("combo");
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);

  // Combo Builder state
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedCombo, setSelectedCombo] = useState<{[key in StepCategory]: {meal: Meal; quantity: number}} | {}>({});
  const [comboSearch, setComboSearch] = useState("");

  // A La Carte state
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    apiFetch("/api/meals")
      .then((res) => res.json())
      .then((data) => {
        setMeals(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching meals:", err);
        setLoading(false);
      });
  }, []);

  // Pre-populate if editing a combo
  useEffect(() => {
    if (editComboId && meals.length > 0) {
      const existingItem = cartItems.find((item) => String(item.mealId) === String(editComboId));
      if (existingItem && existingItem.notes) {
        try {
          const parsed = JSON.parse(existingItem.notes);
          const comboObj: SelectedCombo = {};
          
          // Map stored properties back to full Meal objects
          STEP_ORDER.forEach((cat) => {
            if (parsed[cat]) {
              const fullMeal = meals.find((m) => m.id === parsed[cat].id);
              if (fullMeal) comboObj[cat] = fullMeal;
            }
          });
          
          setSelectedCombo(comboObj);
          setActiveTab("combo");
        } catch (e) {
          console.error("Error parsing combo notes for editing", e);
        }
      }
    }
  }, [editComboId, meals, cartItems]);

  const currentCategory = STEP_ORDER[currentStep];
  const stepMeals = meals.filter(
    (m) =>
      m.category === currentCategory &&
      m.available &&
      m.name.toLowerCase().includes(comboSearch.toLowerCase())
  );

  const handleSelectItem = (meal: Meal) => {
    const cat = currentCategory;

    setSelectedCombo((prev) => {
      const existing = prev[cat];

      if (existing?.meal.id === meal.id) {
        // Toggle off if clicking the same item
        const updated = { ...prev };
        delete updated[cat];
        return updated;
      }

      return {
        ...prev,
        [cat]: { meal, quantity: 1 },
      };
    });
  };

  const handleUpdateComboQuantity = (cat: StepCategory, delta: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedCombo((prev) => {
      const existing = prev[cat];
      if (!existing) return prev;
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        const updated = { ...prev };
        delete updated[cat];
        return updated;
      }
      return {
        ...prev,
        [cat]: { ...existing, quantity: newQty },
      };
    });
  };

  const handleNextStep = () => {
    if (currentStep < STEP_ORDER.length - 1) {
      setCurrentStep(currentStep + 1);
      setComboSearch("");
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setComboSearch("");
    }
  };

  const calculateComboTotal = () => {
    return Object.values(selectedCombo).reduce((sum, entry) => {
      const selected = entry as { meal: Meal; quantity: number } | undefined;
      return sum + (selected?.meal.price || 0) * (selected?.quantity || 1);
    }, 0);
  };

  const handleAddComboToCart = () => {
    const totalComboPrice = calculateComboTotal();
    if (totalComboPrice === 0) return;

    const parts: string[] = [];
    const notesObj: Record<string, any> = {};

    STEP_ORDER.forEach((cat) => {
      const selected = selectedCombo[cat] as { meal: Meal; quantity: number } | undefined;
      if (selected) {
        parts.push(`${selected.meal.name} (x${selected.quantity})`);
        notesObj[cat] = {
          id: selected.meal.id,
          name: selected.meal.name,
          price: selected.meal.price,
          quantity: selected.quantity,
        };
      }
    });

    const comboName = parts.join(" + ");
    const firstSelection = Object.values(selectedCombo)[0] as { meal: Meal; quantity: number } | undefined;

    const customComboMeal: Meal = {
      id: editComboId ? parseInt(editComboId) : 1000 + Date.now(),
      name: `Plate Combo: ${comboName}`,
      category: "Custom Combo",
      price: totalComboPrice,
      rating: 5.0,
      reviews: 1,
      image: firstSelection?.meal.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
      spicyLevel: 0,
      available: true,
      description: `Includes: ${comboName}`,
    };

    // If editing, we remove the old cart item first
    if (editComboId) {
      removeFromCart(parseInt(editComboId));
    }

    addToCart(customComboMeal, 1, JSON.stringify(notesObj));
    
    // Reset state & navigate
    setSelectedCombo({});
    setCurrentStep(0);
    navigate("/cart");
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // A La Carte categories
  const alacarteCategories = ["All", "Swallow", "Soups", "Proteins", "Drinks", "Rice"];
  const filteredAlacarteMeals = meals.filter((meal) => {
    const matchesCategory = selectedCategory === "All" || meal.category === selectedCategory;
    const matchesSearch = meal.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col antialiased">

      {/* Page Title */}
      <div className="bg-white border-b border-gray-100 py-6 sm:py-8 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight">
            Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Menu</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
            Enjoy authentic local cooking. Build a customized meal step-by-step, or order separate portions.
          </p>

          {/* Mode Selector Tabs */}
          <div className="inline-flex p-1 bg-gray-100 rounded-xl max-w-xs sm:max-w-md w-full">
            <button
              onClick={() => setActiveTab("combo")}
              className={`flex-1 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "combo" ? "bg-white text-orange-600 shadow-sm" : "text-gray-600 hover:text-orange-500"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Combo Builder
            </button>
            <button
              onClick={() => setActiveTab("alacarte")}
              className={`flex-1 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "alacarte" ? "bg-white text-orange-600 shadow-sm" : "text-gray-600 hover:text-orange-500"
              }`}
            >
              🍽️ A La Carte
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 w-full flex flex-col">
        {activeTab === "combo" ? (
          /* ================= COMBO BUILDER WIZARD MODE ================= */
          <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8 w-full items-stretch lg:items-start flex-1">
            
            {/* Step Wizard Container */}
            <div className="w-full lg:col-span-8 bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-sm space-y-6 order-2 lg:order-1">
              
              {/* Wizard Progress Line */}
              <div className="relative overflow-x-auto pb-2">
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -translate-y-1/2 z-0" />
                <div className="relative z-10 flex justify-between min-w-[360px] sm:min-w-0">
                  {STEP_ORDER.map((stepName, idx) => {
                    const isPassed = idx < currentStep;
                    const isCurrent = idx === currentStep;
                    return (
                      <button
                        key={stepName}
                        onClick={() => idx <= Object.keys(selectedCombo).length && setCurrentStep(idx)}
                        className="flex flex-col items-center focus:outline-none"
                      >
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full font-bold text-xs flex items-center justify-center border transition-all ${
                            isCurrent
                              ? "bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-100 scale-110"
                              : isPassed
                              ? "bg-green-500 text-white border-green-500"
                              : "bg-white text-gray-400 border-gray-200"
                          }`}
                        >
                          {isPassed ? <Check className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span
                          className={`text-[9px] sm:text-xs font-bold mt-1.5 hidden xs:block ${
                            isCurrent ? "text-orange-600" : isPassed ? "text-green-600" : "text-gray-400"
                          }`}
                        >
                          {stepName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step Heading */}
              <div className="border-t border-gray-50 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                    <span className="text-2xl">{STEP_INFO[currentCategory].emoji}</span>
                    {STEP_INFO[currentCategory].title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">{STEP_INFO[currentCategory].desc}</p>
                </div>
                
                {/* Local search inside step options */}
                <div className="relative w-full sm:w-48 flex-shrink-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                  <input
                    type="text"
                    placeholder="Search options..."
                    value={comboSearch}
                    onChange={(e) => setComboSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 border border-gray-250 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
              </div>

              {/* Step Options list */}
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                  <p className="text-xs text-gray-500">Syncing database options...</p>
                </div>
              ) : stepMeals.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[420px] overflow-y-auto pr-1">
                  {stepMeals.map((meal) => {
                    const isSelected = selectedCombo[currentCategory]?.meal.id === meal.id;
                    const selectedQuantity = isSelected ? selectedCombo[currentCategory]!.quantity : 0;

                    return (
                      <div
                        key={meal.id}
                        onClick={() => handleSelectItem(meal)}
                        className={`flex flex-col justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                          isSelected
                            ? "border-orange-500 bg-orange-50/40 shadow-sm"
                            : "border-gray-150 bg-white hover:border-orange-200"
                        }`}
                      >
                        <div className="flex gap-3">
                          <img
                            src={meal.image}
                            alt={meal.name}
                            className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-gray-100"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="font-extrabold text-sm text-gray-950 truncate">{meal.name}</h4>
                              {isSelected && <Check className="w-4 h-4 text-orange-600 shrink-0" />}
                            </div>
                            <p className="text-[10px] text-gray-500 line-clamp-2 mt-0.5">{meal.description}</p>
                            <p className="text-xs font-black text-orange-600 mt-1">₦{meal.price.toLocaleString()}</p>
                          </div>
                        </div>

                        {/* Plus / Minus Portion Controls when Selected */}
                        {isSelected && (
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-orange-200/80">
                            <div className="flex items-center gap-1 text-xs font-black text-orange-600">
                              <span>₦{(meal.price * selectedQuantity).toLocaleString()}</span>
                              <span className="text-[10px] text-gray-400 font-normal">
                                ({selectedQuantity} {selectedQuantity === 1 ? "portion" : "portions"})
                              </span>
                            </div>
                            <div
                              className="flex items-center border border-orange-400 rounded-lg overflow-hidden bg-white shadow-xs"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={(e) => handleUpdateComboQuantity(currentCategory, -1, e)}
                                className="w-7 h-7 flex items-center justify-center font-black text-orange-600 hover:bg-orange-100 text-sm transition-colors"
                                title="Reduce portion"
                              >
                                −
                              </button>
                              <span className="px-2 text-xs font-black text-orange-700 bg-orange-50 min-w-[24px] text-center">
                                {selectedQuantity}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleUpdateComboQuantity(currentCategory, 1, e)}
                                className="w-7 h-7 flex items-center justify-center font-black text-orange-600 hover:bg-orange-100 text-sm transition-colors"
                                title="Add more portions"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <p className="text-xs text-gray-500">No available items matching this filter.</p>
                </div>
              )}

              {/* Step Navigation Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-50 gap-4">
                <Button
                  onClick={handlePrevStep}
                  disabled={currentStep === 0}
                  variant="outline"
                  className="flex items-center gap-1.5 text-xs rounded-xl border-gray-200 h-10 px-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Prev Section
                </Button>

                {currentStep < STEP_ORDER.length - 1 ? (
                  <Button
                    onClick={handleNextStep}
                    className="bg-orange-500 hover:bg-orange-655 text-white font-bold text-xs h-10 px-5 rounded-xl flex items-center gap-1.5"
                  >
                    {selectedCombo[currentCategory] ? "Next Section" : "Skip Section"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleAddComboToCart}
                    disabled={calculateComboTotal() === 0}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-xs h-10 px-6 rounded-xl shadow-md shadow-orange-100 flex items-center gap-1.5"
                  >
                    {editComboId ? "Update Combo Plate" : "Add Combo to Cart"}
                    <ShoppingCart className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Sidebar Combo Preview */}
            <div className="w-full lg:col-span-4 bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 order-1 lg:order-2 lg:sticky lg:top-24">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">Custom Combo Plate</h3>
              
              <div className="space-y-2 border-b border-gray-50 pb-4">
                {STEP_ORDER.map((cat, idx) => {
                  const item = selectedCombo[cat] as { meal: Meal; quantity: number } | undefined;
                  return (
                    <div key={cat} className="flex justify-between text-xs py-1.5 border-b border-gray-50/50 last:border-0">
                      <div>
                        <span className="text-gray-400 font-bold mr-1.5">{idx + 1}. {cat}:</span>
                        <span className={`font-semibold ${item ? "text-gray-900" : "text-gray-400 italic"}`}>
                          {item ? `${item.meal.name}${item.quantity > 1 ? ` (x${item.quantity})` : ""}` : "None selected / Skipped"}
                        </span>
                      </div>
                      {item && (
                        <span className="font-bold text-orange-600">
                          ₦{(item.meal.price * item.quantity).toLocaleString()}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center text-sm font-black pt-2">
                <span className="text-gray-900">Combo Total</span>
                <span className="text-lg text-orange-500">₦{calculateComboTotal().toLocaleString()}</span>
              </div>

              <Button
                onClick={handleAddComboToCart}
                disabled={calculateComboTotal() === 0}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black py-4.5 rounded-xl shadow-lg shadow-orange-100 text-xs sm:text-sm flex items-center justify-center gap-1.5"
              >
                {editComboId ? "Update Combo Plate" : "Add Custom Combo to Cart"}
                <ShoppingCart className="w-4.5 h-4.5" />
              </Button>
            </div>
          </div>
        ) : (
          /* ================= A LA CARTE DIRECT ACCESS MODE ================= */
          <div className="space-y-6">
            {/* Search + Filter controls */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search single items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white text-xs sm:text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
              {alacarteCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full font-bold text-xs whitespace-nowrap border transition-all flex-shrink-0 ${
                    selectedCategory === cat
                      ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                      : "bg-white text-gray-650 border-gray-200 hover:border-orange-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* A La Carte Grid */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
              </div>
            ) : filteredAlacarteMeals.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {filteredAlacarteMeals.map((meal) => {
                  const quantity = cartItems.find((i) => i.mealId === meal.id)?.quantity || 0;
                  return (
                    <div
                      key={meal.id}
                      className={`bg-white rounded-2xl overflow-hidden border transition-all duration-300 group flex flex-col shadow-sm ${
                        meal.available ? "border-gray-150 hover:shadow-lg hover:border-orange-200" : "opacity-60"
                      }`}
                    >
                      <div className="relative h-44 overflow-hidden bg-gray-100 flex-shrink-0">
                        <img
                          src={meal.image}
                          alt={meal.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-xl text-xs font-black text-orange-600 shadow-sm border border-orange-50">
                          ₦{meal.price.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <span className="text-[9px] text-orange-500 font-bold uppercase tracking-wider">
                            {meal.category}
                          </span>
                          <h3 className="font-extrabold text-gray-900 text-sm leading-snug mt-0.5 line-clamp-1">
                            {meal.name}
                          </h3>
                          <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                            {meal.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-gray-500 pt-2 border-t border-gray-50 flex-shrink-0">
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                          <span className="font-bold text-gray-800">{meal.rating}</span>
                          <span>({meal.reviews})</span>
                        </div>

                        {quantity === 0 ? (
                          <Button
                            onClick={() => addToCart(meal, 1)}
                            disabled={!meal.available}
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm"
                          >
                            Add to Cart
                          </Button>
                        ) : (
                          <div className="flex items-center border border-orange-400 rounded-xl overflow-hidden bg-orange-50/60">
                            <button
                              onClick={() => addToCart(meal, quantity - 1)}
                              className="flex-1 py-1.5 hover:bg-orange-100 font-black text-orange-600 text-base"
                            >
                              −
                            </button>
                            <span className="flex-1 text-center text-sm font-black text-orange-700 py-1.5 border-x border-orange-300">
                              {quantity}
                            </span>
                            <button
                              onClick={() => addToCart(meal, quantity + 1)}
                              disabled={!meal.available}
                              className="flex-1 py-1.5 hover:bg-orange-100 font-black text-orange-600 text-base"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-gray-150 rounded-xl">
                <p className="text-xs text-gray-500 font-semibold">No direct menu items match this category.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800 mt-auto text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; 2024 Zeplynk Eats. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/rider/dashboard" className="hover:text-white transition-colors">Rider Dashboard</Link>
            <Link to="/admin/dashboard" className="hover:text-white text-orange-450 font-bold transition-colors">Admin Section</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
