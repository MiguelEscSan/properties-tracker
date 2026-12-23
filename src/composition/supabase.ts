import { createSupabaseAuthService } from "@/features/auth/infrastructure/supabase";
import { createSupabaseLoansService } from "@/features/loans/infrastructure/supabase";
import { createSupabaseOwnersService } from "@/features/owners/infrastructure/supabase";
import { createSupabasePropertiesService } from "@/features/properties/infrastructure/supabase";
import { createSupabaseSettingsService } from "@/features/settings/infrastructure/supabase";
import { createSupabaseTransactionsService } from "@/features/transactions/infrastructure/supabase";
import { createSupabaseWorksService } from "@/features/works/infrastructure/supabase";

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
