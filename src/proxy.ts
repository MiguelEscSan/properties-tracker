import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/*
 * Optimistic check only: redirects requests without a session cookie to /login.
 * The real authorization happens in requireSession(), on the server.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.get(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Skip the login page, Next internals and any path with a file extension (assets).
  matcher: ["/((?!login|_next/|.*\\..*).*)"],
};
