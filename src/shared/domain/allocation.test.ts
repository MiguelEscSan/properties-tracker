import { describe, expect, it } from "vitest";
import {
  allocateTransaction,
  amortizationSchedule,
  getActiveProperties,
  getPropertyBalances,
  getRentStatus,
  isOwnCategory,
  monthlyPayment,
  splitBetweenPartners,
  validateTransaction,
} from "@/shared/domain/allocation";
import type { Property, Transaction, Work } from "@/shared/domain/types";

const properties: Property[] = [
  { id: "p1", name: "A", startDate: "2019-01-01" },
  { id: "p2", name: "B", startDate: "2021-03-01", endDate: "2026-06-30" },
];

const works: Work[] = [
  { id: "w1", name: "Fachada", startDate: "2025-03-01", endDate: "2026-04-30" },
];

describe("getActiveProperties", () => {
  it("includes the start date and excludes the end date", () => {
    expect(getActiveProperties(properties, "2026-06-29").map((p) => p.id)).toEqual(["p1", "p2"]);
    expect(getActiveProperties(properties, "2026-06-30").map((p) => p.id)).toEqual(["p1"]);
  });

  it("excludes properties not yet started", () => {
    expect(getActiveProperties(properties, "2018-12-31")).toEqual([]);
  });
});

describe("isOwnCategory", () => {
  it("accepts known categories and rejects others", () => {
    expect(isOwnCategory("repair")).toBe(true);
    expect(isOwnCategory("gardening")).toBe(false);
  });
});

describe("validateTransaction", () => {
  const base = { id: "t", date: "2026-01-10", description: "x", amount: 10 };

  it("requires a property for income", () => {
    const tx: Transaction = { ...base, kind: "income" };
    expect(validateTransaction(tx, works)).toMatch(/income must belong/);
  });

  it("requires a property and a category for own expenses", () => {
    expect(validateTransaction({ ...base, kind: "expense", scope: "own" }, works)).toMatch(
      /must name its property/,
    );
    expect(
      validateTransaction({ ...base, kind: "expense", scope: "own", propertyId: "p1" }, works),
    ).toMatch(/needs a category/);
  });

  it("rejects works expenses dated before their project starts", () => {
    const tx: Transaction = {
      ...base,
      kind: "expense",
      scope: "works",
      workId: "w1",
      date: "2025-01-01",
    };
    expect(validateTransaction(tx, works)).toMatch(/before its works project/);
  });

  it("rejects restricted common costs outside a running project", () => {
    const tx: Transaction = {
      ...base,
      kind: "expense",
      scope: "common",
      worksType: "insurance",
      workId: "w1",
      date: "2026-06-01",
    };
    expect(validateTransaction(tx, works)).toMatch(/only while their works project is running/);
  });

  it("accepts a valid common insurance cost during a running project", () => {
    const tx: Transaction = {
      ...base,
      kind: "expense",
      scope: "common",
      worksType: "insurance",
      workId: "w1",
      date: "2025-06-01",
    };
    expect(validateTransaction(tx, works)).toBeNull();
  });
});

describe("allocateTransaction", () => {
  it("assigns income and own expenses to their single property", () => {
    const tx: Transaction = { id: "t", date: "2026-01-10", kind: "income", propertyId: "p1", description: "", amount: 750 };
    expect(allocateTransaction(tx, properties)).toEqual({ p1: 750 });
  });

  it("splits company expenses equally among active properties on that date", () => {
    const tx: Transaction = { id: "t", date: "2026-01-10", kind: "expense", scope: "company", description: "", amount: 300 };
    expect(allocateTransaction(tx, properties)).toEqual({ p1: 150, p2: 150 });
  });

  it("returns nothing when no property is active", () => {
    const tx: Transaction = { id: "t", date: "2018-01-01", kind: "expense", scope: "company", description: "", amount: 300 };
    expect(allocateTransaction(tx, properties)).toEqual({});
  });
});

describe("getPropertyBalances", () => {
  it("computes income minus own, works and company costs for the year", () => {
    const txs: Transaction[] = [
      { id: "i", date: "2026-01-03", kind: "income", propertyId: "p1", description: "", amount: 1000 },
      { id: "o", date: "2026-02-05", kind: "expense", scope: "own", propertyId: "p1", category: "repair", description: "", amount: 100 },
      { id: "c", date: "2026-03-01", kind: "expense", scope: "company", description: "", amount: 200 },
      { id: "old", date: "2025-03-01", kind: "income", propertyId: "p1", description: "", amount: 999 },
    ];
    const [a] = getPropertyBalances(2026, properties, txs);
    expect(a).toMatchObject({ income: 1000, own: 100, company: 100, works: 0, balance: 800 });
  });
});

describe("splitBetweenPartners", () => {
  it("applies each partner's percentage", () => {
    expect(splitBetweenPartners(200, { nestor: 50, iballa: 25 })).toEqual({ nestor: 100, iballa: 50 });
  });
});

describe("monthlyPayment and amortizationSchedule", () => {
  it("handles zero interest by dividing evenly", () => {
    expect(monthlyPayment(1200, 0, 1)).toBe(100);
  });

  it("amortizes the principal to zero over the full term", () => {
    const rows = amortizationSchedule(100000, 3, 10, 120);
    expect(rows).toHaveLength(120);
    expect(rows[119].remaining).toBeCloseTo(0, 6);
    expect(rows[0].payment).toBeCloseTo(monthlyPayment(100000, 3, 10), 6);
  });
});

describe("getRentStatus", () => {
  const tenantProperty: Property = {
    id: "p1",
    name: "A",
    startDate: "2019-01-01",
    tenant: { name: "T", rent: 750, deposit: 750, paymentDay: 5, startDate: "2025-09-01" },
  };
  const rent: Transaction = { id: "r", date: "2026-12-03", kind: "income", propertyId: "p1", description: "", amount: 750 };

  it("reports no_tenant when the property has none", () => {
    expect(getRentStatus(properties[0], "2026-12", [], "2026-12-22").status).toBe("no_tenant");
  });

  it("reports paid when collected covers the rent", () => {
    expect(getRentStatus(tenantProperty, "2026-12", [rent], "2026-12-22").status).toBe("paid");
  });

  it("reports due before the payment day and overdue after it", () => {
    expect(getRentStatus(tenantProperty, "2026-12", [], "2026-12-04").status).toBe("due");
    expect(getRentStatus(tenantProperty, "2026-12", [], "2026-12-06").status).toBe("overdue");
  });
});
