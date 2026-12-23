import { seedOwners } from "@/shared/infrastructure/mock/seed";
import type { AuthService } from "@/features/auth/application/port";

/* Demo only: one shared password for every seeded owner. Replace with the real provider. */
const DEMO_PASSWORD = "demo";

export function createMockAuthService(): AuthService {
  return {
    async signIn(login, password) {
      // The demo credentials must never work in a production build.
      if (process.env.NODE_ENV === "production") return null;
      if (password !== DEMO_PASSWORD) return null;
      const owner = seedOwners.find((o) => o.id === login);
      return owner ? structuredClone(owner) : null;
    },
    async signOut() {
      // Nothing to end: the signed session cookie is removed by endSession().
    },
  };
}
