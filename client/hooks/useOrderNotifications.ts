import { useEffect, useRef } from "react";
import { Order, OrderStatus } from "@shared/api";

const STATUS_MESSAGES: Partial<Record<OrderStatus, string>> = {
  pending_confirmation: "The bakery received your order and will confirm it shortly.",
  payment_under_review: "Your payment proof is under review by admin.",
  payment_confirmed: "🎉 Payment confirmed! The bakery is preparing your order.",
  preparing: "🍳 The kitchen has started preparing your order!",
  assigned_to_rider: "🏍️ A rider has been assigned to your order!",
  out_for_delivery: "🚀 Your order is out for delivery! Rider is on the way.",
  delivered: "✅ Your order has been delivered. Enjoy!",
  cancelled: "❌ Your order has been cancelled.",
};

export function useOrderNotifications(order: Order | null) {
  const prevStatus = useRef<OrderStatus | null>(null);

  useEffect(() => {
    // Request notification permission on mount
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!order) return;
    if (prevStatus.current === null) {
      prevStatus.current = order.status;
      return;
    }
    if (prevStatus.current === order.status) return;

    // Status changed — fire notification
    const message = STATUS_MESSAGES[order.status];
    if (message) {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Joaquin Bakery — Order Update", {
          body: message,
          icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥐</text></svg>",
          badge: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥐</text></svg>",
          tag: "order-status",
        });
      }
    }

    prevStatus.current = order.status;
  }, [order?.status]);

  const requestPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return false;
  };

  const notificationSupported = "Notification" in window;
  const notificationPermission =
    notificationSupported ? Notification.permission : "denied";

  return { requestPermission, notificationPermission, notificationSupported };
}
