import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Owner } from "@/lib/types";
import type { AuthService } from "../auth/contract";

/**
 * Signs in with email and password through Supabase Auth. The session cookies
 * are written by the server client. Only logins linked to an owner are allowed here.
 */
export function createSupabaseAuthService(): AuthService {
  return {
    async signIn(email, password): Promise<Owner | null> {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) return null;

      const { data: profile } = await supabase
        .from("profiles")
        .select("owner_id")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!profile?.owner_id) {
        await supabase.auth.signOut();
        return null;
      }

      const { data: owner } = await supabase
        .from("owner")
        .select("id, name, role")
        .eq("id", profile.owner_id)
        .single();
      return (owner as Owner | null) ?? null;
    },
  };
}
