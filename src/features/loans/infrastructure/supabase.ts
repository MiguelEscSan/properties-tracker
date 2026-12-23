import { createSupabaseServerClient } from "@/shared/infrastructure/supabase/server";
import type { Loan } from "@/shared/domain/types";
import type { LoansService } from "@/features/loans/application/port";

interface LoanRow {
  id: string;
  name: string;
  principal: number;
  annual_rate: number;
  years: number;
  start_date: string;
}

export function createSupabaseLoansService(): LoansService {
  return {
    async list() {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("loan").select("*").order("start_date");
      if (error) throw new Error(`loans.list: ${error.message}`);
      return ((data ?? []) as LoanRow[]).map((r) => ({
        id: r.id,
        name: r.name,
        principal: r.principal,
        annualRate: r.annual_rate,
        years: r.years,
        startDate: r.start_date,
      }));
    },
    async add(loan: Loan) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.from("loan").insert({
        id: loan.id,
        name: loan.name,
        principal: loan.principal,
        annual_rate: loan.annualRate,
        years: loan.years,
        start_date: loan.startDate,
      });
      if (error) throw new Error(`loans.add: ${error.message}`);
    },
  };
}
