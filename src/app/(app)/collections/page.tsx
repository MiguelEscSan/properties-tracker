import {
  getProperties,
  getTransactions,
  TODAY,
} from "@/lib/db";
import { getRentStatus, type RentStatus } from "@/lib/allocation";
import { formatEuro } from "@/lib/format";

const MONTH = TODAY.slice(0, 7);

const STATUS_BADGE: Record<RentStatus, { text: string; className: string }> = {
  paid: { text: "Cobrado", className: "bg-accent-soft text-accent-ink" },
  overdue: { text: "Vencido · sin registrar", className: "bg-warn-chip text-warn" },
  due: { text: "Pendiente · no vencido", className: "bg-chip text-muted" },
  no_tenant: { text: "Sin contrato", className: "bg-chip text-muted" },
};

export default async function CollectionsPage() {
  const properties = await getProperties();
  const transactions = await getTransactions();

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
          Diciembre 2026 · cobros esperados frente a registrados
        </p>
      </header>

      <div className="grid grid-cols-3 gap-4">
        <Card title="Esperado este mes" value={formatEuro(expected)} />
        <Card title="Cobrado" value={formatEuro(collected)} />
        <Card title="Pendiente" value={formatEuro(expected - collected)} warning />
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

function Card({ title, value, warning }: { title: string; value: string; warning?: boolean }) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-xl border p-5 ${
        warning ? "border-warn-line bg-warn-bg text-warn" : "border-line bg-white"
      }`}
    >
      <div className="text-sm">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
