import { User } from "@shared/api";

export function getRoleHomePath(role: User["role"]) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "rider") return "/rider/dashboard";
  return "/";
}

export function getPostLoginPath(
  role: User["role"],
  requestedPath?: string | null
) {
  const defaultPath = getRoleHomePath(role);
  if (!requestedPath) return defaultPath;

  const appOrigin = "https://zeplynk.local";
  let target: URL;
  try {
    target = new URL(requestedPath, appOrigin);
  } catch {
    return defaultPath;
  }

  if (target.origin !== appOrigin || target.pathname === "/login") {
    return defaultPath;
  }

  const isAdminPath = target.pathname === "/admin" || target.pathname.startsWith("/admin/");
  const isRiderPath = target.pathname === "/rider" || target.pathname.startsWith("/rider/");

  if (role === "admin" && isAdminPath) return `${target.pathname}${target.search}${target.hash}`;
  if (role === "rider" && isRiderPath) return `${target.pathname}${target.search}${target.hash}`;
  if (role === "customer" && !isAdminPath && !isRiderPath) {
    return `${target.pathname}${target.search}${target.hash}`;
  }

  return defaultPath;
}
