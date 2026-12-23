import { describe, expect, it } from "vitest";
import { summarizeYear } from "@/shared/domain/summary";
import type { Transaction } from "@/shared/domain/types";

const txs: Transaction[] = [
  { id: "i1", date: "2026-01-03", kind: "income", propertyId: "p1", description: "", amount: 750 },
  { id: "c1", date: "2026-02-01", kind: "expense", scope: "common", description: "", amount: 100 },
  { id: "w1", date: "2026-03-01", kind: "expense", scope: "works", workId: "w1", description: "", amount: 300 },
  { id: "co1", date: "2026-04-01", kind: "expense", scope: "company", description: "", amount: 200 },
  { id: "old", date: "2025-04-01", kind: "income", propertyId: "p1", description: "", amount: 999 },
];

describe("summarizeYear", () => {
  it("totals only transactions of the requested year", () => {
    const s = summarizeYear(2026, txs, { partnerShares: { nestor: 50, iballa: 50 } });
    expect(s.income).toBe(750);
    expect(s.commonAndWorks).toBe(400);
    expect(s.companyTotal).toBe(200);
  });

  it("splits the company total between partners by their percentages", () => {
    const s = summarizeYear(2026, txs, { partnerShares: { nestor: 50, iballa: 25 } });
    expect(s.partnerShares).toEqual({ nestor: 100, iballa: 50 });
  });
});
