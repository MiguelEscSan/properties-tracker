import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { services } from "@/services";
import { SESSION_COOKIE } from "./session-cookie";

/** Starts a session for an owner. */
export async function startSession(userId: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });
}

/**
 * Server-side guard. The proxy only checks that a cookie exists; this confirms the
 * owner really exists before any protected page renders.
 */
export async function requireSession(): Promise<string> {
  const userId = (await cookies()).get(SESSION_COOKIE)?.value;
  const owners = await services.owners.list();
  if (!userId || !owners.some((o) => o.id === userId)) redirect("/login");
  return userId;
}
