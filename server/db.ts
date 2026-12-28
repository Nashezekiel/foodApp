import { Order, OrderItem, OrderStatus, Meal, Rider, RiderLocation, RestaurantSettings, AdminNotification } from "../shared/api";
import { canTransitionOrder } from "./orderRules";
import { isSupabaseConfigured, supabaseAdmin } from "./supabase";
import { HttpError } from "./errors";

function client() {
  if (!isSupabaseConfigured() || !supabaseAdmin) {
    throw new HttpError("Supabase is not configured. Set the server URL, anon key, and service-role key.", 503);
  }
  return supabaseAdmin;
}

function toMeal(row: any): Meal {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    price: Number(row.price),
    rating: Number(row.rating || 0),
    reviews: Number(row.reviews || 0),
    image: row.image || "",
    spicyLevel: Number(row.spicy_level || 0),
    available: Boolean(row.available),
    description: row.description || "",
    stockStatus: row.stock_status || "in_stock",
    stockQuantity: row.stock_quantity === null ? null : Number(row.stock_quantity),
    lowStockThreshold: Number(row.low_stock_threshold || 5),
    updatedAt: row.updated_at,
  };
}

function toOrder(row: any): Order {
  return {
    id: row.id,
    orderCode: row.order_code,
    customerId: row.customer_id,
    customerPhone: row.customer_phone,
    customerName: row.customer_name,
    items: row.items || [],
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    status: row.status,
    paymentMethod: row.payment_method,
    proofUrl: row.proof_url || undefined,
    deliveryAddress: row.delivery_address,
    deliveryLat: row.delivery_lat === null ? undefined : Number(row.delivery_lat),
    deliveryLng: row.delivery_lng === null ? undefined : Number(row.delivery_lng),
    landmark: row.landmark || undefined,
    riderId: row.rider_id || undefined,
    riderName: row.rider_name || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRider(row: any): Rider {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    status: row.status,
    activeOrders: Number(row.active_orders || 0),
    totalDeliveries: Number(row.total_deliveries || 0),
    rating: Number(row.rating || 0),
    vehicleType: row.vehicle_type,
    joinedDate: row.joined_date,
  };
}

function toSettings(row: any): RestaurantSettings {
  return {
    id: 1,
    restaurantName: row.restaurant_name,
    restaurantLat: Number(row.restaurant_lat),
    restaurantLng: Number(row.restaurant_lng),
    isAcceptingOrders: Boolean(row.is_accepting_orders),
    deliveryBaseFee: Number(row.delivery_base_fee),
    deliveryPerKm: Number(row.delivery_per_km),
    deliveryMinFee: Number(row.delivery_min_fee),
    deliveryMaxFee: Number(row.delivery_max_fee),
    deliveryRadiusKm: Number(row.delivery_radius_km),
    openingHours: row.opening_hours || {},
    updatedAt: row.updated_at,
  };
}

function throwOnError(error: { message: string; code?: string } | null) {
  if (error) throw new Error(error.message);
}

function degreesToRadians(value: number) {
  return (value * Math.PI) / 180;
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const dLat = degreesToRadians(lat2 - lat1);
  const dLng = degreesToRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(degreesToRadians(lat1)) *
      Math.cos(degreesToRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isWithinOpeningHours(hours: RestaurantSettings["openingHours"]) {
  const now = new Date();
  const day = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "Africa/Lagos",
  })
    .format(now)
    .toLowerCase();
  const interval = hours[day];
  if (interval === undefined) return true;
  if (interval === null) return false;

  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Lagos",
  }).formatToParts(now);
  const time = Number(parts.find((part) => part.type === "hour")?.value) * 60 +
    Number(parts.find((part) => part.type === "minute")?.value);
  const [openHour, openMinute] = interval.open.split(":").map(Number);
  const [closeHour, closeMinute] = interval.close.split(":").map(Number);
  const open = openHour * 60 + openMinute;
  const close = closeHour * 60 + closeMinute;
  return open <= close ? time >= open && time < close : time >= open || time < close;
}

async function normalizeItems(rawItems: unknown): Promise<{ items: OrderItem[]; subtotal: number }> {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    throw new HttpError("Add between 1 and 50 menu items to your order.", 400);
  }
  const { data: rows, error } = await client().from("meals").select("*");
  throwOnError(error);
  const meals = new Map<number, Meal>((rows || []).map((row) => {
    const meal = toMeal(row);
    return [meal.id, meal];
  }));
  const items: OrderItem[] = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") throw new HttpError("Order contains an invalid item.", 400);
    const item = raw as Record<string, unknown>;
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new HttpError("Item quantities must be whole numbers between 1 and 99.", 400);
    }
    const notes = typeof item.notes === "string" ? item.notes.slice(0, 500) : "";
    const isCombo = item.category === "Custom Combo";

    if (isCombo) {
      let selections: Record<string, { id: number; quantity: number }> = {};
      try {
        selections = JSON.parse(notes);
      } catch {
        throw new HttpError("A custom combo has invalid selections.", 400);
      }
      const canonicalSelections: Record<string, { id: number; name: string; price: number; quantity: number }> = {};
      let comboPrice = 0;
      for (const [category, selected] of Object.entries(selections)) {
        const meal = meals.get(Number(selected.id));
        const selectedQuantity = Number(selected.quantity);
        if (
          !meal ||
          !meal.available ||
          meal.category !== category ||
          !Number.isInteger(selectedQuantity) ||
          selectedQuantity < 1 ||
          selectedQuantity > 99
        ) {
          throw new HttpError("A selected combo item is no longer available. Please review your cart.", 409);
        }
        comboPrice += meal.price * selectedQuantity;
        canonicalSelections[category] = {
          id: meal.id,
          name: meal.name,
          price: meal.price,
          quantity: selectedQuantity,
        };
      }
      if (Object.keys(canonicalSelections).length === 0) {
        throw new HttpError("A custom combo must contain at least one menu item.", 400);
      }
      const mealName = Object.values(canonicalSelections)
        .map((selected) => `${selected.name} (x${selected.quantity})`)
        .join(" + ");
      const combo: OrderItem = {
        mealId: Number(item.mealId) || 0,
        mealName: `Plate Combo: ${mealName}`,
        mealPrice: comboPrice,
        quantity,
        notes: JSON.stringify(canonicalSelections),
      };
      items.push(combo);
      continue;
    }

    const meal = meals.get(Number(item.mealId));
    if (!meal || !meal.available || meal.stockStatus === "finished") {
      throw new HttpError("A menu item is no longer available. Please review your cart.", 409);
    }
    items.push({
      mealId: meal.id,
      mealName: meal.name,
      mealPrice: meal.price,
      quantity,
      notes,
    });
  }

  return {
    items,
    subtotal: items.reduce((sum, item) => sum + item.mealPrice * item.quantity, 0),
  };
}

async function createNotification(
  order: Order,
  type: AdminNotification["type"],
  message: string
) {
  const { error } = await client().from("admin_notifications").insert({
    type,
    message,
    order_id: order.id,
    customer_name: order.customerName,
    total: order.total,
  });
  throwOnError(error);
}

export const db = {
  async getMeals() {
    const { data, error } = await client().from("meals").select("*").order("category").order("name");
    throwOnError(error);
    return (data || []).map(toMeal);
  },

  async addMeal(
    mealData: Pick<Meal, "name" | "category" | "price"> &
      Partial<Omit<Meal, "id" | "name" | "category" | "price">>
  ) {
    const row = {
      name: mealData.name.trim(),
      category: mealData.category.trim(),
      price: mealData.price,
      rating: mealData.rating ?? 0,
      reviews: mealData.reviews ?? 0,
      image: mealData.image || "",
      description: mealData.description || "",
      spicy_level: mealData.spicyLevel || 0,
      available: mealData.available,
      stock_status: mealData.stockStatus || "in_stock",
      stock_quantity: mealData.stockQuantity ?? null,
      low_stock_threshold: mealData.lowStockThreshold || 5,
    };
    const { data, error } = await client().from("meals").insert(row).select("*").single();
    throwOnError(error);
    return toMeal(data);
  },

  async updateMeal(id: number, changes: Partial<Meal>) {
    const row: Record<string, unknown> = {};
    if (changes.name !== undefined) row.name = changes.name.trim();
    if (changes.category !== undefined) row.category = changes.category.trim();
    if (changes.price !== undefined) row.price = changes.price;
    if (changes.rating !== undefined) row.rating = changes.rating;
    if (changes.reviews !== undefined) row.reviews = changes.reviews;
    if (changes.image !== undefined) row.image = changes.image;
    if (changes.description !== undefined) row.description = changes.description;
    if (changes.spicyLevel !== undefined) row.spicy_level = changes.spicyLevel;
    if (changes.available !== undefined) row.available = changes.available;
    if (changes.stockStatus !== undefined) row.stock_status = changes.stockStatus;
    if (changes.stockQuantity !== undefined) row.stock_quantity = changes.stockQuantity;
    if (changes.lowStockThreshold !== undefined) row.low_stock_threshold = changes.lowStockThreshold;
    row.updated_at = new Date().toISOString();
    const { data, error } = await client()
      .from("meals")
      .update(row)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    throwOnError(error);
    return data ? toMeal(data) : null;
  },

  async deleteMeal(id: number) {
    const { data, error } = await client().from("meals").delete().eq("id", id).select("id");
    throwOnError(error);
    return Boolean(data?.length);
  },

  async getRiders() {
    const { data, error } = await client().from("riders").select("*").order("name");
    throwOnError(error);
    return (data || []).map(toRider);
  },

  async getRiderByUserId(userId: string) {
    const { data, error } = await client()
      .from("riders")
      .select("*")
      .eq("user_id", userId)
      .neq("status", "inactive")
      .maybeSingle();
    throwOnError(error);
    return data ? toRider(data) : null;
  },

  async addRider(
    riderData: Pick<Rider, "name" | "phone" | "email" | "vehicleType"> &
      Partial<Omit<Rider, "id" | "userId" | "name" | "phone" | "email" | "vehicleType">>
  ) {
    const { data: profile, error: profileError } = await client()
      .from("profiles")
      .select("id, role")
      .eq("email", riderData.email.toLowerCase().trim())
      .maybeSingle();
    throwOnError(profileError);
    if (!profile) {
      throw new HttpError("The rider must create an account with this email before being added to the fleet.", 404);
    }
    if (profile.role !== "rider") {
      const { error } = await client()
        .from("profiles")
        .update({ role: "rider", vehicle_type: riderData.vehicleType })
        .eq("id", profile.id);
      throwOnError(error);
    }
    const { data, error } = await client().from("riders").insert({
      user_id: profile.id,
      name: riderData.name.trim(),
      phone: riderData.phone.trim(),
      email: riderData.email.toLowerCase().trim(),
      status: "active",
      active_orders: 0,
      total_deliveries: 0,
      rating: 5,
      vehicle_type: riderData.vehicleType,
      joined_date: new Date().toISOString().slice(0, 10),
    }).select("*").single();
    throwOnError(error);
    return toRider(data);
  },

  async deleteRider(id: string) {
    const { data, error } = await client()
      .from("riders")
      .update({ status: "inactive" })
      .eq("id", id)
      .select("id");
    throwOnError(error);
    return Boolean(data?.length);
  },

  async getOrders() {
    const { data, error } = await client().from("orders").select("*").order("created_at", { ascending: false }).limit(500);
    throwOnError(error);
    return (data || []).map(toOrder);
  },

  async getOrdersForRider(userId: string) {
    const rider = await this.getRiderByUserId(userId);
    if (!rider) return [];
    const { data, error } = await client()
      .from("orders")
      .select("*")
      .eq("rider_id", rider.id)
      .not("status", "in", '("delivered","cancelled")')
      .order("created_at", { ascending: false });
    throwOnError(error);
    return (data || []).map(toOrder);
  },

  async getOrderById(id: string) {
    const { data, error } = await client().from("orders").select("*").eq("id", id).maybeSingle();
    throwOnError(error);
    return data ? toOrder(data) : null;
  },

  async getOrderByCode(code: string) {
    const { data, error } = await client()
      .from("orders")
      .select("*")
      .eq("order_code", code.toUpperCase())
      .maybeSingle();
    throwOnError(error);
    return data ? toOrder(data) : null;
  },

  async getOrdersByCustomer(userId: string) {
    const { data, error } = await client()
      .from("orders")
      .select("*")
      .eq("customer_id", userId)
      .order("created_at", { ascending: false });
    throwOnError(error);
    return (data || []).map(toOrder);
  },

  async createOrder(
    input: Record<string, unknown>,
    options: { customerId?: string; idempotencyKey?: string }
  ) {
    const database = client();
    if (options.idempotencyKey) {
      const { data: existing, error } = await database
        .from("orders")
        .select("*")
        .eq("idempotency_key", options.idempotencyKey)
        .maybeSingle();
      throwOnError(error);
      if (existing) return toOrder(existing);
    }

    const settings = await this.getRestaurantSettings();
    if (!settings.isAcceptingOrders || !isWithinOpeningHours(settings.openingHours)) {
      throw new HttpError("The restaurant is not accepting orders right now.", 409);
    }

    const customerName = typeof input.customerName === "string" ? input.customerName.trim().slice(0, 120) : "";
    const customerPhone = typeof input.customerPhone === "string" ? input.customerPhone.trim().slice(0, 40) : "";
    const deliveryAddress = typeof input.deliveryAddress === "string" ? input.deliveryAddress.trim().slice(0, 500) : "";
    if (!customerName || !customerPhone || !deliveryAddress) {
      throw new HttpError("Name, phone number, and delivery address are required.", 400);
    }

    const lat = input.deliveryLat === null || input.deliveryLat === undefined ? null : Number(input.deliveryLat);
    const lng = input.deliveryLng === null || input.deliveryLng === undefined ? null : Number(input.deliveryLng);
    if ((lat === null) !== (lng === null)) throw new HttpError("Provide both delivery coordinates or neither.", 400);
    if (
      (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) ||
      (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))
    ) {
      throw new HttpError("Delivery coordinates are invalid.", 400);
    }

    let deliveryFee = Math.max(
      settings.deliveryMinFee,
      Math.min(settings.deliveryMaxFee, 500)
    );
    if (lat !== null && lng !== null) {
      const distance = distanceKm(settings.restaurantLat, settings.restaurantLng, lat, lng);
      if (distance > settings.deliveryRadiusKm) {
        throw new HttpError("This delivery address is outside the current delivery area.", 400);
      }
      deliveryFee = Math.max(
        settings.deliveryMinFee,
        Math.min(settings.deliveryMaxFee, Math.round(settings.deliveryBaseFee + distance * settings.deliveryPerKm))
      );
    }

    const { items, subtotal } = await normalizeItems(input.items);
    const paymentMethod = input.paymentMethod;
    if (paymentMethod !== "paystack" && paymentMethod !== "bank_transfer") {
      throw new HttpError("Select a supported checkout option.", 400);
    }

    const { data, error } = await database.from("orders").insert({
      customer_id: options.customerId || null,
      customer_name: customerName,
      customer_phone: customerPhone,
      items,
      subtotal,
      delivery_fee: deliveryFee,
      total: subtotal + deliveryFee,
      status: "pending_payment",
      payment_method: paymentMethod,
      delivery_address: deliveryAddress,
      delivery_lat: lat,
      delivery_lng: lng,
      landmark: typeof input.landmark === "string" ? input.landmark.trim().slice(0, 300) : null,
      idempotency_key: options.idempotencyKey || null,
    }).select("*").single();
    if (error?.code === "23505" && options.idempotencyKey) {
      const { data: existing, error: lookupError } = await database
        .from("orders")
        .select("*")
        .eq("idempotency_key", options.idempotencyKey)
        .maybeSingle();
      throwOnError(lookupError);
      if (existing) return toOrder(existing);
    }
    throwOnError(error);

    const order = toOrder(data);
    const { error: historyError } = await client().from("order_status_history").insert({
      order_id: order.id,
      status: order.status,
      changed_by: options.customerId || null,
    });
    throwOnError(historyError);
    await createNotification(order, "new_order", `New order from ${order.customerName}`);
    return order;
  },

  async updateOrderStatus(id: string, status: OrderStatus, changedBy?: string) {
    const order = await this.getOrderById(id);
    if (!order) return null;
    if (!canTransitionOrder(order.status, status)) {
      throw new HttpError(`Cannot move an order from ${order.status} to ${status}.`, 409);
    }

    const { data, error } = await client()
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", order.status)
      .select("*")
      .maybeSingle();
    throwOnError(error);
    if (!data) throw new HttpError("Order changed while you were updating it. Refresh and try again.", 409);

    const updated = toOrder(data);
    const { error: historyError } = await client().from("order_status_history").insert({
      order_id: id,
      status,
      changed_by: changedBy || null,
    });
    throwOnError(historyError);
    if (status === "delivered" && updated.riderId) {
      const { data: rider, error: riderError } = await client().from("riders").select("total_deliveries, active_orders").eq("id", updated.riderId).maybeSingle();
      throwOnError(riderError);
      if (rider) {
        const { error: updateError } = await client().from("riders").update({
          total_deliveries: rider.total_deliveries + 1,
          active_orders: Math.max(0, rider.active_orders - 1),
          status: rider.active_orders <= 1 ? "active" : "on_delivery",
        }).eq("id", updated.riderId);
        throwOnError(updateError);
      }
    }
    await createNotification(updated, "order_status", `Order ${updated.orderCode} is now ${status.replace(/_/g, " ")}`);
    return updated;
  },

  async confirmPayment(id: string, changedBy?: string) {
    return this.updateOrderStatus(id, "payment_confirmed", changedBy);
  },

  async cancelOrder(id: string, reason: string | undefined, changedBy?: string) {
    const order = await this.getOrderById(id);
    if (!order) return null;
    if (!["pending_payment", "payment_under_review", "payment_confirmed", "preparing"].includes(order.status)) {
      throw new HttpError("This order can no longer be cancelled.", 409);
    }
    const cancelled = await this.updateOrderStatus(id, "cancelled", changedBy);
    if (!cancelled) return null;
    if (reason) {
      const { error } = await client().from("orders")
        .update({ cancel_reason: reason.slice(0, 300) })
        .eq("id", id);
      throwOnError(error);
    }
    return cancelled;
  },

  async assignRider(orderId: string, riderId: string, changedBy?: string) {
    const { data: riderRow, error: riderError } = await client()
      .from("riders")
      .select("*")
      .eq("id", riderId)
      .eq("status", "active")
      .maybeSingle();
    throwOnError(riderError);
    if (!riderRow) throw new HttpError("Select an active rider.", 400);
    const order = await this.getOrderById(orderId);
    if (!order || !["payment_confirmed", "preparing"].includes(order.status)) {
      throw new HttpError("Only confirmed orders can be assigned to a rider.", 409);
    }
    const nextStatus: OrderStatus = order.status === "payment_confirmed" ? "preparing" : order.status;
    const { data, error } = await client().from("orders").update({
      rider_id: riderId,
      rider_name: riderRow.name,
      status: nextStatus,
      updated_at: new Date().toISOString(),
    }).eq("id", orderId).eq("status", order.status).select("*").maybeSingle();
    throwOnError(error);
    if (!data) throw new HttpError("Order changed while assigning the rider. Refresh and try again.", 409);
    const { error: riderUpdateError } = await client().from("riders").update({
      status: "on_delivery",
      active_orders: riderRow.active_orders + 1,
    }).eq("id", riderId);
    throwOnError(riderUpdateError);
    if (nextStatus !== order.status) {
        const { error: historyError } = await client().from("order_status_history").insert({ order_id: orderId, status: nextStatus, changed_by: changedBy || null });
        throwOnError(historyError);
    }
    const updated = toOrder(data);
    await createNotification(updated, "order_status", `A rider was assigned to order ${updated.orderCode}`);
    return updated;
  },

  async updateRiderLocation(userId: string, lat: number, lng: number) {
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      throw new HttpError("Location coordinates are invalid.", 400);
    }
    const rider = await this.getRiderByUserId(userId);
    if (!rider) throw new HttpError("No rider profile is linked to this account.", 404);
    const row = {
      rider_id: rider.id,
      lat,
      lng,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await client().from("rider_locations").upsert(row).select("*").single();
    throwOnError(error);
    return {
      riderId: data.rider_id,
      lat: Number(data.lat),
      lng: Number(data.lng),
      updatedAt: data.updated_at,
    } as RiderLocation;
  },

  async getRiderLocation(riderId: string) {
    const { data, error } = await client().from("rider_locations").select("*").eq("rider_id", riderId).maybeSingle();
    throwOnError(error);
    return data ? {
      riderId: data.rider_id,
      lat: Number(data.lat),
      lng: Number(data.lng),
      updatedAt: data.updated_at,
    } as RiderLocation : null;
  },

  async updateProof(id: string, proofUrl: string) {
    const { data, error } = await client().from("orders").update({
      proof_url: proofUrl,
      status: "payment_under_review",
      updated_at: new Date().toISOString(),
    }).eq("id", id).eq("status", "pending_payment").select("*").maybeSingle();
    throwOnError(error);
    return data ? toOrder(data) : null;
  },

  async getRestaurantSettings() {
    const { data, error } = await client().from("restaurant_settings").select("*").eq("id", 1).single();
    throwOnError(error);
    return toSettings(data);
  },

  async updateRestaurantSettings(changes: Partial<RestaurantSettings>) {
    const row: Record<string, unknown> = {};
    if (changes.restaurantName !== undefined) row.restaurant_name = changes.restaurantName.trim();
    if (changes.restaurantLat !== undefined) row.restaurant_lat = changes.restaurantLat;
    if (changes.restaurantLng !== undefined) row.restaurant_lng = changes.restaurantLng;
    if (changes.isAcceptingOrders !== undefined) row.is_accepting_orders = changes.isAcceptingOrders;
    if (changes.deliveryBaseFee !== undefined) row.delivery_base_fee = changes.deliveryBaseFee;
    if (changes.deliveryPerKm !== undefined) row.delivery_per_km = changes.deliveryPerKm;
    if (changes.deliveryMinFee !== undefined) row.delivery_min_fee = changes.deliveryMinFee;
    if (changes.deliveryMaxFee !== undefined) row.delivery_max_fee = changes.deliveryMaxFee;
    if (changes.deliveryRadiusKm !== undefined) row.delivery_radius_km = changes.deliveryRadiusKm;
    if (changes.openingHours !== undefined) row.opening_hours = changes.openingHours;
    row.updated_at = new Date().toISOString();
    const { data, error } = await client().from("restaurant_settings")
      .update(row).eq("id", 1).select("*").single();
    throwOnError(error);
    return toSettings(data);
  },

  async getAdminNotifications() {
    const { data, error } = await client().from("admin_notifications")
      .select("*").order("created_at", { ascending: false }).limit(50);
    throwOnError(error);
    return (data || []).map((row): AdminNotification => ({
      id: String(row.id),
      type: row.type,
      message: row.message,
      orderId: row.order_id,
      customerName: row.customer_name,
      total: Number(row.total),
      createdAt: row.created_at,
      read: row.is_read,
    }));
  },

  async markAdminNotificationsRead() {
    const { error } = await client().from("admin_notifications").update({ is_read: true }).eq("is_read", false);
    throwOnError(error);
  },

  async getAnalytics() {
    const orders = await this.getOrders();
    const now = new Date();
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now);
    const revenueStatuses: OrderStatus[] = ["payment_confirmed", "preparing", "assigned_to_rider", "out_for_delivery", "delivered"];
    const revenueOrders = orders.filter((order) => revenueStatuses.includes(order.status));
    const todayOrders = revenueOrders.filter((order) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(order.createdAt)) === today
    );
    const daily: Record<string, number> = {};
    const meals: Record<string, { sold: number; revenue: number }> = {};
    const hours: Record<string, number> = {};
    for (const order of revenueOrders) {
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(order.createdAt));
      daily[date] = (daily[date] || 0) + order.total;
      const hour = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", hour12: true }).format(new Date(order.createdAt));
      hours[hour] = (hours[hour] || 0) + 1;
      for (const item of order.items) {
        const stats = meals[item.mealName] || { sold: 0, revenue: 0 };
        stats.sold += item.quantity;
        stats.revenue += item.mealPrice * item.quantity;
        meals[item.mealName] = stats;
      }
    }
    return {
      todayOrders: todayOrders.length,
      todayRevenue: todayOrders.reduce((sum, order) => sum + order.total, 0),
      totalRevenue: revenueOrders.reduce((sum, order) => sum + order.total, 0),
      statusCounts: orders.reduce((counts: Record<string, number>, order) => {
        counts[order.status] = (counts[order.status] || 0) + 1;
        return counts;
      }, {}),
      dailyRevenue: Object.entries(daily).sort(([a], [b]) => a.localeCompare(b)).map(([date, revenue]) => ({ date, revenue })),
      topMeals: Object.entries(meals).map(([name, value]) => ({ name, ...value })).sort((a, b) => b.sold - a.sold).slice(0, 5),
      peakHours: Object.entries(hours).sort((a, b) => a[0].localeCompare(b[0])).map(([hour, count]) => ({ hour, orders: count })),
    };
  },
};
