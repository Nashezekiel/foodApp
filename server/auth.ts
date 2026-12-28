import type { NextFunction, Request, Response } from "express";
import { supabaseAdmin, supabaseAuth } from "./supabase.js";
import type { User } from "../shared/api.js";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: User["role"];
  name: string;
  phone: string;
  address?: string;
  vehicleType?: User["vehicleType"];
  createdAt: string;
}

declare global {
  namespace Express {
    interface Request {
      actor?: AuthenticatedUser;
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!supabaseAuth || !supabaseAdmin) {
    res.status(503).json({ error: "Authentication is not configured on the server." });
    return;
  }

  const authorization = req.header("authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";

  if (!token) {
    res.status(401).json({ error: "Sign in is required." });
    return;
  }

  const { data, error } = await supabaseAuth.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({ error: "Your session is invalid or expired." });
    return;
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, email, role, name, phone, address, vehicle_type, created_at")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    next(profileError);
    return;
  }
  if (!profile || !["customer", "admin", "rider"].includes(profile.role)) {
    res.status(403).json({ error: "A valid application profile is required." });
    return;
  }

  req.actor = {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    name: profile.name,
    phone: profile.phone,
    address: profile.address || undefined,
    vehicleType: profile.vehicle_type || undefined,
    createdAt: profile.created_at,
  };
  next();
}

export async function authenticateOptional(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authorization = req.header("authorization") || "";
  if (!authorization) {
    next();
    return;
  }
  await authenticate(req, res, next);
}

export function requireRole(...roles: User["role"][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.actor || !roles.includes(req.actor.role)) {
      res.status(403).json({ error: "You do not have permission to perform this action." });
      return;
    }
    next();
  };
}
