import { createSupabaseServerClient } from "@/shared/infrastructure/supabase/server";
import type { Owner } from "@/shared/domain/types";
import type { OwnersService } from "@/features/owners/application/port";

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
