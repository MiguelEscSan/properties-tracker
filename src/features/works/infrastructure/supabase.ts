import { createSupabaseServerClient } from "@/shared/infrastructure/supabase/server";
import type { Work } from "@/shared/domain/types";
import type { WorksService } from "@/features/works/application/port";

interface WorkRow {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  loan_id: string | null;
}

export function createSupabaseWorksService(): WorksService {
  return {
    async list() {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("work").select("*").order("start_date");
      if (error) throw new Error(`works.list: ${error.message}`);
      return ((data ?? []) as WorkRow[]).map(
        (r): Work => ({
          id: r.id,
          name: r.name,
          startDate: r.start_date,
          endDate: r.end_date ?? undefined,
          loanId: r.loan_id ?? undefined,
        }),
      );
    },
    async add(work) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.from("work").insert({
        id: work.id,
        name: work.name,
        start_date: work.startDate,
        end_date: work.endDate ?? null,
        loan_id: work.loanId ?? null,
      });
      if (error) throw new Error(`works.add: ${error.message}`);
    },
  };
}
