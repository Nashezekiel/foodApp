import "dotenv/config";
import express from "express";
import cors from "cors";
import { z } from "zod";
import { db } from "./db.js";
import { authenticate, authenticateOptional, requireRole } from "./auth.js";
import { HttpError } from "./errors.js";
import type { OrderStatus, RestaurantSettings, StockStatus } from "../shared/api.js";

const mealSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  price: z.number().finite().positive(),
  rating: z.number().min(0).max(5).optional(),
  reviews: z.number().int().min(0).optional(),
  image: z.string().max(2000).optional().default(""),
  description: z.string().max(2000).optional().default(""),
  spicyLevel: z.number().int().min(0).max(4).optional().default(0),
  available: z.boolean().optional().default(true),
  stockStatus: z.enum(["in_stock", "low_stock", "finished"]).optional(),
  stockQuantity: z.number().int().min(0).nullable().optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
});

const settingsSchema = z.object({
  restaurantName: z.string().trim().min(1).max(120).optional(),
  restaurantLat: z.number().min(-90).max(90).optional(),
  restaurantLng: z.number().min(-180).max(180).optional(),
  isAcceptingOrders: z.boolean().optional(),
  deliveryBaseFee: z.number().min(0).max(100000).optional(),
  deliveryPerKm: z.number().min(0).max(100000).optional(),
  deliveryMinFee: z.number().min(0).max(100000).optional(),
  deliveryMaxFee: z.number().min(0).max(100000).optional(),
  deliveryRadiusKm: z.number().positive().max(500).optional(),
  openingHours: z.record(
    z.string(),
    z.union([z.object({
      open: z.string().regex(/^\d{2}:\d{2}$/),
      close: z.string().regex(/^\d{2}:\d{2}$/),
    }), z.null()])
  ).optional(),
});

const orderStatuses: OrderStatus[] = [
  "pending_payment",
  "pending_confirmation",
  "payment_under_review",
  "payment_confirmed",
  "preparing",
  "assigned_to_rider",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

function requireValid<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  body: unknown
): z.output<TSchema> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(result.error.issues.map((issue) => issue.message).join("; "), 400);
  }
  return result.data;
}

function canAccessOrder(actor: NonNullable<express.Request["actor"]>, order: Awaited<ReturnType<typeof db.getOrderById>>) {
  if (!order) return false;
  if (actor.role === "admin") return true;
  if (actor.role === "customer") return order.customerId === actor.id;
  return false;
}

export function createServer() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "6mb" }));
  app.use(express.urlencoded({ limit: "6mb", extended: true }));

  app.get("/api/ping", (_req, res) => {
    res.json({ message: "pong" });
  });

  app.get("/api/auth/me", authenticate, (req, res) => {
    res.json(req.actor);
  });

  app.get("/api/meals", async (_req, res) => {
    res.json(await db.getMeals());
  });

  app.post("/api/meals", authenticate, requireRole("admin"), async (req, res) => {
    const meal = mealSchema.parse(req.body);
    if (!meal.name || !meal.category || meal.price === undefined) {
      throw new HttpError("Product name, category, and price are required.", 400);
    }
    res.status(201).json(await db.addMeal({
      ...meal,
      name: meal.name as string,
      category: meal.category as string,
      price: meal.price as number,
    }));
  });

  app.put("/api/meals/:id", authenticate, requireRole("admin"), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) throw new HttpError("Invalid meal ID.", 400);
    const changes = requireValid(mealSchema.partial(), req.body);
    const updated = await db.updateMeal(id, changes);
    if (!updated) throw new HttpError("Meal not found.", 404);
    res.json(updated);
  });

  app.delete("/api/meals/:id", authenticate, requireRole("admin"), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) throw new HttpError("Invalid meal ID.", 400);
    if (!(await db.deleteMeal(id))) throw new HttpError("Meal not found.", 404);
    res.json({ success: true });
  });

  app.patch("/api/meals/:id/stock", authenticate, requireRole("admin"), async (req, res) => {
    const id = Number(req.params.id);
    const stockStatus = req.body?.stockStatus as StockStatus;
    if (!Number.isSafeInteger(id) || id < 1 || !["in_stock", "low_stock", "finished"].includes(stockStatus)) {
      throw new HttpError("Invalid meal ID or stock status.", 400);
    }
    const updated = await db.updateMeal(id, {
      stockStatus,
      available: stockStatus !== "finished",
    });
    if (!updated) throw new HttpError("Meal not found.", 404);
    res.json(updated);
  });

  app.get("/api/restaurant-settings", async (_req, res) => {
    res.json(await db.getRestaurantSettings());
  });

  app.put("/api/restaurant-settings", authenticate, requireRole("admin"), async (req, res) => {
    const changes = requireValid(settingsSchema, req.body) as Partial<RestaurantSettings>;
    if (
      changes.deliveryMinFee !== undefined &&
      changes.deliveryMaxFee !== undefined &&
      changes.deliveryMaxFee < changes.deliveryMinFee
    ) {
      throw new HttpError("Maximum delivery fee must be at least the minimum fee.", 400);
    }
    res.json(await db.updateRestaurantSettings(changes));
  });

  app.get("/api/riders", authenticate, requireRole("admin"), async (_req, res) => {
    res.json(await db.getRiders());
  });

  app.post("/api/riders", authenticate, requireRole("admin"), async (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(1).max(120),
      phone: z.string().trim().min(5).max(40),
      email: z.string().email().max(254),
      vehicleType: z.enum(["motorcycle", "bicycle", "car"]),
    });
    const rider = schema.parse(req.body);
    if (!rider.name || !rider.phone || !rider.email || !rider.vehicleType) {
      throw new HttpError("Rider name, phone, email, and vehicle are required.", 400);
    }
    res.status(201).json(await db.addRider({
      ...rider,
      name: rider.name as string,
      phone: rider.phone as string,
      email: rider.email as string,
      vehicleType: rider.vehicleType as "motorcycle" | "bicycle" | "car",
    }));
  });

  app.delete("/api/riders/:id", authenticate, requireRole("admin"), async (req, res) => {
    if (!(await db.deleteRider(req.params.id))) throw new HttpError("Rider not found.", 404);
    res.json({ success: true });
  });

  app.get("/api/rider/me", authenticate, requireRole("rider"), async (req, res) => {
    const rider = await db.getRiderByUserId(req.actor!.id);
    if (!rider) throw new HttpError("No rider profile is linked to this account.", 404);
    res.json(rider);
  });

  app.get("/api/rider/orders", authenticate, requireRole("rider"), async (req, res) => {
    res.json(await db.getOrdersForRider(req.actor!.id));
  });

  app.post("/api/rider/location", authenticate, requireRole("rider"), async (req, res) => {
    const schema = z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    });
    const point = requireValid(schema, req.body);
    res.json(await db.updateRiderLocation(req.actor!.id, point.lat, point.lng));
  });

  app.get("/api/orders", authenticate, requireRole("admin"), async (_req, res) => {
    res.json(await db.getOrders());
  });

  app.get("/api/orders/mine", authenticate, requireRole("customer"), async (req, res) => {
    res.json(await db.getOrdersByCustomer(req.actor!.id));
  });

  app.get("/api/orders/track/:code", async (req, res) => {
    const order = await db.getOrderByCode(req.params.code);
    if (!order) throw new HttpError("Order not found.", 404);
    const location = order.riderId ? await db.getRiderLocation(order.riderId) : null;
    res.json({
      order: { ...order, customerId: null, customerPhone: "", proofUrl: undefined },
      location,
    });
  });

  app.get("/api/orders/code/:code", authenticate, requireRole("admin", "rider"), async (req, res) => {
    const order = await db.getOrderByCode(req.params.code);
    if (!order) throw new HttpError("Order not found.", 404);
    if (req.actor!.role === "rider") {
      const rider = await db.getRiderByUserId(req.actor!.id);
      if (!rider || rider.id !== order.riderId) throw new HttpError("Order not found.", 404);
    }
    res.json(order);
  });

  app.get("/api/orders/:id", authenticate, async (req, res) => {
    const order = await db.getOrderById(req.params.id);
    if (!order) throw new HttpError("Order not found.", 404);
    if (!(await canAccessOrder(req.actor!, order))) {
      if (req.actor!.role === "rider") {
        const rider = await db.getRiderByUserId(req.actor!.id);
        if (rider?.id === order.riderId) {
          res.json(order);
          return;
        }
      }
      throw new HttpError("Order not found.", 404);
    }
    res.json(order);
  });

  app.post("/api/orders", authenticateOptional, async (req, res) => {
    const order = await db.createOrder(req.body, {
      customerId: req.actor?.role === "customer" ? req.actor.id : undefined,
      idempotencyKey: req.header("idempotency-key")?.slice(0, 100),
    });
    res.status(201).json(order);
  });

  app.post("/api/orders/:id/upload-proof", authenticateOptional, async (req, res) => {
    const order = await db.getOrderById(req.params.id);
    if (!order) throw new HttpError("Order not found.", 404);
    const trackingCode = req.header("x-order-code");
    const isOwner = req.actor?.role === "customer" && order.customerId === req.actor.id;
    if (req.actor?.role !== "admin" && !isOwner && trackingCode !== order.orderCode) {
      throw new HttpError("Order access could not be verified.", 403);
    }
    if (typeof req.body?.proofData !== "string" || req.body.proofData.length > 7_000_000) {
      throw new HttpError("A valid proof image is required.", 400);
    }
    const updated = await db.updateProof(order.id, req.body.proofData);
    if (!updated) throw new HttpError("This order is no longer awaiting proof.", 409);
    res.json(updated);
  });

  app.post("/api/orders/:id/confirm-payment", authenticate, requireRole("admin"), async (req, res) => {
    const order = await db.confirmPayment(req.params.id, req.actor!.id);
    if (!order) throw new HttpError("Order not found.", 404);
    res.json(order);
  });

  app.post("/api/orders/:id/assign-rider", authenticate, requireRole("admin"), async (req, res) => {
    if (typeof req.body?.riderId !== "string" || !req.body.riderId) {
      throw new HttpError("riderId is required.", 400);
    }
    res.json(await db.assignRider(req.params.id, req.body.riderId, req.actor!.id));
  });

  app.post("/api/orders/:id/status", authenticate, requireRole("admin", "rider"), async (req, res) => {
    const status = req.body?.status as OrderStatus;
    if (!orderStatuses.includes(status)) throw new HttpError("Invalid order status.", 400);
    if (req.actor!.role === "rider") {
      if (status !== "out_for_delivery" && status !== "delivered") {
        throw new HttpError("Riders can only start or complete an assigned delivery.", 403);
      }
      const order = await db.getOrderById(req.params.id);
      const rider = await db.getRiderByUserId(req.actor!.id);
      if (!order || !rider || order.riderId !== rider.id) throw new HttpError("Order not found.", 404);
    }
    const order = await db.updateOrderStatus(req.params.id, status, req.actor!.id);
    if (!order) throw new HttpError("Order not found.", 404);
    res.json(order);
  });

  app.post("/api/orders/:id/cancel", authenticateOptional, async (req, res) => {
    const order = await db.getOrderById(req.params.id);
    if (!order) throw new HttpError("Order not found.", 404);
    const isOwner = req.actor?.role === "customer" && order.customerId === req.actor.id;
    const hasTrackingCode = req.header("x-order-code") === order.orderCode;
    if (req.actor?.role !== "admin" && !isOwner && !hasTrackingCode) {
      throw new HttpError("Order access could not be verified.", 403);
    }
    const reason = typeof req.body?.reason === "string" ? req.body.reason : undefined;
    const cancelled = await db.cancelOrder(order.id, reason, req.actor?.id);
    if (!cancelled) throw new HttpError("This order can no longer be cancelled.", 409);
    res.json(cancelled);
  });

  app.get("/api/admin/notifications", authenticate, requireRole("admin"), async (_req, res) => {
    res.json(await db.getAdminNotifications());
  });

  app.post("/api/admin/notifications/read", authenticate, requireRole("admin"), async (_req, res) => {
    await db.markAdminNotificationsRead();
    res.json({ success: true });
  });

  app.get("/api/analytics", authenticate, requireRole("admin"), async (_req, res) => {
    res.json(await db.getAnalytics());
  });

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (res.headersSent) return;
    if (error instanceof HttpError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues.map((issue) => issue.message).join("; ") });
      return;
    }
    console.error("API request failed", error);
    res.status(500).json({ error: "The request could not be completed. Please try again." });
  });

  return app;
}
