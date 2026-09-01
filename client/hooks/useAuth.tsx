import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User } from "@shared/api";

const STORAGE_KEY = "zeplynk_user";
const USERS_KEY = "zeplynk_users";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, role: User["role"], pin?: string) => { success: boolean; error?: string };
  signup: (data: SignupData) => { success: boolean; error?: string };
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export interface SignupData {
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  role: User["role"];
  vehicleType?: User["vehicleType"];
  pin?: string;
}

const ADMIN_PIN = (import.meta.env.ADMIN_PIN as string) || (import.meta.env.VITE_ADMIN_PIN as string) || "1234";
const RIDER_PIN = (import.meta.env.RIDER_PIN as string) || (import.meta.env.VITE_RIDER_PIN as string) || "5678";

export const DEMO_CREDENTIALS = {
  customer: { email: "customer@zeplynk.com", password: "customer123" },
  admin: { email: "admin@zeplynk.com", password: "admin123" },
  rider: { email: "rider@zeplynk.com", password: "rider123" },
} as const;

const AuthContext = createContext<AuthContextType | null>(null);

function getStoredUsers(): (User & { password: string })[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: (User & { password: string })[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function seedDemoUsers() {
  const existingUsers = getStoredUsers();
  const demoUsers = [
    {
      id: "demo_customer",
      name: "Demo Customer",
      email: DEMO_CREDENTIALS.customer.email,
      phone: "+2348000000000",
      address: "12 Demo Street, Kaduna",
      role: "customer" as const,
      password: DEMO_CREDENTIALS.customer.password,
      createdAt: new Date().toISOString(),
    },
    {
      id: "demo_admin",
      name: "Demo Admin",
      email: DEMO_CREDENTIALS.admin.email,
      phone: "+2348000000001",
      role: "admin" as const,
      password: DEMO_CREDENTIALS.admin.password,
      createdAt: new Date().toISOString(),
    },
    {
      id: "demo_rider",
      name: "Demo Rider",
      email: DEMO_CREDENTIALS.rider.email,
      phone: "+2348000000002",
      role: "rider" as const,
      password: DEMO_CREDENTIALS.rider.password,
      createdAt: new Date().toISOString(),
    },
  ];

  const existingEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
  const missingUsers = demoUsers.filter((u) => !existingEmails.has(u.email.toLowerCase()));

  if (missingUsers.length > 0) {
    saveUsers([...existingUsers, ...missingUsers]);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      seedDemoUsers();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setIsLoading(false);
  }, []);

  const persistUser = (u: User) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
  };

  const signup = (data: SignupData): { success: boolean; error?: string } => {
    if (data.role === "admin" && data.pin !== ADMIN_PIN) {
      return { success: false, error: "Invalid Admin PIN. Please verify with your administrator." };
    }
    if (data.role === "rider" && data.pin !== RIDER_PIN) {
      return { success: false, error: "Invalid Rider PIN. Please verify with your fleet manager." };
    }

    const users = getStoredUsers();

    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, error: "An account with this email already exists. Please log in." };
    }

    const newUser: User & { password: string } = {
      id: `user_${Date.now()}`,
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      phone: data.phone.trim(),
      address: data.address?.trim(),
      role: data.role,
      vehicleType: data.vehicleType,
      createdAt: new Date().toISOString(),
      password: data.password,
    };

    saveUsers([...users, newUser]);

    const { password: _pw, ...publicUser } = newUser;
    void _pw;
    persistUser(publicUser);

    return { success: true };
  };

  const login = (
    email: string,
    password: string,
    role: User["role"],
    pin?: string
  ): { success: boolean; error?: string } => {
    if (role === "admin" && pin !== ADMIN_PIN) {
      return { success: false, error: "Invalid Admin PIN." };
    }
    if (role === "rider" && pin !== RIDER_PIN) {
      return { success: false, error: "Invalid Rider PIN." };
    }

    const users = getStoredUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        u.role === role
    );

    if (!found) {
      return {
        success: false,
        error: "Incorrect email, password, or role. Please try again.",
      };
    }

    const { password: _pw, ...publicUser } = found;
    void _pw;
    persistUser(publicUser);
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    persistUser(updated);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
