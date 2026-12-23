import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { services } from "@/composition/services";
import { createSupabaseServerClient } from "@/shared/infrastructure/supabase/server";
import { dataBackend } from "@/shared/lib/data-backend";
import { SESSION_COOKIE } from "@/features/auth/infrastructure/session-cookie";
import { createSessionToken, readSessionToken } from "@/features/auth/infrastructure/session-token";

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required to sign sessions.");
  return secret;
}

/** Starts a session for an owner. The cookie value is signed, so it cannot be forged. */
export async function startSession(userId: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, createSessionToken(userId, sessionSecret()), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });
}

/** Removes the session cookie used by the mock backend. */
export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Server-side guard. The proxy only checks that a cookie exists; this verifies the
 * signature and that the owner really exists before any protected page renders.
 */
export async function requireSession(): Promise<void> {
  if (dataBackend === "supabase") {
    // Token checks read the clock; mark the route as request-time so it is not prerendered.
    await connection();
    // getUser() verifies the token with Supabase Auth; getSession() only reads the cookie.
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) redirect("/login");
    return;
  }
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = value ? readSessionToken(value, sessionSecret()) : undefined;
  const owners = await services.owners.list();
  if (!userId || !owners.some((o) => o.id === userId)) redirect("/login");
}
