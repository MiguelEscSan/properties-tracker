import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Owner } from "@/lib/types";
import type { OwnersService } from "../owners/contract";

export function createSupabaseOwnersService(): OwnersService {
  return {
    async list(): Promise<Owner[]> {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("owner").select("id, name, role").order("name");
      if (error) throw new Error(`owners.list: ${error.message}`);
      return (data ?? []) as Owner[];
    },
  };
}
