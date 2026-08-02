import { Link, useLocation } from "react-router-dom";
import { Home, UtensilsCrossed, ShoppingCart, Search, User } from "lucide-react";
import { useCart } from "../hooks/useCart";

const NAV_ITEMS = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/menu", icon: UtensilsCrossed, label: "Menu" },
  { path: "/cart", icon: ShoppingCart, label: "Cart", showBadge: true },
  { path: "/track", icon: Search, label: "Track" },
  { path: "/my-orders", icon: User, label: "Account" },
];

export default function MobileNav() {
  const location = useLocation();
  const { cartItems } = useCart();
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  // Don't show on admin/rider pages
  const hide = ["/admin", "/rider"].some((p) => location.pathname.startsWith(p));
  if (hide) return null;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] safe-area-inset-bottom">
      <div className="flex items-stretch h-16">
        {NAV_ITEMS.map(({ path, icon: Icon, label, showBadge }) => {
          const isActive =
            path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(path);

          return (
            <Link
              key={path}
              to={path}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 relative transition-all duration-200 ${
                isActive ? "text-orange-500" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <div
                className={`relative transition-transform duration-200 ${isActive ? "scale-110" : ""}`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                {showBadge && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[9px] font-black rounded-full w-3.5 h-3.5 flex items-center justify-center leading-none shadow-sm">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-semibold leading-none transition-all ${
                  isActive ? "text-orange-500" : "text-gray-400"
                }`}
              >
                {label}
              </span>
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-orange-500 rounded-b-full" />
              )}
            </Link>
          );
        })}
      </div>
      {/* Safe area padding for notch phones */}
      <div className="h-safe-bottom" />
    </nav>
  );
}
