import type {
  Loan,
  Owner,
  Property,
  Settings,
  Transaction,
  Work,
} from "@/lib/types";

/**
 * Contract every data source must fulfil (mock today, Supabase later).
 * Pages and actions depend only on this interface, never on a concrete backend.
 * Reads return copies, so callers cannot mutate stored data directly.
 */
export interface DataService {
  getOwners(): Promise<Owner[]>;
  getProperties(): Promise<Property[]>;
  getProperty(id: string): Promise<Property | undefined>;
  getTransactions(): Promise<Transaction[]>;
  getWorks(): Promise<Work[]>;
  getLoans(): Promise<Loan[]>;
  getSettings(): Promise<Settings>;
  addTransaction(tx: Transaction): Promise<void>;
  addWork(work: Work): Promise<void>;
  addLoan(loan: Loan): Promise<void>;
}
