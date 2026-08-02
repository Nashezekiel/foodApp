import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Menu,
  X,
  Bike,
  Tag,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

export default function Navbar() {
  const { cartItems } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => { setShowDropdown(false); }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate("/");
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const isHome = location.pathname === "/";

  return (
    <>
      <header className={`sticky top-0 z-50 transition-colors duration-200 ${
        isHome
          ? "bg-[#141414]/95 border-b border-white/10 text-white backdrop-blur-md"
          : "bg-white/95 border-b border-gray-100 text-gray-900 backdrop-blur-md shadow-sm"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-9 h-9 rounded-xl bg-[#E85D1A] flex items-center justify-center text-white font-black text-base shadow-md shadow-[#E85D1A]/30 group-hover:scale-105 transition-transform">
                Z
              </div>
              <span className={`text-lg font-black tracking-tight hidden xs:block ${isHome ? "text-white" : "text-gray-900"}`}>
                Zeplynk<span className="text-[#E85D1A]"> Eats</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-7">
              <Link
                to="/menu"
                className={`text-sm font-bold transition-colors ${
                  isActive("/menu")
                    ? "text-[#E85D1A]"
                    : isHome
                    ? "text-gray-300 hover:text-white"
                    : "text-gray-600 hover:text-[#E85D1A]"
                }`}
              >
                Menu
              </Link>
              <Link
                to="/pricing"
                className={`text-sm font-bold transition-colors flex items-center gap-1.5 ${
                  isActive("/pricing")
                    ? "text-[#E85D1A]"
                    : isHome
                    ? "text-gray-300 hover:text-white"
                    : "text-gray-600 hover:text-[#E85D1A]"
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                Pricing
              </Link>
              <Link
                to="/track"
                className={`text-sm font-bold transition-colors ${
                  isActive("/track")
                    ? "text-[#E85D1A]"
                    : isHome
                    ? "text-gray-300 hover:text-white"
                    : "text-gray-600 hover:text-[#E85D1A]"
                }`}
              >
                Track Order
              </Link>
              {user?.role === "customer" && (
                <Link
                  to="/my-orders"
                  className={`text-sm font-bold transition-colors ${
                    isActive("/my-orders")
                      ? "text-[#E85D1A]"
                      : isHome
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-[#E85D1A]"
                  }`}
                >
                  My Orders
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/admin/dashboard"
                  className="text-sm font-bold flex items-center gap-1.5 text-purple-400 hover:text-purple-300 transition-colors"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Admin
                </Link>
              )}
              {user?.role === "rider" && (
                <Link
                  to="/rider/dashboard"
                  className="text-sm font-bold flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <Bike className="w-4 h-4" />
                  Rider
                </Link>
              )}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5">
              {/* Cart */}
              <Link to="/cart">
                <button className={`relative flex items-center gap-1.5 h-9 px-4 rounded-full border text-sm font-bold transition-all ${
                  isHome
                    ? "border-white/20 text-white hover:bg-white/10"
                    : "border-gray-200 text-gray-700 hover:border-[#E85D1A] hover:text-[#E85D1A] bg-white"
                }`}>
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">Cart</span>
                  {cartCount > 0 && (
                    <span className="bg-[#E85D1A] text-white text-[10px] font-black rounded-full px-1.5 py-0.5 leading-none shadow-sm">
                      {cartCount}
                    </span>
                  )}
                </button>
              </Link>

              {/* Auth */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-1.5 h-9 px-4 rounded-full border border-[#E85D1A]/40 bg-[#E85D1A]/10 text-[#E85D1A] hover:bg-[#E85D1A]/20 transition-all text-sm font-bold"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[90px] truncate hidden sm:block">{user.name}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-[#1F1F1F] text-white rounded-2xl border border-white/10 shadow-2xl py-2 z-20 overflow-hidden">
                        {/* User Info */}
                        <div className="px-4 py-3 bg-[#2A2A2A] border-b border-white/10">
                          <p className="font-black text-sm truncate">{user.name}</p>
                          <p className="text-[11px] text-gray-400 mt-0.5 capitalize">
                            {user.role} · {user.email}
                          </p>
                        </div>

                        {user.role === "admin" && (
                          <Link
                            to="/admin/dashboard"
                            onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-purple-400 hover:bg-white/5 font-bold text-sm transition-colors"
                          >
                            <ShieldAlert className="w-4 h-4" />
                            Admin Console
                          </Link>
                        )}
                        {user.role === "rider" && (
                          <Link
                            to="/rider/dashboard"
                            onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-blue-400 hover:bg-white/5 font-bold text-sm transition-colors"
                          >
                            <Bike className="w-4 h-4" />
                            Rider Console
                          </Link>
                        )}
                        <Link
                          to="/menu"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-gray-300 hover:bg-white/5 text-sm transition-colors"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          Order Meals
                        </Link>
                        {user.role === "customer" && (
                          <Link
                            to="/my-orders"
                            onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-gray-300 hover:bg-white/5 text-sm transition-colors font-semibold"
                          >
                            <User className="w-4 h-4" />
                            My Orders
                          </Link>
                        )}
                        <div className="border-t border-white/10 mt-1 pt-1">
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-red-400 hover:bg-white/5 font-semibold text-sm transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            Log Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/login">
                    <button className={`flex items-center gap-1.5 h-9 px-4 rounded-full border text-sm font-bold transition-all ${
                      isHome
                        ? "border-white/20 text-white hover:bg-white/10"
                        : "border-gray-200 text-gray-700 hover:border-[#E85D1A] hover:text-[#E85D1A]"
                    }`}>
                      <LogIn className="w-4 h-4" />
                      Login
                    </button>
                  </Link>
                  <Link to="/signup">
                    <button className="flex items-center gap-1.5 h-9 px-5 rounded-full bg-[#E85D1A] hover:bg-[#C44B10] text-white text-sm font-bold shadow-md shadow-[#E85D1A]/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
                      <UserPlus className="w-4 h-4" />
                      Sign Up
                    </button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                className={`md:hidden h-9 w-9 flex items-center justify-center rounded-full border transition-colors ${
                  isHome ? "border-white/20 text-white" : "border-gray-200 text-gray-700"
                }`}
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className={`md:hidden border-t py-4 pb-5 space-y-1 ${
              isHome ? "border-white/10 bg-[#141414] text-white" : "border-gray-100 bg-white text-gray-900"
            }`}>
              <Link
                to="/menu"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-white/10"
              >
                Browse Menu
              </Link>
              <Link
                to="/pricing"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-white/10"
              >
                <Tag className="w-4 h-4" />
                View Pricing
              </Link>
              <Link
                to="/track"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-white/10"
              >
                Track Order
              </Link>
              {user?.role === "admin" && (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-purple-400 hover:bg-white/10"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Admin Section
                </Link>
              )}
              {user?.role === "rider" && (
                <Link
                  to="/rider/dashboard"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-blue-400 hover:bg-white/10"
                >
                  <Bike className="w-4 h-4" />
                  Rider Console
                </Link>
              )}
              {user?.role === "customer" && (
                <Link
                  to="/my-orders"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-white/10"
                >
                  My Orders
                </Link>
              )}
              {!user && (
                <div className="px-4 pt-3 flex flex-col gap-2">
                  <Link to="/login">
                    <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-white/20 text-sm font-bold">
                      <LogIn className="w-4 h-4" />
                      Log In
                    </button>
                  </Link>
                  <Link to="/signup">
                    <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#E85D1A] text-white font-bold text-sm shadow-md shadow-[#E85D1A]/30">
                      <UserPlus className="w-4 h-4" />
                      Create Account
                    </button>
                  </Link>
                </div>
              )}
              {user && (
                <div className="px-4 pt-3 border-t border-white/10 mt-2">
                  <p className="text-xs opacity-60 mb-2">Signed in as <strong className="opacity-100">{user.name}</strong></p>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red-400/40 text-red-400 font-bold text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
