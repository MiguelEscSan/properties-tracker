import type { Owner } from "@/lib/types";

/** Verifies credentials. Session cookies are handled by the app layer, not by this contract. */
export interface AuthService {
  /** Returns the owner when the credentials are valid, otherwise null. */
  signIn(userId: string, password: string): Promise<Owner | null>;
}
