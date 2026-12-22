import Link from "next/link";
import {
  getOwners,
  getProperties,
  getSettings,
  getTransactions,
  TODAY,
} from "@/lib/db";
import {
  getPropertyBalances,
  getRentStatus,
  splitBetweenPartners,
} from "@/lib/allocation";
import { formatEuro } from "@/lib/format";

const YEAR = 2026;

export default async function OverviewPage() {
  const [owners, properties, transactions, settings] = await Promise.all([
    getOwners(),
    getProperties(),
    getTransactions(),
    getSettings(),
  ]);

  const balances = getPropertyBalances(YEAR, properties, transactions);
  const inYear = transactions.filter((t) => t.date.startsWith(String(YEAR)));
  const income = inYear
    .filter((t) => t.kind === "income")
    .reduce((s, t) => s + t.amount, 0);
  const commonAndWorks = inYear
    .filter((t) => t.scope === "common" || t.scope === "works")
    .reduce((s, t) => s + t.amount, 0);
  const companyTotal = inYear
    .filter((t) => t.scope === "company")
    .reduce((s, t) => s + t.amount, 0);
  const partnerShares = splitBetweenPartners(companyTotal, settings.partnerShares);

  const month = TODAY.slice(0, 7);
  const pending = properties
    .map((p) => ({ p, ...getRentStatus(p, month, transactions, TODAY) }))
    .filter((x) => x.status === "overdue" || x.status === "due");

  const partnerName = (id: string) => owners.find((o) => o.id === id)?.name ?? id;

  return (
    <>
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Resumen {YEAR}</h1>
          <p className="mt-1 text-sm text-muted">
            Totales del año y balance por propiedad
          </p>
        </div>
      </header>

      {pending.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-warn-line bg-warn-bg px-5 py-3 text-sm">
          <span className="font-bold text-warn">Cobros pendientes</span>
          {pending.map(({ p, status, expected, collected }) => (
            <span key={p.id} className="text-ink-soft">
              {p.name} · {formatEuro(expected - collected)} ·{" "}
              {status === "overdue" ? "vencido" : "pendiente"}
            </span>
          ))}
          <Link href="/collections" className="ml-auto font-semibold text-accent">
            Ver cobros
          </Link>
        </div>
      )}

      <section className="grid grid-cols-4 gap-4">
        <Kpi title="Ingresos" value={formatEuro(income)} note="Alquileres cobrados" />
        <Kpi
          title="Comunes y obra"
          value={formatEuro(commonAndWorks)}
          note={`Repartidos entre ${properties.length} propiedades`}
        />
        <Kpi
          title="Gastos de la empresa"
          value={formatEuro(companyTotal)}
          note="Repartidos entre propiedades · deducibles"
        />
        <Kpi
          title="Parte de cada socio"
          value={Object.entries(partnerShares)
            .map(([id, amount]) => `${partnerName(id)} ${formatEuro(amount)}`)
            .join(" · ")}
          note={Object.entries(settings.partnerShares)
            .map(([id, pct]) => `${partnerName(id)} ${pct} %`)
            .join(" · ")}
        />
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Balance por propiedad</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-right text-muted">
              <th className="py-2 text-left font-medium">Propiedad</th>
              <th className="py-2 font-medium">Ingresos</th>
              <th className="py-2 font-medium">Gastos propios</th>
              <th className="py-2 font-medium">Obra</th>
              <th className="py-2 font-medium">Empresa</th>
              <th className="py-2 font-medium">Balance</th>
            </tr>
          </thead>
          <tbody>
            {balances.map((b) => (
              <tr key={b.propertyId} className="border-t border-rule text-right">
                <td className="py-3 text-left font-semibold">
                  <Link href={`/properties/${b.propertyId}`}>{b.name}</Link>
                </td>
                <td>{formatEuro(b.income)}</td>
                <td>{formatEuro(b.own)}</td>
                <td>{formatEuro(b.works)}</td>
                <td>{formatEuro(b.company)}</td>
                <td className="font-bold">{formatEuro(b.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-muted">
          Balance = ingresos − gastos propios − obra − empresa. Obra y empresa se reparten
          entre las propiedades activas en la fecha del gasto.
        </p>
      </section>
    </>
  );
}

function Kpi({ title, value, note }: { title: string; value: string; note: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-white p-5">
      <div className="text-sm text-muted">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted">{note}</div>
    </div>
  );
}
