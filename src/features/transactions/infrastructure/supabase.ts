import { createSupabaseServerClient } from "@/shared/infrastructure/supabase/server";
import type { Transaction } from "@/shared/domain/types";
import type { TransactionsService } from "@/features/transactions/application/port";

interface TransactionRow {
  id: string;
  date: string;
  kind: Transaction["kind"];
  scope: Transaction["scope"] | null;
  property_id: string | null;
  work_id: string | null;
  loan_id: string | null;
  category: Transaction["category"] | null;
  works_type: Transaction["worksType"] | null;
  description: string;
  amount: number;
  paid_by: string | null;
  deductible: boolean | null;
}

function toTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    date: row.date,
    kind: row.kind,
    scope: row.scope ?? undefined,
    propertyId: row.property_id ?? undefined,
    workId: row.work_id ?? undefined,
    loanId: row.loan_id ?? undefined,
    category: row.category ?? undefined,
    worksType: row.works_type ?? undefined,
    description: row.description,
    amount: row.amount,
    paidBy: row.paid_by ?? undefined,
    deductible: row.deductible ?? undefined,
  };
}

function toRow(tx: Transaction): Omit<TransactionRow, "id"> & { id?: string } {
  return {
    id: tx.id,
    date: tx.date,
    kind: tx.kind,
    scope: tx.scope ?? null,
    property_id: tx.propertyId ?? null,
    work_id: tx.workId ?? null,
    loan_id: tx.loanId ?? null,
    category: tx.category ?? null,
    works_type: tx.worksType ?? null,
    description: tx.description,
    amount: tx.amount,
    paid_by: tx.paidBy ?? null,
    deductible: tx.deductible ?? null,
  };
}

export function createSupabaseTransactionsService(): TransactionsService {
  return {
    async list() {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("transaction").select("*").order("date");
      if (error) throw new Error(`transactions.list: ${error.message}`);
      return ((data ?? []) as TransactionRow[]).map(toTransaction);
    },
    async add(tx) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.from("transaction").insert(toRow(tx));
      if (error) throw new Error(`transactions.add: ${error.message}`);
    },
  };
}
