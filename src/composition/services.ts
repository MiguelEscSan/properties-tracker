import { dataBackend } from "@/shared/infrastructure/supabase/config";
import { createSupabaseServices } from "@/composition/supabase";
import { createMockAuthService } from "@/features/auth/infrastructure/mock";
import { createMockLoansService } from "@/features/loans/infrastructure/mock";
import { createMockOwnersService } from "@/features/owners/infrastructure/mock";
import { createMockPropertiesService } from "@/features/properties/infrastructure/mock";
import { createMockSettingsService } from "@/features/settings/infrastructure/mock";
import { createMockTransactionsService } from "@/features/transactions/infrastructure/mock";
import { createMockWorksService } from "@/features/works/infrastructure/mock";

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

export type { OwnersService } from "@/features/owners/application/port";
export type { PropertiesService } from "@/features/properties/application/port";
export type { TransactionsService } from "@/features/transactions/application/port";
export type { WorksService } from "@/features/works/application/port";
export type { LoansService } from "@/features/loans/application/port";
export type { SettingsService } from "@/features/settings/application/port";
