import { getOwners, getSettings, getTransactions } from "@/lib/db";
import { splitBetweenPartners } from "@/lib/allocation";
import { formatEuro } from "@/lib/format";
import { createTransaction } from "@/lib/actions";
import { TODAY } from "@/lib/db";
import CompanyExpenseDialog from "@/components/CompanyExpenseDialog";

const YEAR = 2026;

export default async function TaxSummaryPage() {
  const [owners, settings, transactions] = await Promise.all([
    getOwners(),
    getSettings(),
    getTransactions(),
  ]);

  const deductible = transactions.filter(
    (t) =>
      t.kind === "expense" &&
      t.scope === "company" &&
      t.deductible === true &&
      t.date.startsWith(String(YEAR)),
  );
  const total = deductible.reduce((s, t) => s + t.amount, 0);

  // Expenses paid by one partner count fully for them; "both" follows the shares.
  const perPartner: Record<string, number> = {};
  for (const t of deductible) {
    if (t.paidBy === "both") {
      const parts = splitBetweenPartners(t.amount, settings.partnerShares);
      for (const [id, amount] of Object.entries(parts)) {
        perPartner[id] = (perPartner[id] ?? 0) + amount;
      }
    } else if (t.paidBy) {
      perPartner[t.paidBy] = (perPartner[t.paidBy] ?? 0) + t.amount;
    }
  }

  const partners = owners.filter((o) => o.role === "partner");

  return (
    <>
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gastos deducibles {YEAR}</h1>
          <p className="mt-1 text-sm text-muted">
            Gastos de la empresa por socio, listos para la declaración
          </p>
        </div>
        <CompanyExpenseDialog
          action={createTransaction}
          today={TODAY}
          payers={[
            ...partners.map((o) => ({ value: o.id, label: o.name })),
            { value: "both", label: "Ambos socios (según Ajustes)" },
          ]}
        />
      </header>

      <div className="grid grid-cols-3 gap-4">
        <Card title="Total gastos de la empresa" value={formatEuro(total)} />
        {partners.map((o) => (
          <Card
            key={o.id}
            title={`${o.name} · ${settings.partnerShares[o.id] ?? 0} %`}
            value={formatEuro(perPartner[o.id] ?? 0)}
          />
        ))}
      </div>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Gastos deducibles</h2>
        {deductible.map((t) => (
          <div key={t.id} className="flex border-t border-rule py-3 text-sm">
            <span className="flex-1">{t.description}</span>
            <span className="w-40 text-muted">
              {t.paidBy === "both"
                ? "Ambos socios"
                : owners.find((o) => o.id === t.paidBy)?.name ?? "—"}
            </span>
            <span className="w-32 text-right font-semibold">{formatEuro(t.amount)}</span>
          </div>
        ))}
      </section>

      <p className="text-xs text-muted">
        Revisa con tu asesor fiscal qué gastos son deducibles y en qué proporción.
      </p>
    </>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-white p-5">
      <div className="text-sm text-muted">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
