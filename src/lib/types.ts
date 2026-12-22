export type Scope = "own" | "common" | "works" | "company";

/** Kind of an own expense on a single property. */
export type OwnCategory =
  | "works"
  | "maintenance"
  | "repair"
  | "community"
  | "insurance"
  | "property_tax"
  | "other";

/** Kind of a cost that belongs to a works project or a loan. */
export type WorksType =
  | "works"
  | "loan_installment"
  | "insurance"
  | "water"
  | "electricity";

export interface Owner {
  id: string;
  name: string;
  role: "admin" | "partner";
}

export interface Tenant {
  name: string;
  rent: number;
  deposit: number;
  paymentDay: number; // day of month
  startDate: string; // yyyy-mm-dd
  endDate?: string;
}

export interface Property {
  id: string;
  name: string;
  startDate: string; // yyyy-mm-dd
  endDate?: string; // empty while the property is active
  tenant?: Tenant;
}

/** A works project. The company can have several at the same time. */
export interface Work {
  id: string;
  name: string;
  startDate: string;
  endDate?: string; // empty while ongoing
  loanId?: string; // loan that finances this work, if any
}

/** A loan. The company can have several at the same time. */
export interface Loan {
  id: string;
  name: string;
  principal: number;
  annualRate: number; // percent
  years: number;
  startDate: string;
}

export interface Transaction {
  id: string;
  date: string; // yyyy-mm-dd
  kind: "income" | "expense";
  scope?: Scope; // expenses only
  propertyId?: string; // income and own expenses
  workId?: string; // works expenses
  loanId?: string; // loan installments
  category?: OwnCategory; // own expenses
  worksType?: WorksType;
  description: string;
  amount: number;
  paidBy?: string; // owner id, or "both"; company expenses only
  deductible?: boolean;
}

export interface Settings {
  // owner id -> percent of partner expenses paid by that owner
  partnerShares: Record<string, number>;
}
