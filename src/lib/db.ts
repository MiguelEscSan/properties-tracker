import type {
  Loan,
  Owner,
  Property,
  Settings,
  Transaction,
  Work,
} from "./types";
import {
  seedLoans,
  seedOwners,
  seedProperties,
  seedSettings,
  seedTransactions,
  seedWorks,
} from "./data/seed";

/*
 * In-memory repository. Every access goes through an async function, so replacing
 * this module with a real database client only touches this file. Data resets when
 * the server restarts.
 */

let works: Work[] = structuredClone(seedWorks);
let loans: Loan[] = structuredClone(seedLoans);
let transactions: Transaction[] = structuredClone(seedTransactions);

export async function getOwners(): Promise<Owner[]> {
  return structuredClone(seedOwners);
}

export async function getProperties(): Promise<Property[]> {
  return structuredClone(seedProperties);
}

export async function getProperty(id: string): Promise<Property | undefined> {
  return structuredClone(seedProperties.find((p) => p.id === id));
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
  return structuredClone(seedSettings);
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
