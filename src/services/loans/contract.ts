import type { Loan } from "@/lib/types";

export interface LoansService {
  list(): Promise<Loan[]>;
  add(loan: Loan): Promise<void>;
}
