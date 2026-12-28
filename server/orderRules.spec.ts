import { describe, expect, it } from "vitest";
import { canTransitionOrder } from "./orderRules";

describe("order status transitions", () => {
  it("allows normal kitchen and delivery progress", () => {
    expect(canTransitionOrder("pending_confirmation", "preparing")).toBe(true);
    expect(canTransitionOrder("payment_confirmed", "preparing")).toBe(true);
    expect(canTransitionOrder("preparing", "assigned_to_rider")).toBe(true);
    expect(canTransitionOrder("assigned_to_rider", "out_for_delivery")).toBe(true);
    expect(canTransitionOrder("out_for_delivery", "delivered")).toBe(true);
  });

  it("rejects skipping steps and changing terminal orders", () => {
    expect(canTransitionOrder("pending_confirmation", "payment_confirmed")).toBe(false);
    expect(canTransitionOrder("pending_confirmation", "delivered")).toBe(false);
    expect(canTransitionOrder("payment_confirmed", "delivered")).toBe(false);
    expect(canTransitionOrder("delivered", "cancelled")).toBe(false);
    expect(canTransitionOrder("cancelled", "preparing")).toBe(false);
  });
});
