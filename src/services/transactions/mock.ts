import { seedTransactions } from "../mock/seed";
import type { TransactionsService } from "./contract";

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
