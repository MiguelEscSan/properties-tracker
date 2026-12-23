import { seedLoans } from "@/shared/infrastructure/mock/seed";
import type { LoansService } from "@/features/loans/application/port";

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
