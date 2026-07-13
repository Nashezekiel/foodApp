import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShoppingCart, User, LogOut, ChevronDown, ShieldAlert, KeyRound, Menu, X, Bike } from "lucide-react";
import { useCart } from "../hooks/useCart";

interface SessionUser {
  name: string;
  role: "customer" | "admin" | "rider";
}

export default function Navbar() {
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasRegistered, setHasRegistered] = useState(false);

  // Auth form state
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "admin" | "rider">("customer");

  useEffect(() => {
    const saved = localStorage.getItem("zeplynk_user");
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    const registered = localStorage.getItem("zeplynk_user_registered") === "true";
    setHasRegistered(registered);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sessionName = isLogin
      ? role === "admin" ? "Admin Owner" : role === "rider" ? "Rider Agent" : "Jane Doe"
      : name;
    const sessionUser: SessionUser = { name: sessionName || "Guest", role };
    localStorage.setItem("zeplynk_user", JSON.stringify(sessionUser));
    localStorage.setItem("zeplynk_user_registered", "true");
    setHasRegistered(true);
    setUser(sessionUser);
    setShowAuthModal(false);
    setName(""); setEmail(""); setPassword("");
    if (role === "admin") navigate("/admin/dashboard");
    else if (role === "rider") navigate("/rider/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("zeplynk_user");
    setUser(null);
    setShowDropdown(false);
    navigate("/");
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-base shadow-md shadow-orange-200 group-hover:shadow-orange-300 transition-shadow">
                Z
              </div>
              <span className="text-lg font-black text-gray-900 tracking-tight hidden xs:block">
                Zeplynk<span className="text-orange-500"> Eats</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/menu" className={`text-sm font-semibold transition-colors ${isActive("/menu") ? "text-orange-500" : "text-gray-600 hover:text-orange-500"}`}>
                Menu
              </Link>
              {user?.role === "admin" && (
                <Link to="/admin/dashboard" className={`text-sm font-bold flex items-center gap-1.5 transition-colors ${isActive("/admin/dashboard") ? "text-purple-600" : "text-gray-600 hover:text-purple-600"}`}>
                  <ShieldAlert className="w-4 h-4" />
                  Admin Section
                </Link>
              )}
              {user?.role === "rider" && (
                <Link to="/rider/dashboard" className={`text-sm font-bold flex items-center gap-1.5 transition-colors ${isActive("/rider/dashboard") ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}>
                  <Bike className="w-4 h-4" />
                  Rider Console
                </Link>
              )}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <Link to="/cart">
                <button className="relative flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-gray-200 text-gray-700 hover:border-orange-300 hover:text-orange-500 transition-all text-sm font-semibold bg-white hover:bg-orange-50">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">Cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center leading-none shadow-sm">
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
                    className="flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-all text-sm font-bold"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[90px] truncate hidden sm:block">{user.name}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-orange-400 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                      <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-gray-150 shadow-xl py-1.5 z-20 overflow-hidden">
                        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                          <p className="font-bold text-gray-900 text-sm">{user.name}</p>
                          <p className="text-[10px] text-gray-400 capitalize mt-0.5">Logged in as {user.role}</p>
                        </div>
                        {user.role === "admin" && (
                          <Link to="/admin/dashboard" onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-purple-700 hover:bg-purple-50 font-bold text-sm transition-colors">
                            <ShieldAlert className="w-4 h-4" />
                            Admin Console
                          </Link>
                        )}
                        {user.role === "rider" && (
                          <Link to="/rider/dashboard" onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-blue-700 hover:bg-blue-50 font-bold text-sm transition-colors">
                            <Bike className="w-4 h-4" />
                            Rider Console
                          </Link>
                        )}
                        <Link to="/menu" onClick={() => setShowDropdown(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-gray-50 text-sm transition-colors">
                          <ShoppingCart className="w-4 h-4" />
                          Order Meals
                        </Link>
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-red-650 hover:bg-red-50 font-semibold text-sm transition-colors">
                            <LogOut className="w-4 h-4" />
                            Log Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Button
                  onClick={() => { setIsLogin(hasRegistered); setShowAuthModal(true); }}
                  className="h-9 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs sm:text-sm font-bold rounded-lg shadow-sm shadow-orange-200"
                >
                  {hasRegistered ? "Welcome Back" : "Create Account"}
                </Button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                className="md:hidden h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="md:hidden border-t border-gray-100 py-4 pb-5 space-y-1 bg-white">
              <Link to="/menu" className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isActive("/menu") ? "bg-orange-50 text-orange-600" : "text-gray-700 hover:bg-gray-50"}`}>
                Browse Menu
              </Link>
              {user?.role === "admin" && (
                <Link to="/admin/dashboard" className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-purple-700 hover:bg-purple-50 transition-colors">
                  <ShieldAlert className="w-4 h-4" />
                  Admin Section
                </Link>
              )}
              {user?.role === "rider" && (
                <Link to="/rider/dashboard" className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors">
                  <Bike className="w-4 h-4" />
                  Rider Console
                </Link>
              )}
              {!user && (
                <div className="px-4 pt-2">
                  <Button
                    onClick={() => { setIsLogin(hasRegistered); setShowAuthModal(true); setMobileOpen(false); }}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-sm py-5 rounded-xl"
                  >
                    {hasRegistered ? "Welcome Back" : "Create Account"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-gray-100 overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 pt-6 pb-4 border-b border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-gray-900">
                    {isLogin ? "Welcome back 👋" : "Create Account 🚀"}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isLogin ? "Log into your existing account" : "Join Zeplynk Eats as a new user"}
                  </p>
                </div>
                <button onClick={() => setShowAuthModal(false)} className="text-gray-400 hover:text-gray-600 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Full Name</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all bg-gray-50 focus:bg-white" />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all bg-gray-50 focus:bg-white" />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all bg-gray-50 focus:bg-white" />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Access Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { val: "customer" as const, label: "Customer", emoji: "🛒" },
                    { val: "admin" as const, label: "Admin", emoji: "🛡️" },
                    { val: "rider" as const, label: "Rider", emoji: "🏍️" },
                  ]).map(p => (
                    <button key={p.val} type="button" onClick={() => setRole(p.val)}
                      className={`py-2.5 rounded-xl font-bold text-xs text-center border-2 transition-all flex flex-col items-center gap-0.5 ${role === p.val ? "border-orange-500 bg-orange-50 text-orange-700 shadow-sm" : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"}`}>
                      <span className="text-lg">{p.emoji}</span>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-orange-100 mt-2">
                <KeyRound className="w-4 h-4" />
                {isLogin ? "Sign In" : "Create Account"}
              </Button>

              <div className="text-center pt-1">
                <button type="button" onClick={() => setIsLogin(!isLogin)}
                  className="text-xs text-orange-500 font-bold hover:underline">
                  {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
