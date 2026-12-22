import type { Transaction } from "@/lib/types";

export interface TransactionsService {
  list(): Promise<Transaction[]>;
  add(tx: Transaction): Promise<void>;
}
