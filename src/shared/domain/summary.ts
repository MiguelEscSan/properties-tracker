import { splitBetweenPartners } from "@/shared/domain/allocation";
import type { Settings, Transaction } from "@/shared/domain/types";

export interface YearSummary {
  income: number;
  commonAndWorks: number;
  companyTotal: number;
  partnerShares: Record<string, number>;
}

/** Yearly totals shown on the overview: income, common/works costs, company costs and each partner's share. */
export function summarizeYear(
  year: number,
  transactions: Transaction[],
  settings: Settings,
): YearSummary {
  const inYear = transactions.filter((t) => t.date.startsWith(String(year)));
  const sumWhere = (predicate: (t: Transaction) => boolean) =>
    inYear.filter(predicate).reduce((s, t) => s + t.amount, 0);

  const companyTotal = sumWhere((t) => t.scope === "company");

  return {
    income: sumWhere((t) => t.kind === "income"),
    commonAndWorks: sumWhere((t) => t.scope === "common" || t.scope === "works"),
    companyTotal,
    partnerShares: splitBetweenPartners(companyTotal, settings.partnerShares),
  };
}
