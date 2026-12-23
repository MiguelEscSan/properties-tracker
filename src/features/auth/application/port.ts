import type { Owner } from "@/shared/domain/types";

/** Verifies credentials. The login is an owner id with the mock backend, or an email with Supabase. */
export interface AuthService {
  /** Returns the owner when the credentials are valid, otherwise null. */
  signIn(login: string, password: string): Promise<Owner | null>;
  /** Ends the provider session. The mock has none; the session cookie is cleared by the action. */
  signOut(): Promise<void>;
}
