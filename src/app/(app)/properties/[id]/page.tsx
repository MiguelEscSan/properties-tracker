import { TODAY } from "@/lib/config";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProperties, getProperty, getTransactions } from "@/services";
import { getRentStatus } from "@/lib/allocation";
import { createTransaction } from "@/lib/actions";
import { OWN_CATEGORY_LABELS } from "@/lib/labels";
import { formatDate, formatEuro } from "@/lib/format";
import type { OwnCategory } from "@/lib/types";
import PropertyTabs from "@/components/PropertyTabs";
import ExpenseDialog from "@/components/ExpenseDialog";

export async function generateStaticParams() {
  const properties = await getProperties();
  return properties.map((p) => ({ id: p.id }));
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();

  const transactions = await getTransactions();
  const ownExpenses = transactions
    .filter((t) => t.kind === "expense" && t.scope === "own" && t.propertyId === property.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const ownTotal = ownExpenses.reduce((s, t) => s + t.amount, 0);

  const rent = getRentStatus(property, TODAY.slice(0, 7), transactions, TODAY);
  const tenant = property.tenant;
  const nextPayment = tenant
    ? `${TODAY.slice(0, 7)}-${String(tenant.paymentDay).padStart(2, "0")}`
    : null;

  const categories = (Object.keys(OWN_CATEGORY_LABELS) as OwnCategory[]).map((c) => ({
    value: c,
    label: OWN_CATEGORY_LABELS[c],
  }));

  const summary = (
    <div className="grid grid-cols-2 gap-6">
      <div className="flex h-56 items-center justify-center rounded-xl border border-line bg-chip text-sm text-muted">
        Foto principal (pendiente de subida)
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-line bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Inquilino actual</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                tenant ? "bg-accent-soft text-accent-ink" : "bg-chip text-muted"
              }`}
            >
              {tenant ? "Alquilada" : "Libre"}
            </span>
          </div>

          {tenant ? (
            <div className="flex flex-col gap-2 text-sm">
              <div className="text-base font-semibold">{tenant.name}</div>
              <div className="text-muted">
                Contrato desde {formatDate(tenant.startDate)}
                {tenant.endDate ? ` hasta ${formatDate(tenant.endDate)}` : ""}
              </div>
              <div className="text-muted">
                Renta {formatEuro(tenant.rent)} · Fianza {formatEuro(tenant.deposit)} · Día de
                cobro {tenant.paymentDay}
              </div>
              <div className="mt-2 rounded-lg border border-warn-line bg-warn-bg p-3 text-warn">
                <strong>Próximo cobro:</strong> {nextPayment ? formatDate(nextPayment) : "—"} ·{" "}
                {formatEuro(tenant.rent)}
                {rent.status === "overdue" && (
                  <div className="mt-1 text-xs">Cobro del mes sin registrar.</div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">Sin inquilino asignado.</p>
          )}
        </div>

        <p className="text-xs text-muted">
          Los datos del inquilino son personales: solo los ve el administrador.
        </p>
      </div>
    </div>
  );

  const expenses = (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Gastos de la propiedad</h2>
          <p className="text-sm text-muted">Total: {formatEuro(ownTotal)}</p>
        </div>
        <ExpenseDialog
          action={createTransaction}
          propertyId={property.id}
          today={TODAY}
          categories={categories}
        />
      </div>

      <div className="rounded-xl border border-line bg-white p-5">
        {ownExpenses.length === 0 && (
          <p className="text-sm text-muted">Sin gastos propios registrados.</p>
        )}
        {ownExpenses.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-3 border-t border-rule py-3 text-sm first:border-t-0">
            <span>
              {formatDate(t.date)} · {t.category ? OWN_CATEGORY_LABELS[t.category] : "Otros"} ·{" "}
              {t.description}
            </span>
            <span className="font-semibold">{formatEuro(t.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="text-sm text-muted">
        <Link href="/properties" className="hover:underline">Propiedades</Link> / {property.name}
      </div>

      <header>
        <h1 className="text-3xl font-bold">{property.name}</h1>
        <p className="mt-1 text-sm text-muted">
          Activa desde {formatDate(property.startDate)}
          {property.endDate ? ` · baja ${formatDate(property.endDate)}` : " · sin fecha de baja"}
        </p>
      </header>

      <PropertyTabs summary={summary} expenses={expenses} />
    </>
  );
}
