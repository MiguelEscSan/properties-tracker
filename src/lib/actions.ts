"use server";

import { revalidatePath } from "next/cache";
import { isOwnCategory, validateTransaction } from "./allocation";
import { addLoan, addTransaction, addWork, getWorks } from "./db";
import type {
  Loan,
  OwnCategory,
  Scope,
  Transaction,
  Work,
  WorksType,
} from "./types";

// Form values arrive as strings: read them safely.
function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function positiveNumber(formData: FormData, key: string): number {
  const value = Number(text(formData, key).replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`«${key}» must be a positive number.`);
  }
  return value;
}

function optional(formData: FormData, key: string): string | undefined {
  return text(formData, key) || undefined;
}

/** Records an income, an own expense, a common expense, a works expense or a company expense. */
export async function createTransaction(formData: FormData): Promise<void> {
  const scope = text(formData, "scope") as Scope | "income";
  const categoryText = text(formData, "category");

  const tx: Transaction = {
    id: crypto.randomUUID(),
    date: text(formData, "date"),
    kind: scope === "income" ? "income" : "expense",
    description: text(formData, "description"),
    amount: positiveNumber(formData, "amount"),
    propertyId: optional(formData, "propertyId"),
    workId: optional(formData, "workId"),
    worksType: optional(formData, "worksType") as WorksType | undefined,
  };

  if (scope !== "income") {
    tx.scope = scope;
    if (scope === "own" && isOwnCategory(categoryText)) {
      tx.category = categoryText as OwnCategory;
    }
    if (scope === "company") {
      tx.paidBy = text(formData, "paidBy") || undefined;
      tx.deductible = text(formData, "deductible") === "on";
    }
  }

  if (!tx.date || !tx.description) throw new Error("Date and description are required.");

  const problem = validateTransaction(tx, await getWorks());
  if (problem) throw new Error(problem);

  await addTransaction(tx);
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
  const payload = JSON.parse(text(formData, "payload") || "{}") as WizardPayload;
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
  const worksAfter = [...(await getWorks()), work];
  for (const tx of txs) {
    const problem = validateTransaction(tx, worksAfter);
    if (problem) throw new Error(`${tx.description}: ${problem}`);
  }

  await addWork(work);
  for (const tx of txs) await addTransaction(tx);
  revalidatePath("/works-and-loan");
  revalidatePath("/", "layout");
}

/** Creates a loan. Several can run at the same time. */
export async function createLoan(formData: FormData): Promise<void> {
  const loan: Loan = {
    id: crypto.randomUUID(),
    name: text(formData, "name"),
    principal: positiveNumber(formData, "principal"),
    annualRate: Number(text(formData, "annualRate").replace(",", ".")),
    years: positiveNumber(formData, "years"),
    startDate: text(formData, "startDate"),
  };
  if (!loan.name || !loan.startDate) throw new Error("Name and start date are required.");
  await addLoan(loan);
  revalidatePath("/works-and-loan");
}
