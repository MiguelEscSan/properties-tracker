import { createSupabaseServerClient } from "@/shared/infrastructure/supabase/server";
import type { Property, Tenant } from "@/shared/domain/types";
import type { PropertiesService } from "@/features/properties/application/port";

interface TenantRow {
  name: string;
  rent: number;
  deposit: number;
  payment_day: number;
  start_date: string;
  end_date: string | null;
}

interface PropertyRow {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  tenant: TenantRow[];
}

const COLUMNS =
  "id, name, start_date, end_date, tenant(name, rent, deposit, payment_day, start_date, end_date)";

/** The active tenant is the one without an end date; a property has at most one. */
function toTenant(rows: TenantRow[]): Tenant | undefined {
  const active = rows.find((t) => t.end_date === null) ?? rows[0];
  if (!active) return undefined;
  return {
    name: active.name,
    rent: active.rent,
    deposit: active.deposit,
    paymentDay: active.payment_day,
    startDate: active.start_date,
    endDate: active.end_date ?? undefined,
  };
}

function toProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    name: row.name,
    startDate: row.start_date,
    endDate: row.end_date ?? undefined,
    tenant: toTenant(row.tenant),
  };
}

export function createSupabasePropertiesService(): PropertiesService {
  return {
    async list() {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("property").select(COLUMNS).order("name");
      if (error) throw new Error(`properties.list: ${error.message}`);
      return ((data ?? []) as unknown as PropertyRow[]).map(toProperty);
    },
    async get(id) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.from("property").select(COLUMNS).eq("id", id).maybeSingle();
      if (error) throw new Error(`properties.get: ${error.message}`);
      return data ? toProperty(data as unknown as PropertyRow) : undefined;
    },
  };
}
