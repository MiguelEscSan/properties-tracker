"use server";

import { revalidatePath } from "next/cache";
import { isOwnCategory, validateTransaction } from "@/shared/domain/allocation";
import { readOptionalText, readPositiveNumber, readText } from "@/shared/lib/form";
import { services } from "@/composition/services";
import type { OwnCategory, Scope, Transaction, WorksType } from "@/shared/domain/types";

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
