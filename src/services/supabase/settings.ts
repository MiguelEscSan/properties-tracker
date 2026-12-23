import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Settings } from "@/lib/types";
import type { SettingsService } from "../settings/contract";

export function createSupabaseSettingsService(): SettingsService {
  return {
    async get(): Promise<Settings> {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("partner_share").select("owner_id, percent");
      if (error) throw new Error(`settings.get: ${error.message}`);
      const partnerShares: Record<string, number> = {};
      for (const row of (data ?? []) as { owner_id: string; percent: number }[]) {
        partnerShares[row.owner_id] = row.percent;
      }
      return { partnerShares };
    },
  };
}
