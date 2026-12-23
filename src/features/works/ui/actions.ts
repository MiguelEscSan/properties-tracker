"use server";

import { revalidatePath } from "next/cache";
import { validateTransaction } from "@/shared/domain/allocation";
import { readText } from "@/shared/lib/form";
import { services } from "@/composition/services";
import type { Transaction, Work, WorksType } from "@/shared/domain/types";

interface WizardPayload {
  work: { name: string; startDate: string; endDate?: string; loanId?: string };
  expenses: { date: string; worksType: string; description: string; amount: number }[];
}

/**
 * Creates a works project from the three-step wizard: the project, its expenses
 * (optional) and the loan that finances it (optional).
 */
export async function createWorkWithExpenses(formData: FormData): Promise<void> {
  const payload = JSON.parse(readText(formData, "payload") || "{}") as WizardPayload;
  const { work: data, expenses = [] } = payload;

  if (!data?.name || !data?.startDate) throw new Error("Name and start date are required.");

  const work: Work = {
    id: crypto.randomUUID(),
    name: data.name,
    startDate: data.startDate,
    endDate: data.endDate || undefined,
    loanId: data.loanId || undefined,
  };

  const txs: Transaction[] = expenses.map((e) => ({
    id: crypto.randomUUID(),
    date: e.date,
    kind: "expense",
    scope: "works",
    workId: work.id,
    worksType: e.worksType as WorksType,
    description: e.description,
    amount: e.amount,
  }));

  // Validate everything before saving anything, so a bad line does not leave a half-created work.
  const worksAfter = [...(await services.works.list()), work];
  for (const tx of txs) {
    const problem = validateTransaction(tx, worksAfter);
    if (problem) throw new Error(`${tx.description}: ${problem}`);
  }

  await services.works.add(work);
  for (const tx of txs) await services.transactions.add(tx);
  revalidatePath("/works-and-loan");
  revalidatePath("/", "layout");
}
