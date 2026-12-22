import { describe, expect, it } from "vitest";
import type { DataService } from "./contracts";
import type { Transaction } from "@/lib/types";

/**
 * Behaviour every DataService implementation must satisfy. Any backend (mock, Supabase)
 * runs this suite with its own factory, so switching backends cannot silently change behaviour.
 */
export function describeDataService(name: string, createService: () => DataService) {
  describe(`${name} implements DataService`, () => {
    it("returns owners and settings", async () => {
      const service = createService();
      const owners = await service.getOwners();
      const settings = await service.getSettings();
      expect(owners.length).toBeGreaterThan(0);
      expect(Object.keys(settings.partnerShares).length).toBeGreaterThan(0);
    });

    it("returns undefined for an unknown property", async () => {
      expect(await createService().getProperty("missing")).toBeUndefined();
    });

    it("persists an added transaction", async () => {
      const service = createService();
      const before = (await service.getTransactions()).length;
      const tx: Transaction = {
        id: "contract-test",
        date: "2026-01-01",
        kind: "income",
        propertyId: "p1",
        description: "test",
        amount: 1,
      };
      await service.addTransaction(tx);
      const after = await service.getTransactions();
      expect(after).toHaveLength(before + 1);
      expect(after.at(-1)).toMatchObject({ id: "contract-test", amount: 1 });
    });

    it("returns copies, so callers cannot mutate stored data", async () => {
      const service = createService();
      const [first] = await service.getProperties();
      first.name = "changed";
      const [again] = await service.getProperties();
      expect(again.name).not.toBe("changed");
    });
  });
}
