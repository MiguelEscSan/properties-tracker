import { Suspense, type ReactNode } from "react";
import Sidebar from "@/shared/ui/Sidebar";
import { requireSession } from "@/features/auth/session";
import { signOutAction } from "@/features/auth/ui/actions";

/* Every page here reads the signed-in user's data, so navigation is not validated as instant. */
export const instant = false;

/* The guard reads the session cookie, so it runs inside Suspense to keep the rest of the route static-friendly. */
async function GuardedShell({ children }: { children: ReactNode }) {
  await requireSession();
  return (
    <div className="flex min-h-screen">
      <Sidebar signOut={signOutAction} />
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-10">{children}</main>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <GuardedShell>{children}</GuardedShell>
    </Suspense>
  );
}
