import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  ShoppingBag,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

type Role = "customer";

const ROLE_CONFIG = {
  customer: {
    label: "Customer",
    icon: ShoppingBag,
    color: "orange",
    gradient: "from-orange-500 to-amber-500",
    ring: "ring-orange-400",
    bg: "bg-orange-50",
    text: "text-orange-600",
    border: "border-orange-200",
    badge: "bg-orange-100 text-orange-700",
  },
} as const;

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const cfg = ROLE_CONFIG[role];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    const result = await signup({
      name,
      email,
      phone,
      address,
      role,
      password,
    });

    setIsLoading(false);

    if (!result.success) {
      setError(result.error || "Something went wrong. Please try again.");
      return;
    }

    if (result.confirmationRequired) {
      setSuccessMessage("Check your email to confirm your account, then sign in.");
      return;
    }
    navigate("/");
  };

  const inputBase =
    "w-full px-4 py-3 border rounded-xl text-sm bg-gray-50 focus:bg-white transition-all focus:outline-none focus:ring-2 placeholder:text-gray-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/30 py-8 px-4">
      <div className="w-full max-w-lg mx-auto">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-200 group-hover:shadow-orange-300 transition-shadow">
              J
            </div>
            <span className="text-2xl font-black text-gray-900 tracking-tight">
              Joaquin<span className="text-brand-orange"> Bakery</span>
            </span>
          </Link>
          <p className="text-gray-500 text-sm mt-3">Create your account and start ordering</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Role Selector */}
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 text-center">
              I am signing up as
            </p>
            <div className="grid grid-cols-1 max-w-[180px] mx-auto gap-2">
              {(["customer"] as Role[]).map((r) => {
                const c = ROLE_CONFIG[r];
                const Icon = c.icon;
                const isActive = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => { setRole(r); setError(""); setSuccessMessage(""); }}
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className={`${inputBase} pl-10 focus:ring-${cfg.color}-400 border-gray-200`}
                />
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
                  className={`${inputBase} pl-10 border-gray-200`}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className={`${inputBase} pl-10 border-gray-200`}
                />
              </div>
            </div>

            {/* Address — customers only */}
            {role === "customer" && (
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  Delivery Address <span className="text-gray-400 font-normal normal-case">(optional)</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Main Street, Lagos"
                    className={`${inputBase} pl-10 border-gray-200`}
                  />
                </div>
              </div>
            )}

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
                  placeholder="Min. 6 characters"
                  className={`${inputBase} pl-10 pr-10 border-gray-200`}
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

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={`${inputBase} pl-10 border-gray-200`}
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-medium">
                <span className="text-red-500 mt-0.5 shrink-0">⚠</span>
                {error}
              </div>
            )}
            {successMessage && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm font-medium text-green-800">
                {successMessage}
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
                  Create {cfg.label} Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500 pt-1">
              Already have an account?{" "}
              <Link to="/login" className="text-orange-500 font-bold hover:underline">
                Sign In <ChevronRight className="inline w-3.5 h-3.5" />
              </Link>
            </p>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          By signing up, you agree to our{" "}
          <span className="text-gray-500 font-semibold">Terms of Service</span> &{" "}
          <span className="text-gray-500 font-semibold">Privacy Policy</span>
        </p>
      </div>
    </div>
  );
}
