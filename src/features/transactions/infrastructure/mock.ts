import { seedTransactions } from "@/shared/infrastructure/mock/seed";
import type { TransactionsService } from "@/features/transactions/application/port";

export function createMockTransactionsService(): TransactionsService {
  let transactions = structuredClone(seedTransactions);
  return {
    async list() {
      return structuredClone(transactions);
    },
    async add(tx) {
      transactions = [...transactions, structuredClone(tx)];
    },
  };
}
