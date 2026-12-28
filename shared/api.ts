export type OrderStatus =
  | "pending_payment"
  | "pending_confirmation"
  | "payment_under_review"
  | "payment_confirmed"
  | "preparing"
  | "assigned_to_rider"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type StockStatus = "in_stock" | "low_stock" | "finished";

export interface Meal {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  spicyLevel: number;
  available: boolean;
  description: string;
  stockStatus?: StockStatus;
  stockQuantity?: number | null;
  lowStockThreshold?: number;
  updatedAt?: string;
}

export interface AdminNotification {
  id: string;
  type: "new_order" | "payment_uploaded" | "order_status";
  message: string;
  orderId: string;
  customerName: string;
  total: number;
  createdAt: string;
  read: boolean;
}

export interface OrderItem {
  mealId: number;
  mealName: string;
  mealPrice: number;
  quantity: number;
  notes: string;
}

export interface Order {
  id: string;
  orderCode?: string;
  customerId?: string | null;
  customerPhone: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: "unpaid" | "paystack" | "bank_transfer";
  proofUrl?: string;
  deliveryAddress: string;
  deliveryLat?: number;
  deliveryLng?: number;
  landmark?: string;
  riderId?: string;
  riderName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: "active" | "inactive" | "on_delivery";
  activeOrders: number;
  totalDeliveries: number;
  rating: number;
  vehicleType: "motorcycle" | "bicycle" | "car";
  joinedDate: string;
  userId?: string | null;
}

export interface RiderLocation {
  riderId: string;
  lat: number;
  lng: number;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  role: "customer" | "admin" | "rider";
  vehicleType?: "motorcycle" | "bicycle" | "car";
  createdAt: string;
}

export interface RestaurantSettings {
  id: 1;
  restaurantName: string;
  restaurantLat: number;
  restaurantLng: number;
  isAcceptingOrders: boolean;
  deliveryBaseFee: number;
  deliveryPerKm: number;
  deliveryMinFee: number;
  deliveryMaxFee: number;
  deliveryRadiusKm: number;
  openingHours: Record<string, { open: string; close: string } | null>;
  updatedAt?: string;
}

export interface DemoResponse {
  message: string;
}
