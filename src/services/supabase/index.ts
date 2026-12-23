import { createSupabaseAuthService } from "./auth";
import { createSupabaseLoansService } from "./loans";
import { createSupabaseOwnersService } from "./owners";
import { createSupabasePropertiesService } from "./properties";
import { createSupabaseSettingsService } from "./settings";
import { createSupabaseTransactionsService } from "./transactions";
import { createSupabaseWorksService } from "./works";

/** Supabase implementations with the same shape as the mock services. */
export function createSupabaseServices() {
  return {
    auth: createSupabaseAuthService(),
    owners: createSupabaseOwnersService(),
    properties: createSupabasePropertiesService(),
    transactions: createSupabaseTransactionsService(),
    works: createSupabaseWorksService(),
    loans: createSupabaseLoansService(),
    settings: createSupabaseSettingsService(),
  };
}
