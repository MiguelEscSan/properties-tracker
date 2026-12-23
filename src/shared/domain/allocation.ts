import type {
  OwnCategory,
  Property,
  Transaction,
  Work,
  WorksType,
} from "@/shared/domain/types";

/** Properties active on a given date (start included, end excluded). */
export function getActiveProperties(
  properties: Property[],
  date: string,
): Property[] {
  return properties.filter(
    (p) => p.startDate <= date && (!p.endDate || date < p.endDate),
  );
}

// Insurance, water and electricity are common costs only while their works project runs.
const RESTRICTED_WORKS_TYPES: ReadonlySet<WorksType> = new Set([
  "insurance",
  "water",
  "electricity",
]);

const OWN_CATEGORIES: ReadonlySet<OwnCategory> = new Set([
  "works",
  "maintenance",
  "repair",
  "community",
  "insurance",
  "property_tax",
  "other",
]);

export function isOwnCategory(value: string): value is OwnCategory {
  return OWN_CATEGORIES.has(value as OwnCategory);
}

function isWorkOngoing(work: Work, date: string): boolean {
  return work.startDate <= date && (!work.endDate || date < work.endDate);
}

/** Returns an error message if the transaction cannot be recorded, else null. */
export function validateTransaction(
  tx: Transaction,
  works: Work[],
): string | null {
  if (tx.kind === "income" && !tx.propertyId) {
    return "An income must belong to a property.";
  }
  if (tx.kind === "expense" && tx.scope === "own") {
    if (!tx.propertyId) return "An own expense must name its property.";
    if (!tx.category) return "An own expense needs a category.";
  }
  if (tx.kind === "expense" && tx.scope === "works") {
    const work = works.find((w) => w.id === tx.workId);
    if (!work) return "A works expense must belong to a works project.";
    if (tx.date < work.startDate) {
      return "The expense is dated before its works project starts.";
    }
  }
  if (
    tx.kind === "expense" &&
    tx.scope === "common" &&
    tx.worksType &&
    RESTRICTED_WORKS_TYPES.has(tx.worksType)
  ) {
    const work = works.find((w) => w.id === tx.workId);
    if (!work || !isWorkOngoing(work, tx.date)) {
      return "Insurance, water and electricity are common only while their works project is running. Otherwise they are own expenses of each property.";
    }
  }
  return null;
}

/** How much of a transaction falls on each property (propertyId -> amount). */
export function allocateTransaction(
  tx: Transaction,
  properties: Property[],
): Record<string, number> {
  if (tx.propertyId && (tx.kind === "income" || tx.scope === "own")) {
    return { [tx.propertyId]: tx.amount };
  }
  const active = getActiveProperties(properties, tx.date);
  if (active.length === 0) return {};
  const share = tx.amount / active.length;
  return Object.fromEntries(active.map((p) => [p.id, share]));
}

export interface PropertyBalance {
  propertyId: string;
  name: string;
  income: number;
  own: number;
  works: number;
  company: number;
  balance: number;
}

/** Balance of each property for a year. Partner expenses are not included here. */
export function getPropertyBalances(
  year: number,
  properties: Property[],
  transactions: Transaction[],
): PropertyBalance[] {
  const inYear = transactions.filter((t) => t.date.startsWith(String(year)));
  return properties.map((p) => {
    const row: PropertyBalance = {
      propertyId: p.id,
      name: p.name,
      income: 0,
      own: 0,
      works: 0,
      company: 0,
      balance: 0,
    };
    for (const tx of inYear) {
      const share = allocateTransaction(tx, properties)[p.id];
      if (!share) continue;
      if (tx.kind === "income") row.income += share;
      else if (tx.scope === "own") row.own += share;
      else if (tx.scope === "works") row.works += share;
      else if (tx.scope === "company") row.company += share;
    }
    row.balance = row.income - row.own - row.works - row.company;
    return row;
  });
}

/** Splits an amount between partners using their percentages. */
export function splitBetweenPartners(
  amount: number,
  shares: Record<string, number>,
): Record<string, number> {
  return Object.fromEntries(
    Object.entries(shares).map(([ownerId, pct]) => [ownerId, (amount * pct) / 100]),
  );
}

/** Monthly payment of a fixed-rate loan (French amortization). */
export function monthlyPayment(
  principal: number,
  annualRate: number,
  years: number,
): number {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export interface AmortizationRow {
  payment: number;
  interest: number;
  principalPaid: number;
  remaining: number;
}

/** First `rows` payments of the amortization schedule. */
export function amortizationSchedule(
  principal: number,
  annualRate: number,
  years: number,
  rows: number,
): AmortizationRow[] {
  const payment = monthlyPayment(principal, annualRate, years);
  const r = annualRate / 100 / 12;
  const out: AmortizationRow[] = [];
  let remaining = principal;
  for (let i = 0; i < rows; i++) {
    const interest = remaining * r;
    const principalPaid = payment - interest;
    remaining -= principalPaid;
    out.push({
      payment,
      interest,
      principalPaid,
      remaining: Math.max(remaining, 0),
    });
  }
  return out;
}

export type RentStatus = "paid" | "overdue" | "due" | "no_tenant";

/** Rent status for one property in a month (yyyy-mm). */
export function getRentStatus(
  property: Property,
  month: string,
  transactions: Transaction[],
  today: string,
): { status: RentStatus; collected: number; expected: number } {
  if (!property.tenant) {
    return { status: "no_tenant", collected: 0, expected: 0 };
  }
  const expected = property.tenant.rent;
  const collected = transactions
    .filter(
      (t) =>
        t.kind === "income" &&
        t.propertyId === property.id &&
        t.date.startsWith(month),
    )
    .reduce((sum, t) => sum + t.amount, 0);
  if (collected >= expected) return { status: "paid", collected, expected };
  const dueDate = `${month}-${String(property.tenant.paymentDay).padStart(2, "0")}`;
  const status: RentStatus = today > dueDate ? "overdue" : "due";
  return { status, collected, expected };
}
