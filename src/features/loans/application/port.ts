import type { Loan } from "@/shared/domain/types";

export interface LoansService {
  list(): Promise<Loan[]>;
  add(loan: Loan): Promise<void>;
}
