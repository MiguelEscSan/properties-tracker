import { seedLoans } from "../mock/seed";
import type { LoansService } from "./contract";

export function createMockLoansService(): LoansService {
  let loans = structuredClone(seedLoans);
  return {
    async list() {
      return structuredClone(loans);
    },
    async add(loan) {
      loans = [...loans, structuredClone(loan)];
    },
  };
}
