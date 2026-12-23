import { TODAY } from "@/shared/lib/config";
import { services } from "@/composition/services";
import { getRentStatus, type RentStatus } from "@/shared/domain/allocation";
import { formatEuro, formatMonth } from "@/shared/lib/format";
import { StatCard } from "@/shared/ui/StatCard";

const MONTH = TODAY.slice(0, 7);

const STATUS_BADGE: Record<RentStatus, { text: string; className: string }> = {
  paid: { text: "Cobrado", className: "bg-accent-soft text-accent-ink" },
  overdue: { text: "Vencido · sin registrar", className: "bg-warn-chip text-warn" },
  due: { text: "Pendiente · no vencido", className: "bg-chip text-muted" },
  no_tenant: { text: "Sin contrato", className: "bg-chip text-muted" },
};

export const instant = false;

export default async function CollectionsPage() {
  const properties = await services.properties.list();
  const transactions = await services.transactions.list();

  const rows = properties.map((p) => ({
    p,
    ...getRentStatus(p, MONTH, transactions, TODAY),
  }));

  const expected = rows.reduce((s, r) => s + r.expected, 0);
  const collected = rows.reduce((s, r) => s + r.collected, 0);

  return (
    <>
      <header>
        <h1 className="text-3xl font-bold">Cobros de alquiler</h1>
        <p className="mt-1 text-sm text-muted">
          {formatMonth(MONTH)} · cobros esperados frente a registrados
        </p>
      </header>

      <div className="grid grid-cols-3 gap-4">
        <StatCard title="Esperado este mes" value={formatEuro(expected)} />
        <StatCard title="Cobrado" value={formatEuro(collected)} />
        <StatCard title="Pendiente" value={formatEuro(expected - collected)} warning />
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex bg-soft px-5 py-3 text-xs text-muted">
          <span className="flex-1">Propiedad</span>
          <span className="w-44">Inquilino</span>
          <span className="w-24">Día</span>
          <span className="w-32 text-right">Importe</span>
          <span className="w-56 pl-6">Estado</span>
        </div>
        {rows.map(({ p, status, expected: amount }) => (
          <div
            key={p.id}
            className={`flex items-center border-t border-rule px-5 py-4 text-sm ${
              status === "overdue" ? "bg-warn-bg/60" : ""
            }`}
          >
            <span className="flex-1 font-semibold">{p.name}</span>
            <span className="w-44 text-muted">{p.tenant?.name ?? "Sin inquilino"}</span>
            <span className="w-24 text-muted">
              {p.tenant ? `día ${p.tenant.paymentDay}` : "—"}
            </span>
            <span className="w-32 text-right font-semibold">
              {amount ? formatEuro(amount) : "—"}
            </span>
            <span className="w-56 pl-6">
              <span className={`rounded-full px-3 py-1 text-xs ${STATUS_BADGE[status].className}`}>
                {STATUS_BADGE[status].text}
              </span>
            </span>
          </div>
        ))}
      </section>

      <p className="text-xs text-muted">
        Un cobro vencido sigue en el resumen hasta que se registra o se marca como impagado.
      </p>
    </>
  );
}

