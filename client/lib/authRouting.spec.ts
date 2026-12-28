import { describe, expect, it } from "vitest";
import { getPostLoginPath, getRoleHomePath } from "./authRouting";

describe("authentication routing", () => {
  it("sends each account type to its own home", () => {
    expect(getRoleHomePath("customer")).toBe("/");
    expect(getRoleHomePath("admin")).toBe("/admin/dashboard");
    expect(getRoleHomePath("rider")).toBe("/rider/dashboard");
  });

  it("preserves requested pages only within the account's own area", () => {
    expect(getPostLoginPath("admin", "/admin/kitchen")).toBe("/admin/kitchen");
    expect(getPostLoginPath("rider", "/rider/dashboard")).toBe("/rider/dashboard");
    expect(getPostLoginPath("customer", "/my-orders")).toBe("/my-orders");
    expect(getPostLoginPath("customer", "/admin/dashboard")).toBe("/");
    expect(getPostLoginPath("rider", "/admin/dashboard")).toBe("/rider/dashboard");
  });

  it("rejects external redirects and the login page itself", () => {
    expect(getPostLoginPath("customer", "https://example.com")).toBe("/");
    expect(getPostLoginPath("admin", "//example.com")).toBe("/admin/dashboard");
    expect(getPostLoginPath("rider", "/login?redirect=/rider/dashboard")).toBe("/rider/dashboard");
  });
});
