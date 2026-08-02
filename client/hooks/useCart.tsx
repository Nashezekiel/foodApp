import React, { createContext, useContext, useState, useEffect } from "react";
import { Meal } from "@shared/api";

export interface CartItem {
  mealId: number;
  mealName: string;
  mealPrice: number;
  quantity: number;
  notes: string;
  image: string;
  category: string;
}

export interface AddressDetails {
  address: string;
  landmark: string;
  phone: string;
  customerName: string;
  latitude: number | null;
  longitude: number | null;
}

interface CartContextType {
  cartItems: CartItem[];
  addressDetails: AddressDetails;
  addToCart: (meal: Meal, quantity: number, notes?: string) => void;
  updateQuantity: (mealId: number, quantity: number) => void;
  updateNotes: (mealId: number, notes: string) => void;
  removeFromCart: (mealId: number) => void;
  clearCart: () => void;
  setAddressDetails: (details: AddressDetails) => void;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("zeplynk_cart_items");
    return saved ? JSON.parse(saved) : [];
  });

  const [addressDetails, setAddressDetailsState] = useState<AddressDetails>(() => {
    const saved = localStorage.getItem("zeplynk_address_details");
    return saved
      ? JSON.parse(saved)
      : { address: "", landmark: "", phone: "", customerName: "", latitude: null, longitude: null };
  });

  useEffect(() => {
    localStorage.setItem("zeplynk_cart_items", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem("zeplynk_address_details", JSON.stringify(addressDetails));
  }, [addressDetails]);

  const addToCart = (meal: Meal, quantity: number, notes: string = "") => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.mealId === meal.id);
      if (existing) {
        if (quantity <= 0) {
          return prev.filter((item) => item.mealId !== meal.id);
        }
        return prev.map((item) =>
          item.mealId === meal.id ? { ...item, quantity, notes: notes || item.notes } : item
        );
      }
      if (quantity <= 0) return prev;
      return [
        ...prev,
        {
          mealId: meal.id,
          mealName: meal.name,
          mealPrice: meal.price,
          quantity,
          notes,
          image: meal.image,
          category: meal.category,
        },
      ];
    });
  };

  const updateQuantity = (mealId: number, quantity: number) => {
    setCartItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.mealId !== mealId);
      }
      return prev.map((item) => (item.mealId === mealId ? { ...item, quantity } : item));
    });
  };

  const updateNotes = (mealId: number, notes: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.mealId === mealId ? { ...item, notes } : item))
    );
  };

  const removeFromCart = (mealId: number) => {
    setCartItems((prev) => prev.filter((item) => item.mealId !== mealId));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem("zeplynk_cart_items");
  };

  const setAddressDetails = (details: AddressDetails) => {
    setAddressDetailsState(details);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.mealPrice * item.quantity, 0);

  // Kaduna city coordinates (restaurant center at 10.5105, 7.4165)
  // Distance-based delivery fee: ₦250 base + ₦150 per km (approx 0.01 lat/lng degrees = ~1.1km)
  const calculateDeliveryFee = () => {
    if (subtotal === 0) return 0;
    if (addressDetails.latitude && addressDetails.longitude) {
      const restLat = 10.5105;
      const restLng = 7.4165;
      const dLat = addressDetails.latitude - restLat;
      const dLng = addressDetails.longitude - restLng;
      const distDegrees = Math.sqrt(dLat * dLat + dLng * dLng);
      const distKm = distDegrees * 111.32; // Approx conversion factor
      const fee = Math.round(250 + distKm * 150);
      // Cap delivery fee between ₦300 and ₦1500
      return Math.max(300, Math.min(1500, Math.round(fee / 50) * 50)); // Round to nearest ₦50
    }
    return 500; // Flat default fee if location is not detected
  };

  const deliveryFee = calculateDeliveryFee();
  const total = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addressDetails,
        addToCart,
        updateQuantity,
        updateNotes,
        removeFromCart,
        clearCart,
        setAddressDetails,
        subtotal,
        deliveryFee,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
