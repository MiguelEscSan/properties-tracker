import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { dataBackend } from "@/shared/lib/data-backend";
import { supabaseEnv } from "@/shared/infrastructure/supabase/config";
import type { Database } from "@/shared/infrastructure/supabase/database.types";
import { SESSION_COOKIE } from "@/features/auth/infrastructure/session-cookie";

/*
 * Optimistic check only. With Supabase it also refreshes the session cookies,
 * which is required so sessions do not expire without notice. The real
 * authorization happens in requireSession() and in the RLS policies.
 */
export async function proxy(request: NextRequest) {
  if (dataBackend === "supabase") return supabaseProxy(request);

  if (!request.cookies.get(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

async function supabaseProxy(request: NextRequest) {
  const { url, anonKey } = supabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.redirect(new URL("/login", request.url));
  return response;
}

export const config = {
  // Skip the login page, Next internals and any path with a file extension (assets).
  matcher: ["/((?!login|_next/|.*\\..*).*)"],
};
