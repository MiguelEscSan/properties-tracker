import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseEnv } from "@/shared/infrastructure/supabase/config";
import type { Database } from "@/shared/infrastructure/supabase/database.types";

/** Server client bound to the current request cookies, so RLS applies to the logged-in user. */
export async function createSupabaseServerClient() {
  // The Supabase client reads the clock; mark the render as request-time so it is not prerendered.
  await connection();
  const { url, anonKey } = supabaseEnv();
  const cookieStore = await cookies();
  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}
