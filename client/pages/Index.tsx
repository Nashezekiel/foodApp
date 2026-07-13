import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Clock, Utensils, ShieldCheck, ArrowRight, Compass } from "lucide-react";
import Navbar from "../components/Navbar";

export default function Index() {
  const featuredMeals = [
    {
      id: 1,
      name: "Jollof Rice & Chicken",
      category: "Rice Dishes",
      price: 2500,
      rating: 4.8,
      reviews: 124,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    },
    {
      id: 2,
      name: "Egusi Soup with Fufu",
      category: "Soups",
      price: 2000,
      rating: 4.9,
      reviews: 98,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    },
    {
      id: 3,
      name: "Suya & Rice",
      category: "Proteins",
      price: 3000,
      rating: 4.7,
      reviews: 156,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    },
    {
      id: 4,
      name: "Pepper Soup",
      category: "Soups",
      price: 1800,
      rating: 4.6,
      reviews: 87,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans antialiased text-gray-800">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:py-24 lg:py-32 bg-white border-b border-gray-100">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50/60 via-transparent to-amber-50/30 -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-orange-650 font-bold text-xs uppercase tracking-wider mx-auto lg:mx-0">
                <Compass className="w-3.5 h-3.5 animate-spin" />
                Kaduna's Kitchen Favorite
              </div>
              
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-gray-900 leading-[1.1] tracking-tight">
                Authentic Nigerian Food, <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600">Delivered Fast.</span>
              </h2>
              
              <p className="text-sm sm:text-lg text-gray-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Experience premium authentic Nigerian delicacies cooked by seasoned local chefs. Track your dispatch rider live on a Leaflet map with instant bank receipt confirmations.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link to="/menu" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md font-bold py-6 text-sm flex items-center justify-center gap-2 rounded-xl transition-all hover:-translate-y-0.5">
                    Explore Our Menu
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/menu" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full font-semibold border-gray-300 py-6 text-sm rounded-xl hover:bg-gray-50 transition-all">
                    View Pricing
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Interactive Hero Image */}
            <div className="lg:col-span-6 relative h-64 sm:h-[420px] max-w-lg mx-auto w-full lg:max-w-none">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-200 to-amber-100 rounded-3xl transform -rotate-3 shadow-sm" />
              <div className="absolute inset-0 bg-white rounded-3xl transform rotate-1 shadow-md overflow-hidden border border-gray-100">
                <img
                  src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&h=700&fit=crop"
                  alt="Traditional Spicy Jollof Rice & Plantains"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              </div>
              {/* Floating Overlays */}
              <div className="absolute -bottom-4 -left-4 bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3 animate-bounce">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 font-bold">
                  🏍️
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900">Map GPS Tracking</p>
                  <p className="text-[10px] text-gray-500">Live dispatch tracking</p>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900">Manual Verification</p>
                  <p className="text-[10px] text-gray-500">Immediate approval</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Platform Excellence</h2>
            <p className="text-xs sm:text-sm text-gray-655 mt-2">Engineered to bring quality food straight to you, risk-free</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center mb-4">
                <Utensils className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">Authentic Recipes</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Prepared by experienced local chefs using authentic ingredients, traditional swallowing flours, and fresh spices.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">Leaflet Live Routing</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Watch the delivery couriers move in real-time as they fetch your meal and head to your exact coordinate address drop.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">Fast Verification</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Upload your bank receipt image at checkout. Our back-office monitors immediately confirm and release dispatch codes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Meals */}
      <section className="py-16 sm:py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8 sm:mb-12">
            <div>
              <h2 className="text-2xl sm:text-4xl font-black text-gray-900">Featured Meals</h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">Our most loved dishes, ready for checkout</p>
            </div>
            <Link to="/menu" className="hidden sm:block">
              <Button variant="outline" className="border-gray-300 font-semibold rounded-xl text-xs sm:text-sm">
                View Full Menu →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredMeals.map((meal) => (
              <div key={meal.id} className="bg-white rounded-2xl overflow-hidden border border-gray-150 hover:shadow-xl hover:border-orange-200 transition-all duration-300 group flex flex-col h-full shadow-sm">
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img
                    src={meal.image}
                    alt={meal.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl text-xs font-bold text-orange-600 shadow-md border border-orange-50">
                    ₦{meal.price.toLocaleString()}
                  </div>
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-orange-500 font-bold uppercase tracking-wider">{meal.category}</span>
                    <h3 className="font-extrabold text-gray-900 text-sm sm:text-base mt-1 mb-2 line-clamp-2">{meal.name}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 pt-2 border-t border-gray-50 flex-shrink-0">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs sm:text-sm font-bold text-gray-900">{meal.rating}</span>
                    <span className="text-[11px] text-gray-400 font-medium">({meal.reviews} reviews)</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center sm:hidden">
            <Link to="/menu">
              <Button className="w-full bg-orange-500 hover:bg-orange-600 font-bold py-5 rounded-xl text-xs">
                Explore Entire Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-500 to-amber-500 py-16 sm:py-20 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0))]" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight">Hungry? Treat Yourself Now</h2>
          <p className="text-sm sm:text-lg text-orange-50 max-w-lg mx-auto">
            Order authentic meals, pairing options, drinks, and snacks. Submit your checkout and trace rider deliveries live.
          </p>
          <Link to="/menu" className="inline-block pt-2">
            <Button size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-gray-50 font-bold rounded-xl shadow-lg px-8 py-6 text-sm sm:text-base">
              Browse Menu & Order
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8 border-t border-gray-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center font-bold text-sm">
                  Z
                </div>
                <h3 className="text-lg font-bold text-white">Zeplynk Eats</h3>
              </div>
              <p className="text-xs sm:text-sm text-gray-400 max-w-sm leading-relaxed">
                Simplifying premium local food delivery in Kaduna with manual bank payment processing capabilities and real-time live routing maps.
              </p>
            </div>
            
            <div className="md:col-span-3 space-y-4">
              <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wider text-orange-500">Quick Links</h4>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-400">
                <li><Link to="/menu" className="hover:text-white transition-colors">Browse Menu</Link></li>
                <li><Link to="/cart" className="hover:text-white transition-colors">View Cart</Link></li>
                <li><Link to="/rider/dashboard" className="hover:text-white transition-colors">Rider Dashboard</Link></li>
                <li><Link to="/admin/dashboard" className="hover:text-white text-orange-400 font-bold transition-colors">Admin Section</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wider text-orange-500">Contact Point</h4>
              <p className="text-xs sm:text-sm text-gray-400">📞 +234 (0) 123 456 7890</p>
              <p className="text-xs sm:text-sm text-gray-400">✉️ support@zeplynkeats.com</p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-xs text-gray-500">
            <p>&copy; 2024 Zeplynk Eats. Designed for maximum responsiveness.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
