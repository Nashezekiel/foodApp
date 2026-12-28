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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => { setShowDropdown(false); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate("/");
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const isAdmin = location.pathname.startsWith("/admin");
  const isRider = location.pathname.startsWith("/rider");
  if (isAdmin || isRider) return null;

  return (
    <>
      {/* ─── Floating Pill Navbar ─── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-3 sm:px-4 transition-all duration-300 ${
          scrolled ? "pt-2" : "pt-3"
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div
            className={`pill-nav flex items-center justify-between px-4 sm:px-5 h-14 transition-all duration-300 ${
              scrolled ? "shadow-lg" : ""
            }`}
          >
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-8 h-8 rounded-xl bg-[#E85D1A] flex items-center justify-center text-white font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
                Z
              </div>
              <span className="text-base font-black tracking-tight text-[#111] hidden xs:block">
                Zeplynk<span className="text-[#E85D1A]"> Eats</span>
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {[
                { to: "/menu", label: "Menu" },
                { to: "/track", label: "Track Order" },
              ].map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    isActive(to)
                      ? "bg-[#E85D1A] text-white"
                      : "text-[#555] hover:bg-black/5 hover:text-[#111]"
                  }`}
                >
                  {label}
                </Link>
              ))}
              <Link
                to="/pricing"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  isActive("/pricing")
                    ? "bg-[#E85D1A] text-white"
                    : "text-[#555] hover:bg-black/5 hover:text-[#111]"
                }`}
              >
                <Tag className="w-3 h-3" />
                Pricing
              </Link>
              {user?.role === "customer" && (
                <Link
                  to="/my-orders"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    isActive("/my-orders")
                      ? "bg-[#E85D1A] text-white"
                      : "text-[#555] hover:bg-black/5 hover:text-[#111]"
                  }`}
                >
                  My Orders
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-purple-600 hover:bg-purple-50 transition-all"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}
              {user?.role === "rider" && (
                <Link
                  to="/rider/dashboard"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-all"
                >
                  <Bike className="w-3.5 h-3.5" />
                  Rider
                </Link>
              )}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <Link to="/cart">
                <button className="relative flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#111] text-white text-sm font-bold hover:bg-[#333] transition-all">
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
                    className="flex items-center gap-1.5 h-9 px-4 rounded-full border-2 border-[#E85D1A]/30 text-[#E85D1A] hover:bg-[#E85D1A]/10 transition-all text-sm font-bold"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[90px] truncate hidden sm:block">{user.name}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-white text-[#111] rounded-2xl border-2 border-black/10 shadow-2xl py-2 z-20 overflow-hidden">
                        <div className="px-4 py-3 bg-[#FAF7EE] border-b border-black/8">
                          <p className="font-black text-sm truncate">{user.name}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5 capitalize">
                            {user.role} · {user.email}
                          </p>
                        </div>
                        {user.role === "admin" && (
                          <Link to="/admin/dashboard" onClick={() => setShowDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-purple-600 hover:bg-purple-50 font-bold text-sm transition-colors">
                            <ShieldAlert className="w-4 h-4" /> Admin Console
                          </Link>
                        )}
                        {user.role === "rider" && (
                          <Link to="/rider/dashboard" onClick={() => setShowDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-blue-600 hover:bg-blue-50 font-bold text-sm transition-colors">
                            <Bike className="w-4 h-4" /> Rider Console
                          </Link>
                        )}
                        <Link to="/menu" onClick={() => setShowDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-[#555] hover:bg-[#FAF7EE] text-sm transition-colors font-medium">
                          <ShoppingCart className="w-4 h-4" /> Order Meals
                        </Link>
                        {user.role === "customer" && (
                          <Link to="/my-orders" onClick={() => setShowDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-[#555] hover:bg-[#FAF7EE] text-sm transition-colors font-medium">
                            <User className="w-4 h-4" /> My Orders
                          </Link>
                        )}
                        <div className="border-t border-black/8 mt-1 pt-1">
                          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-red-500 hover:bg-red-50 font-semibold text-sm transition-colors">
                            <LogOut className="w-4 h-4" /> Log Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/login">
                    <button className="flex items-center gap-1.5 h-9 px-4 rounded-full border border-black/15 text-sm font-bold text-[#555] hover:bg-black/5 hover:text-[#111] transition-all">
                      <LogIn className="w-4 h-4" />
                      Login
                    </button>
                  </Link>
                  <Link to="/signup">
                    <button className="flex items-center gap-1.5 h-9 px-5 rounded-full bg-[#E85D1A] hover:bg-[#C44B10] text-white text-sm font-bold shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]">
                      <UserPlus className="w-4 h-4" />
                      Sign Up
                    </button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                className="md:hidden h-9 w-9 flex items-center justify-center rounded-full bg-black/5 text-[#333] hover:bg-black/10 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="md:hidden mt-2 bg-white rounded-3xl border-2 border-black/10 shadow-2xl py-4 px-3 space-y-1">
              <Link
                to="/menu"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-[#111] hover:bg-[#FAF7EE] transition-colors"
              >
                Browse Menu
              </Link>
              <Link
                to="/pricing"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-[#111] hover:bg-[#FAF7EE] transition-colors"
              >
                <Tag className="w-4 h-4" /> View Pricing
              </Link>
              <Link
                to="/track"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-[#111] hover:bg-[#FAF7EE] transition-colors"
              >
                Track Order
              </Link>
              {user?.role === "admin" && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  <ShieldAlert className="w-4 h-4" /> Admin Section
                </Link>
              )}
              {user?.role === "rider" && (
                <Link
                  to="/rider/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <Bike className="w-4 h-4" /> Rider Console
                </Link>
              )}
              {user?.role === "customer" && (
                <Link
                  to="/my-orders"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-[#111] hover:bg-[#FAF7EE] transition-colors"
                >
                  My Orders
                </Link>
              )}
              {!user && (
                <div className="px-1 pt-3 flex flex-col gap-2 border-t border-black/8 mt-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <button className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-black/15 text-sm font-bold text-[#333] hover:bg-black/5 transition-colors">
                      <LogIn className="w-4 h-4" /> Log In
                    </button>
                  </Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)}>
                    <button className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#E85D1A] text-white font-bold text-sm hover:bg-[#C44B10] transition-colors">
                      <UserPlus className="w-4 h-4" /> Create Account
                    </button>
                  </Link>
                </div>
              )}
              {user && (
                <div className="px-1 pt-3 border-t border-black/8 mt-2">
                  <p className="text-xs text-gray-500 mb-2 px-3">
                    Signed in as <strong className="text-[#111]">{user.name}</strong>
                  </p>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-red-200 text-red-500 font-bold text-sm hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Log Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Spacer so content doesn't hide behind fixed navbar */}
      <div className="h-[4.5rem]" />
    </>
  );
}
