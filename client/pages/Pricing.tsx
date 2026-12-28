import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Meal } from "@shared/api";
import {
  UtensilsCrossed,
  ChevronDown,
  ChevronUp,
  ShoppingCart,
  Search,
  Tag,
  ArrowRight,
} from "lucide-react";
import { apiFetch } from "../lib/api";

const CATEGORY_EMOJI: Record<string, string> = {
  Swallow: "🥣",
  Soups: "🍲",
  "Proteins / Meats": "🍗",
  Proteins: "🍗",
  Drinks: "🥤",
  Extras: "🍴",
  Rice: "🍚",
  Salad: "🥗",
  Snacks: "🍟",
  Desserts: "🍮",
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string; badge: string; dot: string }> = {
  Swallow: { bg: "bg-amber-50", text: "text-amber-700", badge: "bg-amber-100 text-amber-700", dot: "bg-amber-400" },
  Soups: { bg: "bg-red-50", text: "text-red-700", badge: "bg-red-100 text-red-700", dot: "bg-red-400" },
  "Proteins / Meats": { bg: "bg-orange-50", text: "text-orange-700", badge: "bg-orange-100 text-orange-700", dot: "bg-orange-400" },
  Proteins: { bg: "bg-orange-50", text: "text-orange-700", badge: "bg-orange-100 text-orange-700", dot: "bg-orange-400" },
  Drinks: { bg: "bg-cyan-50", text: "text-cyan-700", badge: "bg-cyan-100 text-cyan-700", dot: "bg-cyan-400" },
  Extras: { bg: "bg-gray-50", text: "text-gray-700", badge: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  Rice: { bg: "bg-yellow-50", text: "text-yellow-700", badge: "bg-yellow-100 text-yellow-700", dot: "bg-yellow-400" },
  Salad: { bg: "bg-green-50", text: "text-green-700", badge: "bg-green-100 text-green-700", dot: "bg-green-400" },
  Snacks: { bg: "bg-pink-50", text: "text-pink-700", badge: "bg-pink-100 text-pink-700", dot: "bg-pink-400" },
  Desserts: { bg: "bg-purple-50", text: "text-purple-700", badge: "bg-purple-100 text-purple-700", dot: "bg-purple-400" },
};

const DEFAULT_COLOR = { bg: "bg-blue-50", text: "text-blue-700", badge: "bg-blue-100 text-blue-700", dot: "bg-blue-400" };

function formatPrice(price: number) {
  return `₦${price.toLocaleString()}`;
}

export default function Pricing() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set());

  useEffect(() => {
    apiFetch("/api/meals")
      .then((r) => r.json())
      .then((data: Meal[]) => {
        setMeals(data);
        // Open all categories by default
        const cats = [...new Set(data.map((m) => m.category))];
        setOpenCategories(new Set(cats));
      })
      .catch(() => setMeals([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search.trim()
    ? meals.filter(
        (m) =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.category.toLowerCase().includes(search.toLowerCase())
      )
    : meals;

  const grouped: Record<string, Meal[]> = {};
  filtered.forEach((m) => {
    if (!grouped[m.category]) grouped[m.category] = [];
    grouped[m.category].push(m);
  });

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const categories = Object.keys(grouped);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/20">
      {/* Hero */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 md:py-20">
          <div className="flex items-center gap-2 mb-3">
            <Link to="/" className="text-orange-200 hover:text-white text-sm transition-colors">
              Home
            </Link>
            <ChevronDown className="w-3.5 h-3.5 text-orange-300 -rotate-90" />
            <span className="text-sm text-white font-semibold">Pricing</span>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
              <Tag className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight">
                Our Menu & Pricing
              </h1>
              <p className="text-orange-100 mt-2 text-base md:text-lg max-w-xl">
                Browse all available meals, their categories, and prices — completely transparent, no surprises.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-4 mt-8">
            {[
              { label: "Menu Items", value: meals.length },
              { label: "Categories", value: [...new Set(meals.map((m) => m.category))].length },
              {
                label: "Available Now",
                value: meals.filter((m) => m.available).length,
              },
            ].map((s) => (
              <div key={s.label} className="bg-white/15 backdrop-blur rounded-2xl px-5 py-3">
                <p className="text-2xl font-black">{s.value}</p>
                <p className="text-orange-100 text-xs font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Search + CTA */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meals or categories…"
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-2xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 shadow-sm"
            />
          </div>
          <Link
            to="/menu"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-2xl shadow-md shadow-orange-100 hover:opacity-90 transition-opacity text-sm whitespace-nowrap"
          >
            <ShoppingCart className="w-4 h-4" />
            Order Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Nav Pills */}
        {!loading && categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => {
              const col = CATEGORY_COLORS[cat] || DEFAULT_COLOR;
              return (
                <a
                  key={cat}
                  href={`#cat-${cat.replace(/\s+/g, "-").replace(/\//g, "")}`}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${col.badge} hover:opacity-80 transition-opacity`}
                >
                  <span>{CATEGORY_EMOJI[cat] || "🍽️"}</span>
                  {cat}
                </a>
              );
            })}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded-lg w-1/4 mb-4" />
                <div className="space-y-3">
                  {[1, 2, 3].map((j) => (
                    <div key={j} className="h-4 bg-gray-100 rounded w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No results */}
        {!loading && categories.length === 0 && (
          <div className="text-center py-20">
            <UtensilsCrossed className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-600">No meals found</h3>
            <p className="text-gray-400 text-sm mt-1">Try a different search term</p>
          </div>
        )}

        {/* Category Sections */}
        <div className="space-y-5">
          {categories.map((cat) => {
            const col = CATEGORY_COLORS[cat] || DEFAULT_COLOR;
            const isOpen = openCategories.has(cat);
            const items = grouped[cat];
            const availableCount = items.filter((m) => m.available).length;

            return (
              <div
                key={cat}
                id={`cat-${cat.replace(/\s+/g, "-").replace(/\//g, "")}`}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(cat)}
                  className="w-full flex items-center justify-between p-5 hover:bg-gray-50/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${col.bg} flex items-center justify-center text-xl`}>
                      {CATEGORY_EMOJI[cat] || "🍽️"}
                    </div>
                    <div>
                      <h2 className="font-black text-gray-900 text-base">{cat}</h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {items.length} items · {availableCount} available
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${col.badge}`}>
                      {availableCount}/{items.length} available
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </button>

                {/* Meal List */}
                {isOpen && (
                  <div className="border-t border-gray-100">
                    <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50/60 border-b border-gray-100">
                      <div className="col-span-6">Meal</div>
                      <div className="col-span-3 text-right">Price</div>
                      <div className="col-span-3 text-right">Status</div>
                    </div>
                    {items.map((meal, idx) => (
                      <div
                        key={meal.id}
                        className={`grid grid-cols-12 gap-4 items-center px-5 py-4 transition-colors hover:bg-orange-50/30 ${
                          idx < items.length - 1 ? "border-b border-gray-50" : ""
                        }`}
                      >
                        {/* Name & Description */}
                        <div className="col-span-8 sm:col-span-6">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full shrink-0 ${meal.available ? col.dot : "bg-gray-300"}`} />
                            <p className={`font-bold text-sm ${meal.available ? "text-gray-800" : "text-gray-400"}`}>
                              {meal.name}
                            </p>
                          </div>
                          {meal.description && (
                            <p className="text-xs text-gray-400 mt-0.5 pl-4 line-clamp-1">
                              {meal.description}
                            </p>
                          )}
                          {meal.spicyLevel > 0 && (
                            <p className="text-[10px] text-red-400 font-semibold pl-4 mt-0.5">
                              {"🌶️".repeat(meal.spicyLevel)} Spicy
                            </p>
                          )}
                        </div>

                        {/* Price */}
                        <div className="col-span-4 sm:col-span-3 text-right">
                          <span className={`text-base font-black ${meal.available ? "text-gray-900" : "text-gray-300"}`}>
                            {formatPrice(meal.price)}
                          </span>
                        </div>

                        {/* Status */}
                        <div className="hidden sm:flex col-span-3 justify-end">
                          {meal.available ? (
                            <span className="text-[11px] font-bold px-2.5 py-1 bg-green-50 text-green-700 rounded-full border border-green-100">
                              ✓ Available
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold px-2.5 py-1 bg-gray-100 text-gray-400 rounded-full">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Order CTA at bottom of category */}
                    <div className="px-5 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                      <p className="text-xs text-gray-400">
                        Prices are per serving/portion
                      </p>
                      <Link
                        to="/menu"
                        className="text-xs font-bold text-orange-500 hover:underline flex items-center gap-1"
                      >
                        Order {cat} <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        {!loading && meals.length > 0 && (
          <div className="mt-10 rounded-3xl bg-gradient-to-r from-orange-500 to-amber-500 p-8 text-white text-center">
            <h3 className="text-2xl font-black mb-2">Ready to order?</h3>
            <p className="text-orange-100 mb-6">
              Fresh Nigerian meals delivered hot to your doorstep.
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-white text-orange-600 font-black px-8 py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
            >
              <ShoppingCart className="w-5 h-5" />
              Go to Menu
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
