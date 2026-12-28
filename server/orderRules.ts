import type { OrderStatus } from "../shared/api.js";

const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["payment_under_review", "payment_confirmed", "cancelled"],
  pending_confirmation: ["preparing", "cancelled"],
  payment_under_review: ["payment_confirmed", "cancelled"],
  payment_confirmed: ["preparing", "cancelled"],
  preparing: ["assigned_to_rider", "cancelled"],
  assigned_to_rider: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function canTransitionOrder(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus
) {
  return NEXT_STATUSES[currentStatus].includes(nextStatus);
}
