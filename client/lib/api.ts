import { getSupabaseClient } from "./supabase";
import { supabase } from "./supabase";

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
) {
  const headers = new Headers(init.headers);
  const isApiRequest =
    typeof input === "string" ? input.startsWith("/api/") : false;

  if (isApiRequest) {
    if (supabase) {
      const { data, error } = await getSupabaseClient().auth.getSession();
      if (error) throw error;
      if (data.session?.access_token) {
        headers.set("Authorization", `Bearer ${data.session.access_token}`);
      }
    }
  }

  return fetch(input, { ...init, headers });
}
