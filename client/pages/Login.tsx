import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { DEMO_CREDENTIALS, useAuth } from "../hooks/useAuth";
import {
  Mail,
  Lock,
  ShieldAlert,
  Bike,
  ShoppingBag,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  ChevronRight,
} from "lucide-react";

type Role = "customer" | "admin" | "rider";

const ROLE_CONFIG = {
  customer: {
    label: "Customer",
    icon: ShoppingBag,
    gradient: "from-orange-500 to-amber-500",
    ring: "ring-orange-400",
    bg: "bg-orange-50",
    text: "text-orange-600",
    border: "border-orange-200",
  },
  admin: {
    label: "Admin",
    icon: ShieldAlert,
    gradient: "from-purple-600 to-indigo-600",
    ring: "ring-purple-400",
    bg: "bg-purple-50",
    text: "text-purple-600",
    border: "border-purple-200",
  },
  rider: {
    label: "Rider",
    icon: Bike,
    gradient: "from-blue-500 to-cyan-500",
    ring: "ring-blue-400",
    bg: "bg-blue-50",
    text: "text-blue-600",
    border: "border-blue-200",
  },
} as const;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const [role, setRole] = useState<Role>("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const cfg = ROLE_CONFIG[role];

  const fillDemoCredentials = (selectedRole: Role) => {
    setRole(selectedRole);
    const demo = DEMO_CREDENTIALS[selectedRole];
    setEmail(demo.email);
    setPassword(demo.password);
    setPin(selectedRole === "admin" ? "1234" : selectedRole === "rider" ? "5678" : "");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    await new Promise((r) => setTimeout(r, 400));

    const result = login(email, password, role, role !== "customer" ? pin : undefined);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || "Something went wrong.");
      return;
    }

    if (role === "admin") navigate("/admin/dashboard");
    else if (role === "rider") navigate("/rider/dashboard");
    else navigate(redirectTo);
  };

  const inputBase =
    "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white transition-all focus:outline-none focus:ring-2 focus:ring-orange-400 placeholder:text-gray-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-200 group-hover:shadow-orange-300 transition-shadow">
              Z
            </div>
            <span className="text-2xl font-black text-gray-900 tracking-tight">
              Zeplynk<span className="text-orange-500"> Eats</span>
            </span>
          </Link>
          <p className="text-gray-500 text-sm mt-3">Welcome back! Sign in to continue</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Role Selector */}
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 text-center">
              Signing in as
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(["customer", "admin", "rider"] as Role[]).map((r) => {
                const c = ROLE_CONFIG[r];
                const Icon = c.icon;
                const isActive = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => { setRole(r); setPin(""); setError(""); }}
                    className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl border-2 text-sm font-bold transition-all ${
                      isActive
                        ? `${c.border} ${c.bg} ${c.text} shadow-sm`
                        : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500">Demo credentials</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["customer", "admin", "rider"] as Role[]).map((demoRole) => (
                  <button
                    key={demoRole}
                    type="button"
                    onClick={() => fillDemoCredentials(demoRole)}
                    className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-orange-300 hover:text-orange-600"
                  >
                    Use {ROLE_CONFIG[demoRole].label}
                  </button>
                ))}
              </div>
            </div>
            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className={`${inputBase} pl-10`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputBase} pl-10 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Secret PIN — admin / rider */}
            {role !== "customer" && (
              <div className={`rounded-2xl p-4 ${cfg.bg} border ${cfg.border}`}>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${cfg.text}`}>
                  <KeyRound className="inline w-3.5 h-3.5 mr-1" />
                  {role === "admin" ? "Admin Secret PIN" : "Rider Secret PIN"}
                </label>
                <input
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder={role === "admin" ? "Admin PIN" : "Rider PIN"}
                  className={`w-full px-4 py-3 border ${cfg.border} rounded-xl text-sm bg-white focus:outline-none focus:ring-2 ${cfg.ring} font-mono placeholder:text-gray-400`}
                />
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-medium">
                <span className="text-red-500 mt-0.5 shrink-0">⚠</span>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-gradient-to-r ${cfg.gradient} text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 mt-2`}
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In as {cfg.label}
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500 pt-1">
              Don't have an account?{" "}
              <Link to="/signup" className="text-orange-500 font-bold hover:underline">
                Sign Up <ChevronRight className="inline w-3.5 h-3.5" />
              </Link>
            </p>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Forgot your password?{" "}
          <span className="text-gray-500 font-semibold">Contact support</span>
        </p>
      </div>
    </div>
  );
}
