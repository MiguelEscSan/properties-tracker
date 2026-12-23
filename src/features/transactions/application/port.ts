import type { Transaction } from "@/shared/domain/types";

export interface TransactionsService {
  list(): Promise<Transaction[]>;
  add(tx: Transaction): Promise<void>;
}
