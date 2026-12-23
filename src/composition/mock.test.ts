import { describe, expect, it } from "vitest";
import { createMockLoansService } from "@/features/loans/infrastructure/mock";
import { createMockOwnersService } from "@/features/owners/infrastructure/mock";
import { createMockPropertiesService } from "@/features/properties/infrastructure/mock";
import { createMockSettingsService } from "@/features/settings/infrastructure/mock";
import { createMockTransactionsService } from "@/features/transactions/infrastructure/mock";
import { createMockWorksService } from "@/features/works/infrastructure/mock";
import type { Transaction } from "@/shared/domain/types";

describe("mock services", () => {
  it("owners and settings return seed data", async () => {
    expect((await createMockOwnersService().list()).length).toBeGreaterThan(0);
    expect(Object.keys((await createMockSettingsService().get()).partnerShares)).toHaveLength(2);
  });

  it("properties.get returns undefined for an unknown id", async () => {
    expect(await createMockPropertiesService().get("missing")).toBeUndefined();
  });

  it("properties.list returns copies, so callers cannot mutate stored data", async () => {
    const service = createMockPropertiesService();
    const [first] = await service.list();
    first.name = "changed";
    const [again] = await service.list();
    expect(again.name).not.toBe("changed");
  });

  it("transactions.add persists a transaction within its own instance", async () => {
    const service = createMockTransactionsService();
    const before = (await service.list()).length;
    const tx: Transaction = { id: "t-test", date: "2026-01-01", kind: "income", propertyId: "p1", description: "x", amount: 1 };
    await service.add(tx);
    const after = await service.list();
    expect(after).toHaveLength(before + 1);
    expect(after.at(-1)).toMatchObject({ id: "t-test" });
  });

  it("works and loans accept adds in their own instances", async () => {
    const works = createMockWorksService();
    const loans = createMockLoansService();
    await works.add({ id: "w-test", name: "w", startDate: "2026-01-01" });
    await loans.add({ id: "l-test", name: "l", principal: 1, annualRate: 1, years: 1, startDate: "2026-01-01" });
    expect((await works.list()).at(-1)?.id).toBe("w-test");
    expect((await loans.list()).at(-1)?.id).toBe("l-test");
  });
});
