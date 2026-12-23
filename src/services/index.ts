import { dataBackend } from "@/lib/supabase/config";
import { createSupabaseServices } from "./supabase";
import { createMockAuthService } from "./auth/mock";
import { createMockLoansService } from "./loans/mock";
import { createMockOwnersService } from "./owners/mock";
import { createMockPropertiesService } from "./properties/mock";
import { createMockSettingsService } from "./settings/mock";
import { createMockTransactionsService } from "./transactions/mock";
import { createMockWorksService } from "./works/mock";

/*
 * Single switch point for the data backend. Set DATA_BACKEND=supabase to use
 * Supabase; anything else keeps the in-memory demo data. Pages and actions
 * only import the domain services from here.
 */
export const services =
  dataBackend === "supabase"
    ? createSupabaseServices()
    : {
        auth: createMockAuthService(),
        owners: createMockOwnersService(),
        properties: createMockPropertiesService(),
        transactions: createMockTransactionsService(),
        works: createMockWorksService(),
        loans: createMockLoansService(),
        settings: createMockSettingsService(),
      };

export type { OwnersService } from "./owners/contract";
export type { PropertiesService } from "./properties/contract";
export type { TransactionsService } from "./transactions/contract";
export type { WorksService } from "./works/contract";
export type { LoansService } from "./loans/contract";
export type { SettingsService } from "./settings/contract";
