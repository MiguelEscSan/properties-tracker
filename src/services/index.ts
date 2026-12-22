import type { DataService } from "./contracts";
import { createMockDataService } from "./mock/mock-data-service";

/*
 * Single switch point for the data backend.
 * To move to Supabase: implement DataService in ./supabase and change the line below.
 * Nothing else in the app imports a concrete backend.
 */
const service: DataService = createMockDataService();

export const getOwners = () => service.getOwners();
export const getProperties = () => service.getProperties();
export const getProperty = (id: string) => service.getProperty(id);
export const getTransactions = () => service.getTransactions();
export const getWorks = () => service.getWorks();
export const getLoans = () => service.getLoans();
export const getSettings = () => service.getSettings();
export const addTransaction = (tx: Parameters<DataService["addTransaction"]>[0]) =>
  service.addTransaction(tx);
export const addWork = (work: Parameters<DataService["addWork"]>[0]) => service.addWork(work);
export const addLoan = (loan: Parameters<DataService["addLoan"]>[0]) => service.addLoan(loan);

export type { DataService } from "./contracts";
