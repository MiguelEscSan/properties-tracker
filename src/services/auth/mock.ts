import { seedOwners } from "../mock/seed";
import type { AuthService } from "./contract";

/* Demo only: one shared password for every seeded owner. Replace with the real provider. */
const DEMO_PASSWORD = "demo";

export function createMockAuthService(): AuthService {
  return {
    async signIn(userId, password) {
      // The demo credentials must never work in a production build.
      if (process.env.NODE_ENV === "production") return null;
      if (password !== DEMO_PASSWORD) return null;
      const owner = seedOwners.find((o) => o.id === userId);
      return owner ? structuredClone(owner) : null;
    },
  };
}
