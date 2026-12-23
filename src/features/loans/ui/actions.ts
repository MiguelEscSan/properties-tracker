"use server";

import { revalidatePath } from "next/cache";
import { parseDecimal, readPositiveNumber, readText } from "@/shared/lib/form";
import { services } from "@/composition/services";
import type { Loan } from "@/shared/domain/types";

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
