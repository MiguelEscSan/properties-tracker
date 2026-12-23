"use server";

import { revalidatePath } from "next/cache";
import { isOwnCategory, validateTransaction } from "@/shared/domain/allocation";
import { parseDecimal, readOptionalText, readPositiveNumber, readText } from "@/shared/lib/form";
import { services } from "@/composition/services";
import type {
  Loan,
  OwnCategory,
  Scope,
  Transaction,
  Work,
  WorksType,
} from "@/shared/domain/types";

/** Records an income, an own expense, a common expense, a works expense or a company expense. */
export async function createTransaction(formData: FormData): Promise<void> {
  const scope = readText(formData, "scope") as Scope | "income";
  const categoryText = readText(formData, "category");

  const tx: Transaction = {
    id: crypto.randomUUID(),
    date: readText(formData, "date"),
    kind: scope === "income" ? "income" : "expense",
    description: readText(formData, "description"),
    amount: readPositiveNumber(formData, "amount"),
    propertyId: readOptionalText(formData, "propertyId"),
    workId: readOptionalText(formData, "workId"),
    worksType: readOptionalText(formData, "worksType") as WorksType | undefined,
  };

  if (scope !== "income") {
    tx.scope = scope;
    if (scope === "own" && isOwnCategory(categoryText)) {
      tx.category = categoryText as OwnCategory;
    }
    if (scope === "company") {
      tx.paidBy = readText(formData, "paidBy") || undefined;
      tx.deductible = readText(formData, "deductible") === "on";
    }
  }

  if (!tx.date || !tx.description) throw new Error("Date and description are required.");

  const problem = validateTransaction(tx, await services.works.list());
  if (problem) throw new Error(problem);

  await services.transactions.add(tx);
  revalidatePath("/", "layout");
}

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

/** Creates a loan. Several can run at the same time. */
export async function createLoan(formData: FormData): Promise<void> {
  const loan: Loan = {
    id: crypto.randomUUID(),
    name: readText(formData, "name"),
    principal: readPositiveNumber(formData, "principal"),
    annualRate: parseDecimal(readText(formData, "annualRate")),
    years: readPositiveNumber(formData, "years"),
    startDate: readText(formData, "startDate"),
  };
  if (!loan.name || !loan.startDate) throw new Error("Name and start date are required.");
  await services.loans.add(loan);
  revalidatePath("/works-and-loan");
}
