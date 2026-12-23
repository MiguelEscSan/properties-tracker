import { describe, expect, it } from "vitest";
import { summarizeDeductibles } from "./deductible";
import type { Transaction } from "@/shared/domain/types";

const shares = { miguel: 50, ana: 50 };

function expense(over: Partial<Transaction>): Transaction {
  return {
    id: crypto.randomUUID(),
    date: "2026-03-10",
    kind: "expense",
    scope: "company",
    description: "Gasto",
    amount: 100,
    deductible: true,
    paidBy: "miguel",
    ...over,
  } as Transaction;
}

describe("summarizeDeductibles", () => {
  it("sums deductible company expenses of the year", () => {
    const txs = [
      expense({ amount: 100, paidBy: "miguel" }),
      expense({ amount: 60, paidBy: "ana" }),
      expense({ amount: 999, deductible: false }),
      expense({ amount: 999, date: "2025-03-10" }),
    ];
    const result = summarizeDeductibles(txs, 2026, shares);
    expect(result.deductible).toHaveLength(2);
    expect(result.total).toBe(160);
  });

  it("gives an expense paid by one partner fully to that partner", () => {
    const result = summarizeDeductibles([expense({ amount: 100, paidBy: "miguel" })], 2026, shares);
    expect(result.perPartner).toEqual({ miguel: 100 });
  });

  it("splits a 'both' expense by the partner shares", () => {
    const result = summarizeDeductibles(
      [expense({ amount: 100, paidBy: "both" }), expense({ amount: 60, paidBy: "ana" })],
      2026,
      { miguel: 70, ana: 30 },
    );
    expect(result.perPartner.miguel).toBeCloseTo(70);
    expect(result.perPartner.ana).toBeCloseTo(30 + 60);
  });
});
