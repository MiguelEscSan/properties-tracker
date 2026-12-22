import type { DataService } from "../contracts";
import {
  seedLoans,
  seedOwners,
  seedProperties,
  seedSettings,
  seedTransactions,
  seedWorks,
} from "./seed";

/**
 * In-memory implementation backed by the demo seed. Data resets when the server restarts.
 * Each call creates its own state, so tests can use isolated instances.
 */
export function createMockDataService(): DataService {
  let works = structuredClone(seedWorks);
  let loans = structuredClone(seedLoans);
  let transactions = structuredClone(seedTransactions);

  return {
    async getOwners() {
      return structuredClone(seedOwners);
    },
    async getProperties() {
      return structuredClone(seedProperties);
    },
    async getProperty(id) {
      return structuredClone(seedProperties.find((p) => p.id === id));
    },
    async getTransactions() {
      return structuredClone(transactions);
    },
    async getWorks() {
      return structuredClone(works);
    },
    async getLoans() {
      return structuredClone(loans);
    },
    async getSettings() {
      return structuredClone(seedSettings);
    },
    async addTransaction(tx) {
      transactions = [...transactions, structuredClone(tx)];
    },
    async addWork(work) {
      works = [...works, structuredClone(work)];
    },
    async addLoan(loan) {
      loans = [...loans, structuredClone(loan)];
    },
  };
}
