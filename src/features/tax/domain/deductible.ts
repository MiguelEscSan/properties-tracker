import { splitBetweenPartners } from "@/shared/domain/allocation";
import type { Transaction } from "@/shared/domain/types";

export interface DeductibleSummary {
  /** Company expenses marked deductible in the year, in the order received. */
  deductible: Transaction[];
  total: number;
  /** Amount each partner carries. "both" expenses follow the partner shares. */
  perPartner: Record<string, number>;
}

/** Deductible company expenses of one year and what each partner carries. */
export function summarizeDeductibles(
  transactions: Transaction[],
  year: number,
  partnerShares: Record<string, number>,
): DeductibleSummary {
  const deductible = transactions.filter(
    (t) =>
      t.kind === "expense" &&
      t.scope === "company" &&
      t.deductible === true &&
      t.date.startsWith(String(year)),
  );
  const total = deductible.reduce((sum, t) => sum + t.amount, 0);

  // Expenses paid by one partner count fully for them; "both" follows the shares.
  const perPartner: Record<string, number> = {};
  for (const t of deductible) {
    if (t.paidBy === "both") {
      for (const [id, amount] of Object.entries(splitBetweenPartners(t.amount, partnerShares))) {
        perPartner[id] = (perPartner[id] ?? 0) + amount;
      }
    } else if (t.paidBy) {
      perPartner[t.paidBy] = (perPartner[t.paidBy] ?? 0) + t.amount;
    }
  }

  return { deductible, total, perPartner };
}
