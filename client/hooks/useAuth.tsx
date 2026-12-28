import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { User } from "@shared/api";
import { apiFetch } from "../lib/api";
import { getSupabaseClient, supabase } from "../lib/supabase";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  configurationError: string | null;
  login: (email: string, password: string) => Promise<
    | { success: true; user: User }
    | { success: false; error: string }
  >;
  signup: (data: SignupData) => Promise<{ success: boolean; error?: string; confirmationRequired?: boolean }>;
  logout: () => Promise<void>;
}

export interface SignupData {
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  role: User["role"];
}

const AuthContext = createContext<AuthContextType | null>(null);

async function fetchCurrentProfile(): Promise<User> {
  const response = await apiFetch("/api/auth/me");
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Could not load your account profile.");
  }
  return response.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [configurationError, setConfigurationError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setConfigurationError("Supabase client settings are missing. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY values.");
      setIsLoading(false);
      return;
    }

    let active = true;
    const client = getSupabaseClient();
    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (!session) {
        setUser(null);
        return;
      }
      window.setTimeout(() => {
        fetchCurrentProfile()
          .then((profile) => {
            if (active) setUser(profile);
          })
          .catch((error: Error) => {
            if (active) {
              setUser(null);
              setConfigurationError(error.message);
            }
          });
      }, 0);
    });

    client.auth.getSession()
      .then(async ({ data, error }) => {
        if (error) throw error;
        if (data.session) {
          const profile = await fetchCurrentProfile();
          if (active) setUser(profile);
        }
      })
      .catch((error: Error) => {
        if (active) setConfigurationError(error.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login: AuthContextType["login"] = async (email, password) => {
    try {
      const client = getSupabaseClient();
      const { error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { success: false, error: error.message };

      let profile: User;
      try {
        profile = await fetchCurrentProfile();
      } catch (error) {
        const { error: signOutError } = await client.auth.signOut();
        if (signOutError) console.error("Could not clear session without a valid app profile.", signOutError);
        setUser(null);
        throw error;
      }

      setConfigurationError(null);
      setUser(profile);
      return { success: true, user: profile };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Sign in failed.",
      };
    }
  };

  const signup: AuthContextType["signup"] = async (data) => {
    if (data.role !== "customer") {
      return {
        success: false,
        error: "Staff accounts must be provisioned by a restaurant administrator.",
      };
    }
    try {
      const client = getSupabaseClient();
      const { data: result, error } = await client.auth.signUp({
        email: data.email.trim().toLowerCase(),
        password: data.password,
        options: {
          data: {
            name: data.name.trim(),
            phone: data.phone.trim(),
            address: data.address?.trim() || "",
          },
        },
      });
      if (error) return { success: false, error: error.message };
      if (!result.session) {
        return { success: true, confirmationRequired: true };
      }
      const profile = await fetchCurrentProfile();
      setUser(profile);
      setConfigurationError(null);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Account creation failed.",
      };
    }
  };

  const logout = async () => {
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, configurationError, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
