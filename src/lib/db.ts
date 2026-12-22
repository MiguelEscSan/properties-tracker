import type {
  Loan,
  Owner,
  Property,
  Settings,
  Transaction,
  Work,
} from "./types";

/*
 * Mock database kept in memory. Every access goes through an async function,
 * so replacing this module with a real database client only touches this file.
 * Data resets when the server restarts.
 */

const owners: Owner[] = [
  { id: "miguel", name: "Miguel", role: "admin" },
  { id: "nestor", name: "Néstor", role: "partner" },
  { id: "iballa", name: "Iballa", role: "partner" },
];

const properties: Property[] = [
  {
    id: "p1",
    name: "Piso Mayor 12",
    startDate: "2019-01-01",
    tenant: {
      name: "Laura Martín",
      rent: 750,
      deposit: 750,
      paymentDay: 5,
      startDate: "2025-09-01",
    },
  },
  {
    id: "p2",
    name: "Bajo B",
    startDate: "2019-01-01",
    tenant: {
      name: "Hugo Pérez",
      rent: 620,
      deposit: 620,
      paymentDay: 1,
      startDate: "2024-02-01",
    },
  },
  {
    id: "p3",
    name: "Ático 4",
    startDate: "2021-03-01",
    endDate: "2026-06-30",
  },
  {
    id: "p4",
    name: "Local 3",
    startDate: "2025-09-01",
    tenant: {
      name: "Estudio Ruiz SL",
      rent: 900,
      deposit: 1800,
      paymentDay: 10,
      startDate: "2025-09-01",
    },
  },
];

let works: Work[] = [
  { id: "w1", name: "Reforma de fachada", startDate: "2025-03-01", endDate: "2026-04-30" },
  { id: "w2", name: "Cubierta Ático 4", startDate: "2026-08-01" },
];

let loans: Loan[] = [
  { id: "l1", name: "Préstamo fachada", principal: 120000, annualRate: 3.1, years: 25, startDate: "2025-01-01" },
  { id: "l2", name: "Préstamo Local 3", principal: 45000, annualRate: 4.2, years: 10, startDate: "2025-09-01" },
];

let transactions: Transaction[] = [
  { id: "t01", date: "2026-01-03", kind: "income", propertyId: "p1", description: "Alquiler enero", amount: 750 },
  { id: "t02", date: "2026-01-03", kind: "income", propertyId: "p2", description: "Alquiler enero", amount: 620 },
  { id: "t04", date: "2026-01-15", kind: "expense", scope: "works", workId: "w1", worksType: "works", description: "Andamios fachada", amount: 6000 },
  { id: "t05", date: "2026-02-05", kind: "expense", scope: "own", propertyId: "p2", category: "repair", description: "Caldera", amount: 420 },
  { id: "t06", date: "2026-03-20", kind: "expense", scope: "company", description: "Gestoría anual", amount: 540, paidBy: "both", deductible: true },
  { id: "t07", date: "2026-04-12", kind: "expense", scope: "works", workId: "w1", worksType: "insurance", description: "Seguro de obra", amount: 960 },
  { id: "t08", date: "2026-05-08", kind: "expense", scope: "company", description: "Pintura Local 3", amount: 380, paidBy: "nestor", deductible: true },
  { id: "t09", date: "2026-06-18", kind: "expense", scope: "company", description: "Cerradura Ático 4", amount: 140, paidBy: "iballa", deductible: true },
  { id: "t11", date: "2026-07-02", kind: "expense", scope: "company", description: "Seguro hogar", amount: 310, paidBy: "both", deductible: true },
  { id: "t12", date: "2026-09-14", kind: "expense", scope: "own", propertyId: "p1", category: "maintenance", description: "Persiana dormitorio", amount: 230 },
  { id: "t13", date: "2026-10-05", kind: "expense", scope: "works", workId: "w2", worksType: "works", description: "Materiales cubierta", amount: 2400 },
  { id: "t14", date: "2026-12-03", kind: "income", propertyId: "p1", description: "Alquiler diciembre", amount: 750 },
  { id: "t15", date: "2026-12-02", kind: "income", propertyId: "p4", description: "Alquiler diciembre", amount: 900 },
];

const settings: Settings = {
  partnerShares: { nestor: 50, iballa: 50 },
};

// Reference date for rent status (fixed so the demo is stable).
export const TODAY = "2026-12-22";

export async function getOwners(): Promise<Owner[]> {
  return structuredClone(owners);
}

export async function getProperties(): Promise<Property[]> {
  return structuredClone(properties);
}

export async function getProperty(id: string): Promise<Property | undefined> {
  return structuredClone(properties.find((p) => p.id === id));
}

export async function getTransactions(): Promise<Transaction[]> {
  return structuredClone(transactions);
}

export async function getWorks(): Promise<Work[]> {
  return structuredClone(works);
}

export async function getLoans(): Promise<Loan[]> {
  return structuredClone(loans);
}

export async function getSettings(): Promise<Settings> {
  return structuredClone(settings);
}

export async function addTransaction(tx: Transaction): Promise<void> {
  transactions = [...transactions, tx];
}

export async function addWork(work: Work): Promise<void> {
  works = [...works, work];
}

export async function addLoan(loan: Loan): Promise<void> {
  loans = [...loans, loan];
}

export function nextId(prefix: string, items: { id: string }[]): string {
  return `${prefix}${items.length + 1}-${Date.now().toString(36)}`;
}
