import "dotenv/config";
import express from "express";
import cors from "cors";
import { db, registerSseClient, unregisterSseClient, registerAdminSseClient, unregisterAdminSseClient, broadcastAdminNotification } from "./db";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "50mb" })); // Support large base64 proof uploads
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // --- API Routes ---

  // Ping
  app.get("/api/ping", (_req, res) => {
    res.json({ message: "pong" });
  });

  // Meals CRUD
  app.get("/api/meals", async (_req, res) => {
    res.json(await db.getMeals());
  });

  app.post("/api/meals", async (req, res) => {
    try {
      const meal = await db.addMeal(req.body);
      res.status(201).json(meal);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.put("/api/meals/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const updated = await db.updateMeal(id, req.body);
    if (!updated) {
      res.status(404).json({ error: "Meal not found" });
    } else {
      res.json(updated);
    }
  });

  app.delete("/api/meals/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const deleted = await db.deleteMeal(id);
    if (!deleted) {
      res.status(404).json({ error: "Meal not found" });
    } else {
      res.json({ success: true });
    }
  });

  // Riders CRUD
  app.get("/api/riders", (_req, res) => {
    res.json(db.getRiders());
  });

  app.post("/api/riders", (req, res) => {
    try {
      const rider = db.addRider(req.body);
      res.status(201).json(rider);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/riders/:id", (req, res) => {
    const deleted = db.deleteRider(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Rider not found" });
    } else {
      res.json({ success: true });
    }
  });

  // Orders CRUD & Flow
  app.get("/api/orders", (_req, res) => {
    res.json(db.getOrders());
  });

  // Specific order query routes MUST come before /api/orders/:id
  app.get("/api/orders/code/:code", (req, res) => {
    const order = db.getOrderByCode(req.params.code) || db.getOrderById(req.params.code);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
    } else {
      res.json(order);
    }
  });

  app.get("/api/orders/by-phone/:phone", (req, res) => {
    const orders = db.getOrdersByPhone(decodeURIComponent(req.params.phone));
    res.json(orders);
  });

  app.get("/api/orders/:id", (req, res) => {
    const order = db.getOrderById(req.params.id) || db.getOrderByCode(req.params.id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
    } else {
      res.json(order);
    }
  });

  app.post("/api/orders", (req, res) => {
    try {
      const order = db.createOrder(req.body);
      // Broadcast new order notification to all connected admin dashboards
      broadcastAdminNotification({
        id: `notif_${Date.now()}`,
        type: "new_order",
        message: `New order from ${order.customerName}`,
        orderId: order.id,
        customerName: order.customerName,
        total: order.total,
        createdAt: order.createdAt,
        read: false,
      });
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Upload proof of payment — also notify admin
  app.post("/api/orders/:id/upload-proof", (req, res) => {
    const { proofData } = req.body;
    if (!proofData) {
      res.status(400).json({ error: "proofData is required" });
      return;
    }
    const order = db.getOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    const updatedOrder = db.updateOrder(order.id, {
      proofUrl: proofData,
      status: "payment_under_review",
    });
    if (updatedOrder) {
      // Notify admin that payment proof was uploaded
      broadcastAdminNotification({
        id: `notif_${Date.now()}`,
        type: "payment_uploaded",
        message: `Payment proof uploaded for order by ${order.customerName}`,
        orderId: order.id,
        customerName: order.customerName,
        total: order.total,
        createdAt: new Date().toISOString(),
        read: false,
      });
      res.json(updatedOrder);
    } else {
      res.status(500).json({ error: "Error updating order proof" });
    }
  });

  // Update meal stock status (admin only)
  app.patch("/api/meals/:id/stock", async (req, res) => {
    const id = parseInt(req.params.id);
    const { stockStatus } = req.body;
    const validStatuses = ["in_stock", "low_stock", "finished"];
    if (!validStatuses.includes(stockStatus)) {
      res.status(400).json({ error: "Invalid stockStatus value" });
      return;
    }
    // finished = mark unavailable; in_stock/low_stock = keep available
    const available = stockStatus !== "finished";
    const updated = await db.updateMeal(id, { stockStatus, available });
    if (!updated) {
      res.status(404).json({ error: "Meal not found" });
    } else {
      res.json(updated);
    }
  });

  // Admin SSE notifications stream
  app.get("/api/admin/notifications", (_req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write("data: {\"type\":\"connected\"}\n\n");
    registerAdminSseClient(res);
    _req.on("close", () => {
      unregisterAdminSseClient(res);
    });
  });


  // Admin verifies manual payment
  app.post("/api/orders/:id/confirm-payment", (req, res) => {
    const order = db.confirmPayment(req.params.id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
    } else {
      res.json(order);
    }
  });

  // Admin assigns rider
  app.post("/api/orders/:id/assign-rider", (req, res) => {
    const { riderId } = req.body;
    if (!riderId) {
      res.status(400).json({ error: "riderId is required" });
      return;
    }

    const order = db.assignRider(req.params.id, riderId);
    if (!order) {
      res.status(404).json({ error: "Order or rider not found" });
    } else {
      res.json(order);
    }
  });

  // Rider/Admin transitions status
  app.post("/api/orders/:id/status", (req, res) => {
    const { status } = req.body;
    if (!status) {
      res.status(400).json({ error: "status is required" });
      return;
    }

    const order = db.updateOrderStatus(req.params.id, status);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
    } else {
      res.json(order);
    }
  });

  // Cancel order (customer or admin)
  app.post("/api/orders/:id/cancel", (req, res) => {
    const { reason } = req.body || {};
    const order = db.cancelOrder(req.params.id, reason);
    if (!order) {
      res.status(400).json({ error: "Order not found or cannot be cancelled at this stage" });
    } else {
      res.json(order);
    }
  });

  // Rider updates live GPS location
  app.post("/api/riders/:id/location", (req, res) => {
    const { lat, lng } = req.body;
    if (lat === undefined || lng === undefined) {
      res.status(400).json({ error: "lat and lng are required" });
      return;
    }

    const loc = db.updateRiderLocation(req.params.id, lat, lng);
    res.json(loc);
  });

  // SSE tracking stream for customer tracking page
  app.get("/api/orders/:id/tracking-stream", (req, res) => {
    const orderId = req.params.id;
    const order = db.getOrderById(orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    // Set headers for Server-Sent Events
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    registerSseClient(orderId, res);

    // Remove client when connection closes
    req.on("close", () => {
      unregisterSseClient(res);
    });
  });

  // Analytics API
  app.get("/api/analytics", (_req, res) => {
    const orders = db.getOrders();
    
    // Revenue calculations
    const today = new Date().toDateString();
    const completedOrders = orders.filter((o) => o.status === "delivered");
    
    let totalRevenue = 0;
    let todayOrdersCount = 0;
    let todayRevenue = 0;
    
    // Count orders per status
    const statusCounts = orders.reduce((acc: Record<string, number>, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    // Date-wise grouping
    const dailyRevenueMap: Record<string, number> = {};
    const mealSalesMap: Record<string, { sold: number; revenue: number }> = {};
    const hourSalesMap: Record<string, number> = {};

    orders.forEach((o) => {
      const orderDate = new Date(o.createdAt);
      const dateStr = orderDate.toLocaleDateString("en-US", { weekday: "short" });
      const hourStr = orderDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).split(":")[0] + " " + orderDate.toLocaleTimeString("en-US", { hour: "numeric" }).split(" ")[1];

      // Exclude cancelled/pending payment from analytics revenue
      if (o.status !== "cancelled" && o.status !== "pending_payment") {
        totalRevenue += o.total;
        dailyRevenueMap[dateStr] = (dailyRevenueMap[dateStr] || 0) + o.total;

        if (new Date(o.createdAt).toDateString() === today) {
          todayOrdersCount++;
          todayRevenue += o.total;
        }

        // Meal sales aggregation
        o.items.forEach((item) => {
          const stats = mealSalesMap[item.mealName] || { sold: 0, revenue: 0 };
          stats.sold += item.quantity;
          stats.revenue += item.mealPrice * item.quantity;
          mealSalesMap[item.mealName] = stats;
        });

        // Peak hours aggregation
        hourSalesMap[hourStr] = (hourSalesMap[hourStr] || 0) + 1;
      }
    });

    const dailyRevenue = Object.entries(dailyRevenueMap).map(([date, revenue]) => ({ date, revenue }));
    const topMeals = Object.entries(mealSalesMap).map(([name, stats]) => ({
      name,
      sold: stats.sold,
      revenue: stats.revenue,
    })).sort((a, b) => b.sold - a.sold);

    const peakHours = Object.entries(hourSalesMap).map(([hour, count]) => ({
      hour,
      orders: count,
    }));

    res.json({
      todayOrders: todayOrdersCount,
      todayRevenue,
      totalRevenue,
      statusCounts,
      dailyRevenue: dailyRevenue.length > 0 ? dailyRevenue : [{ date: "Today", revenue: todayRevenue }],
      topMeals: topMeals.slice(0, 5),
      peakHours: peakHours.length > 0 ? peakHours : [{ hour: "12 PM", orders: todayOrdersCount }],
    });
  });

  return app;
}
