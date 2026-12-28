import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ChevronRight,
} from "lucide-react";
import { getPostLoginPath } from "../lib/authRouting";

export default function Login() {
  const { login, user, isLoading: authLoading, configurationError } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(getPostLoginPath(user.role, redirectTo), { replace: true });
    }
  }, [authLoading, navigate, redirectTo, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const result = await login(email, password);
    setIsLoading(false);

    if (result.success === false) {
      setError(result.error || "Something went wrong.");
      return;
    }

    navigate(getPostLoginPath(result.user.role, redirectTo), { replace: true });
  };

  const inputBase =
    "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white transition-all focus:outline-none focus:ring-2 focus:ring-orange-400 placeholder:text-gray-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/30 py-8 px-4">
      <div className="w-full max-w-md mx-auto">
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
          <p className="text-gray-500 text-sm mt-3">
            Sign in to continue. We&apos;ll take you to the right place.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

            {/* Error */}
            {(error || configurationError) && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-medium">
                <span className="text-red-500 mt-0.5 shrink-0">⚠</span>
                {error || configurationError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || authLoading}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 mt-2"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500 pt-1">
              New to Joaquin Bakery?{" "}
              <Link to="/signup" className="text-orange-500 font-bold hover:underline">
                Create a customer account <ChevronRight className="inline w-3.5 h-3.5" />
              </Link>
            </p>
          </form>
        </div>

        <p className="mt-5 text-center text-xs leading-relaxed text-gray-500">
          Customers, administrators, and riders all use this sign-in. Your account
          access determines which workspace opens.
        </p>

        <p className="text-center text-xs text-gray-400 mt-6">
          Forgot your password?{" "}
          <span className="text-gray-500 font-semibold">Contact support</span>
        </p>
      </div>
    </div>
  );
}
