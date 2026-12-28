import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  MapPin,
  Clock,
  Utensils,
  ShieldCheck,
  ArrowRight,
  Phone,
  Mail,
  ChevronRight,
  ChevronLeft,
  Flame,
  Award,
  Bike,
} from "lucide-react";
import { Meal } from "@shared/api";
import { apiFetch } from "../lib/api";

const FOOD_IMAGES = [
  "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&h=900&fit=crop",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&h=900&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=900&fit=crop",
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=900&fit=crop",
];

const SERVICES = [
  {
    icon: Utensils,
    title: "Authentic Recipes",
    desc: "Prepared by experienced local chefs using authentic ingredients, traditional swallow flours, and fresh spices.",
    img: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&h=380&fit=crop",
  },
  {
    icon: Flame,
    title: "Fast & Fresh Delivery",
    desc: "Meals leave our kitchen straight to your doorstep. Every dish is packed hot, sealed tight, and delivered with care.",
    img: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500&h=380&fit=crop",
  },
  {
    icon: Award,
    title: "Customer Satisfaction",
    desc: "Trusted by hundreds of loyal customers across Kaduna. Your satisfaction is our standing mandate.",
    img: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&h=380&fit=crop",
  },
];

const STATS = [
  { value: "500+", label: "Happy Customers" },
  { value: "4.9★", label: "Average Rating" },
  { value: "30min", label: "Avg. Delivery" },
  { value: "100%", label: "Fresh Daily" },
];

const MENU_CATEGORIES = [
  { name: "Swallow", emoji: "🥣" },
  { name: "Soups", emoji: "🍲" },
  { name: "Proteins", emoji: "🍗" },
  { name: "Drinks", emoji: "🥤" },
  { name: "Extras", emoji: "🍴" },
];

export default function Index() {
  const [featuredMeals, setFeaturedMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroImg] = useState(FOOD_IMAGES[0]);
  const [activeCategory, setActiveCategory] = useState("Swallow");
  const [popularSlide, setPopularSlide] = useState(0);

  useEffect(() => {
    apiFetch("/api/meals")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Meal[]) => {
        const sorted = data
          .filter((m) => m.available)
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 6);
        setFeaturedMeals(sorted);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Auto-play timer for Popular Items slideshow
  useEffect(() => {
    if (featuredMeals.length === 0) return;
    const interval = setInterval(() => {
      setPopularSlide((prev) => (prev + 1) % featuredMeals.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [featuredMeals.length]);

  const categoryMeals = featuredMeals.filter(
    (m) => m.category.toLowerCase().includes(activeCategory.toLowerCase())
  );
  const displayMeals = categoryMeals.length > 0 ? categoryMeals : featuredMeals.slice(0, 4);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans antialiased">

      {/* ═══════════════════════════════════════════
          HERO — DARK FULL-BLEED SPLIT LAYOUT
      ═══════════════════════════════════════════ */}
      <section className="relative bg-[#141414] overflow-hidden min-h-[80vh] sm:min-h-[88vh] flex items-center">
        {/* Subtle noise texture */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjY1IiBudW1PY3RhdmVzPSIzIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMSIvPjwvc3ZnPg==')]" />

        {/* Orange glow blob */}
        <div className="absolute top-1/2 -translate-y-1/2 right-1/3 w-[500px] h-[500px] rounded-full bg-[#E85D1A]/10 blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-20 lg:py-0 lg:min-h-[88vh] flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-6 items-center w-full">

            {/* LEFT — Text Content */}
            <div className="space-y-8 text-center lg:text-left">
              {/* Tag */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E85D1A]/40 bg-[#E85D1A]/10 text-[#E85D1A] text-xs font-bold uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E85D1A] animate-pulse" />
                Now Open · Kaduna's #1 Delivery
              </div>

              {/* Heading */}
              <div className="space-y-2">
                <h1
                  className="text-4xl xs:text-5xl sm:text-5xl lg:text-[64px] font-black leading-[1.05] tracking-tight text-white"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Authentic
                  <br />
                  <span className="text-[#E85D1A]">Nigerian</span>
                  <br />
                  <span className="text-white/90">Restaurant</span>
                </h1>
                <div className="w-16 h-1.5 bg-[#E85D1A] rounded-full mx-auto lg:mx-0" />
              </div>

              <p className="text-gray-400 text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0">
                Experience premium authentic Nigerian delicacies cooked by seasoned local chefs. Track your
                dispatch rider live, pay by bank transfer — zero stress, maximum flavour.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link to="/menu">
                  <button className="inline-flex items-center gap-2 bg-[#E85D1A] hover:bg-[#C44B10] text-white font-bold px-8 py-4 rounded-full text-sm transition-all duration-200 shadow-lg shadow-[#E85D1A]/30 hover:shadow-[#E85D1A]/50 hover:-translate-y-0.5 active:translate-y-0">
                    Order Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                <Link to="/pricing">
                  <button className="inline-flex items-center gap-2 border border-white/20 text-white hover:bg-white/10 font-semibold px-8 py-4 rounded-full text-sm transition-all duration-200">
                    View Pricing
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10 max-w-xs xs:max-w-sm mx-auto lg:mx-0">
                {STATS.map((s) => (
                  <div key={s.label} className="text-center">
                    <p className="text-lg sm:text-xl font-black text-white">{s.value}</p>
                    <p className="text-[10px] text-gray-500 leading-tight mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — Hero Food Image */}
            <div className="relative flex items-center justify-center lg:justify-end">
              {/* Main image container */}
              <div className="relative w-full max-w-xs xs:max-w-sm sm:max-w-sm lg:max-w-none lg:w-[520px] h-[300px] xs:h-[340px] sm:h-[420px] lg:h-[600px] mx-auto lg:mx-0">
                {/* Decorative ring */}
                <div className="absolute inset-4 rounded-[2.5rem] border border-[#E85D1A]/20 pointer-events-none" />
                {/* Main photo */}
                <div className="absolute inset-0 rounded-[2.5rem] overflow-hidden">
                  <img
                    src={heroImg}
                    alt="Authentic Nigerian Cuisine"
                    className="w-full h-full object-cover object-center scale-105"
                    style={{ filter: "brightness(0.9) saturate(1.1)" }}
                  />
                  {/* Dark vignette at bottom */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/60 via-transparent to-transparent" />
                </div>

                {/* Floating Card — GPS */}
                <div className="absolute left-2 bottom-2 sm:-left-6 sm:bottom-16 bg-white rounded-2xl p-3 sm:p-4 shadow-2xl border border-gray-100 flex items-center gap-2 sm:gap-3 float-anim w-[10rem] sm:w-52">
                  <div className="w-10 h-10 rounded-xl bg-[#E85D1A]/10 flex items-center justify-center text-[#E85D1A] shrink-0">
                    <Bike className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-900">Live GPS Tracking</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Rider en route • 12 min</p>
                  </div>
                </div>

                {/* Floating Card — Rating */}
                <div className="absolute right-2 top-2 sm:-right-6 sm:top-16 bg-[#1F1F1F] rounded-2xl p-3 sm:p-4 shadow-2xl border border-white/5 float-anim-slow w-[9rem] sm:w-44">
                  <div className="flex items-center gap-1 mb-1">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-white font-black text-sm">Rated 4.9/5</p>
                  <p className="text-gray-500 text-[10px]">500+ reviews</p>
                </div>

                {/* Floating Badge — Verified */}
                <div className="absolute -bottom-4 right-4 sm:right-6 bg-[#E85D1A] rounded-2xl p-3.5 shadow-xl flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-white" />
                  <span className="text-white text-xs font-bold">Bank Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave/clip into white */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 0V60H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          WELCOME / OUR HOME SECTION
      ═══════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-4">
            <span className="text-[#E85D1A] text-xs font-bold uppercase tracking-widest">Our Home</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-center text-gray-900 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            Taste the Difference
          </h2>
          <p className="text-gray-500 text-center text-sm max-w-lg mx-auto mb-14">
            We serve Kaduna's finest authentic meals with speed, love, and quality you can taste in every bite.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {SERVICES.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="group rounded-3xl overflow-hidden border border-gray-100 card-lift bg-white shadow-sm">
                  <div className="h-52 overflow-hidden">
                    <img
                      src={s.img}
                      alt={s.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E85D1A]/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#E85D1A]" />
                    </div>
                    <h3 className="text-base font-black text-gray-900">{s.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                    <Link
                      to="/menu"
                      className="inline-flex items-center gap-1.5 text-[#E85D1A] text-xs font-bold hover:gap-2.5 transition-all"
                    >
                      Order Now <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          OUR MENU CATEGORIES / FEATURED
      ═══════════════════════════════════════════ */}
      <section className="py-20 bg-[#F7F5F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-4">
            <span className="text-[#E85D1A] text-xs font-bold uppercase tracking-widest">What We Serve</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-center text-gray-900 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            Our Menu
          </h2>
          <p className="text-gray-500 text-center text-sm max-w-lg mx-auto mb-10">
            Browse by category and pick your favourites. Everything made fresh daily.
          </p>

          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-200 ${
                  activeCategory === cat.name
                    ? "bg-[#E85D1A] text-white shadow-lg shadow-[#E85D1A]/30"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-[#E85D1A]/40 hover:text-[#E85D1A]"
                }`}
              >
                <span>{cat.emoji}</span>
                {cat.name}
              </button>
            ))}
          </div>

          {/* Meal Cards */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden border border-gray-100 h-80 shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayMeals.slice(0, 4).map((meal) => (
                <Link
                  key={meal.id}
                  to="/menu"
                  className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-[#E85D1A]/30 card-lift shadow-sm"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-gray-100">
                    <img
                      src={meal.image}
                      alt={meal.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Price badge */}
                    <div className="absolute top-3 right-3 bg-[#141414] text-white text-xs font-black px-3 py-1.5 rounded-full">
                      ₦{meal.price.toLocaleString()}
                    </div>
                    {/* Category badge */}
                    <div className="absolute top-3 left-3 bg-[#E85D1A] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {meal.category}
                    </div>
                  </div>
                  {/* Content */}
                  <div className="p-5">
                    <h3 className="font-black text-gray-900 text-sm mb-2 line-clamp-1">{meal.name}</h3>
                    <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed mb-3">{meal.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-bold text-gray-700">{meal.rating}</span>
                        <span className="text-[10px] text-gray-400">({meal.reviews})</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#E85D1A] group-hover:underline">
                        Order →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/menu">
              <button className="inline-flex items-center gap-2 bg-[#141414] hover:bg-[#1F1F1F] text-white font-bold px-10 py-4 rounded-full text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-lg">
                View Full Menu
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          DARK CTA / MAKE YOUR COMBO SECTION
      ═══════════════════════════════════════════ */}
      <section className="bg-[#141414] relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1400&h=600&fit=crop')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/90 to-[#141414]/60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-block text-[#E85D1A] text-xs font-bold uppercase tracking-widest">
                Build Your Plate
              </span>
              <h2
                className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.1]"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Make Your
                <br />
                <span className="text-[#E85D1A]">Perfect</span>
                <br />
                Combo Meal
              </h2>
              <p className="text-gray-400 text-sm sm:text-base max-w-md leading-relaxed">
                Mix and match from our Swallow, Soups, Proteins, and Drinks sections. Build the meal you
                love exactly the way you want it — and we'll deliver it fresh.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/menu?mode=combo">
                  <button className="inline-flex items-center gap-2 bg-[#E85D1A] hover:bg-[#C44B10] text-white font-bold px-7 py-3.5 rounded-full text-sm transition-all shadow-lg shadow-[#E85D1A]/30 hover:-translate-y-0.5">
                    Build My Combo
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                <Link to="/pricing">
                  <button className="inline-flex items-center gap-2 border border-white/20 text-white hover:bg-white/10 font-semibold px-7 py-3.5 rounded-full text-sm transition-all">
                    See Prices
                  </button>
                </Link>
              </div>
            </div>

            {/* Right image */}
            <div className="relative h-72 lg:h-96 rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=700&h=500&fit=crop"
                alt="Combo meal"
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.85) saturate(1.2)" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CONTACT / CATEGORY MENU STRIP
      ═══════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-4">
            <span className="text-[#E85D1A] text-xs font-bold uppercase tracking-widest">Get in Touch</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-center text-gray-900 mb-12" style={{ fontFamily: "'Playfair Display', serif" }}>
            Contact &amp; Reservations
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Left — Photo + info */}
            <div className="space-y-6">
              <div className="h-72 rounded-3xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=700&h=400&fit=crop"
                  alt="Restaurant interior"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Phone, label: "Phone", value: "+234 (0) 123 456 7890" },
                  { icon: Mail, label: "Email", value: "support@zeplynkeats.com" },
                  { icon: MapPin, label: "Location", value: "Kaduna, Nigeria" },
                  { icon: Clock, label: "Hours", value: "Mon–Sun, 8am–10pm" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-3 p-4 rounded-2xl border border-gray-100 bg-gray-50">
                      <div className="w-9 h-9 rounded-xl bg-[#E85D1A]/10 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#E85D1A]" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">{item.label}</p>
                        <p className="text-xs text-gray-700 font-semibold mt-0.5">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right — Popular items Slideshow */}
            <div>
              {/* Slideshow Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-[#E85D1A] rounded-full" />
                  <h3 className="font-black text-gray-900 text-lg">Popular Items</h3>
                </div>

                {/* Slideshow Controls */}
                <div className="flex items-center gap-2">
                  {featuredMeals.length > 0 && (
                    <div className="flex items-center gap-1.5 bg-gray-100 rounded-full p-1 border border-gray-200">
                      <button
                        onClick={() =>
                          setPopularSlide(
                            (prev) => (prev - 1 + featuredMeals.length) % featuredMeals.length
                          )
                        }
                        className="w-7 h-7 rounded-full bg-white hover:bg-[#E85D1A] hover:text-white flex items-center justify-center text-gray-700 transition-colors shadow-sm"
                        title="Previous meal"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] font-bold text-gray-600 px-1">
                        {popularSlide + 1} / {featuredMeals.length}
                      </span>
                      <button
                        onClick={() =>
                          setPopularSlide((prev) => (prev + 1) % featuredMeals.length)
                        }
                        className="w-7 h-7 rounded-full bg-white hover:bg-[#E85D1A] hover:text-white flex items-center justify-center text-gray-700 transition-colors shadow-sm"
                        title="Next meal"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <Link to="/menu" className="text-xs font-bold text-[#E85D1A] hover:underline ml-2">
                    View All →
                  </Link>
                </div>
              </div>

              {/* Slideshow Main Card */}
              {loading ? (
                <div className="bg-white rounded-3xl border border-gray-100 h-80 shimmer" />
              ) : featuredMeals.length > 0 ? (
                <div className="relative bg-white rounded-3xl border border-gray-100 shadow-md overflow-hidden card-lift group">
                  {/* Current Active Slide */}
                  {(() => {
                    const meal = featuredMeals[popularSlide] || featuredMeals[0];
                    return (
                      <div key={meal.id} className="transition-all duration-500 animate-fadeIn">
                        {/* Slide Image */}
                        <div className="relative h-60 sm:h-64 overflow-hidden bg-gray-100">
                          <img
                            src={meal.image}
                            alt={meal.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          {/* Price Tag Overlay */}
                          <div className="absolute top-4 right-4 bg-[#141414]/90 backdrop-blur-md text-white text-sm font-black px-3.5 py-1.5 rounded-full shadow-lg">
                            ₦{meal.price.toLocaleString()}
                          </div>
                          {/* Category Badge Overlay */}
                          <div className="absolute top-4 left-4 bg-[#E85D1A] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                            {meal.category}
                          </div>
                          {/* Rating Badge */}
                          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
                            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                            <span className="text-xs font-bold text-gray-900">{meal.rating}</span>
                            <span className="text-[10px] text-gray-400">({meal.reviews} reviews)</span>
                          </div>
                        </div>

                        {/* Slide Content */}
                        <div className="p-6 space-y-4">
                          <div>
                            <h4 className="font-black text-gray-900 text-lg group-hover:text-[#E85D1A] transition-colors">
                              {meal.name}
                            </h4>
                            <p className="text-gray-500 text-xs mt-1 line-clamp-2 leading-relaxed">
                              {meal.description}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <Link to="/menu" className="w-full">
                              <button className="w-full bg-[#E85D1A] hover:bg-[#C44B10] text-white font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-[#E85D1A]/20">
                                Order {meal.name}
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Dot Indicators */}
                  <div className="flex justify-center items-center gap-2 pb-4 pt-1 bg-white">
                    {featuredMeals.map((m, idx) => (
                      <button
                        key={m.id}
                        onClick={() => setPopularSlide(idx)}
                        className={`h-2 rounded-full transition-all ${
                          popularSlide === idx
                            ? "w-6 bg-[#E85D1A]"
                            : "w-2 bg-gray-300 hover:bg-gray-400"
                        }`}
                        title={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-gray-50 rounded-3xl border border-gray-200">
                  <p className="text-gray-400 text-sm">No popular items available.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FOOTER — DARK
      ═══════════════════════════════════════════ */}
      <footer className="bg-[#0F0F0F] text-white pt-16 pb-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
            {/* Brand */}
            <div className="md:col-span-5 space-y-5">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#E85D1A] flex items-center justify-center font-black text-base">
                  Z
                </div>
                <span className="text-xl font-black tracking-tight">
                  Zeplynk<span className="text-[#E85D1A]"> Eats</span>
                </span>
              </Link>
              <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
                Kaduna's premier authentic Nigerian food delivery platform. Fresh meals, live tracking, and fast bank-verified payments.
              </p>
              <div className="flex gap-3">
                <Link to="/menu">
                  <button className="bg-[#E85D1A] hover:bg-[#C44B10] text-white text-xs font-bold px-5 py-2.5 rounded-full transition-colors">
                    Order Now
                  </button>
                </Link>
                <Link to="/track">
                  <button className="border border-white/20 text-white text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-white/10 transition-colors">
                    Track Order
                  </button>
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-4">
              <h4 className="font-bold text-xs uppercase tracking-widest text-[#E85D1A]">Quick Links</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                {[
                  { label: "Browse Menu", to: "/menu" },
                  { label: "View Pricing", to: "/pricing" },
                  { label: "Track My Order", to: "/track" },
                  { label: "My Orders", to: "/my-orders" },
                  { label: "Rider Dashboard", to: "/rider/dashboard" },
                  { label: "Admin Section", to: "/admin/dashboard" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="hover:text-white transition-colors flex items-center gap-1.5 group">
                      <span className="w-1 h-1 rounded-full bg-[#E85D1A] opacity-0 group-hover:opacity-100 transition-opacity" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="font-bold text-xs uppercase tracking-widest text-[#E85D1A]">Contact Us</h4>
              <div className="space-y-3">
                {[
                  { icon: Phone, text: "+234 (0) 123 456 7890" },
                  { icon: Mail, text: "support@zeplynkeats.com" },
                  { icon: MapPin, text: "Kaduna, Kaduna State, Nigeria" },
                  { icon: Clock, text: "Open Daily: 8:00 AM – 10:00 PM" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.text} className="flex items-center gap-3 text-sm text-gray-400">
                      <Icon className="w-4 h-4 text-[#E85D1A] shrink-0" />
                      {item.text}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">© 2025 Zeplynk Eats. All rights reserved.</p>
            <p className="text-xs text-gray-600">Built with ❤️ for Kaduna's food lovers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
