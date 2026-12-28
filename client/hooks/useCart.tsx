import React, { createContext, useContext, useState, useEffect } from "react";
import { Meal, RestaurantSettings } from "@shared/api";
import { apiFetch } from "../lib/api";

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
  deliveryError: string | null;
  orderingOpen: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("joaquin_bakery_cart_items");
    return saved ? JSON.parse(saved) : [];
  });

  const [addressDetails, setAddressDetailsState] = useState<AddressDetails>(() => {
    const saved = localStorage.getItem("zeplynk_address_details");
    return saved
      ? JSON.parse(saved)
      : { address: "", landmark: "", phone: "", customerName: "", latitude: null, longitude: null };
  });
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);

  useEffect(() => {
    apiFetch("/api/restaurant-settings")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load restaurant delivery settings.");
        setSettings(await response.json());
      })
      .catch((error) => console.error("Could not load bakery settings:", error));
  }, []);

  useEffect(() => {
    localStorage.setItem("joaquin_bakery_cart_items", JSON.stringify(cartItems));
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
    localStorage.removeItem("joaquin_bakery_cart_items");
  };

  const setAddressDetails = (details: AddressDetails) => {
    setAddressDetailsState(details);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.mealPrice * item.quantity, 0);

  const hasCoordinates =
    addressDetails.latitude !== null && addressDetails.longitude !== null;
  const distanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const radians = (value: number) => (value * Math.PI) / 180;
    const dLat = radians(lat2 - lat1);
    const dLng = radians(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(radians(lat1)) *
        Math.cos(radians(lat2)) *
        Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  const deliveryDistance = hasCoordinates && settings
    ? distanceKm(
        settings.restaurantLat,
        settings.restaurantLng,
        addressDetails.latitude!,
        addressDetails.longitude!
      )
    : null;
  const deliveryError =
    deliveryDistance !== null && settings && deliveryDistance > settings.deliveryRadiusKm
      ? `This address is outside the ${settings.deliveryRadiusKm} km delivery area.`
      : null;

  const calculateDeliveryFee = () => {
    if (subtotal === 0) return 0;
    if (settings && deliveryDistance !== null) {
      return Math.max(
        settings.deliveryMinFee,
        Math.min(
          settings.deliveryMaxFee,
          Math.round(settings.deliveryBaseFee + deliveryDistance * settings.deliveryPerKm)
        )
      );
    }
    if (settings) return Math.max(settings.deliveryMinFee, Math.min(settings.deliveryMaxFee, 500));
    if (hasCoordinates) {
      const distKm = Math.sqrt(
        (addressDetails.latitude! - 10.5105) ** 2 +
          (addressDetails.longitude! - 7.4165) ** 2
      ) * 111.32;
      return Math.max(300, Math.min(1500, Math.round((250 + distKm * 150) / 50) * 50));
    }
    return 500;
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
        deliveryError,
        orderingOpen: settings?.isAcceptingOrders ?? true,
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
