import { Suspense } from "react";
import Link from "next/link";
import { services } from "@/composition/services";
import { validateTransaction } from "@/shared/domain/allocation";
import { formatDate, formatEuro } from "@/shared/lib/format";
import type { Owner, Property, Scope, Transaction } from "@/shared/domain/types";

const SCOPES: { value: Scope | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "own", label: "Propio" },
  { value: "common", label: "Común" },
  { value: "works", label: "Obra" },
  { value: "company", label: "Empresa" },
];

const SCOPE_LABEL: Record<Scope, string> = {
  own: "Propio",
  common: "Común",
  works: "Obra",
  company: "Empresa · deducible",
};

export const instant = false;

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const works = await services.works.list();
  const transactions = await services.transactions.list();
  const invalid = transactions.filter((t) => validateTransaction(t, works)).length;

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Movimientos</h1>
        <div className="flex gap-2">
          {SCOPES.map((s) => (
            <Link
              key={s.value}
              href={s.value === "all" ? "/transactions" : `/transactions?scope=${s.value}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm text-muted"
            >
              {s.label}
            </Link>
          ))}
        </div>
      </header>

      <Suspense fallback={<p className="text-sm text-muted">Cargando…</p>}>
        <TransactionList searchParams={searchParams} />
      </Suspense>

      <p className="text-xs text-muted">
        Movimientos que incumplen las reglas de obra: {invalid}.
      </p>
    </>
  );
}

async function TransactionList({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const { scope = "all" } = await searchParams;
  const [owners, properties, transactions] = await Promise.all([
    services.owners.list(),
    services.properties.list(),
    services.transactions.list(),
  ]);

  const list = transactions
    .filter((t) => scope === "all" || t.scope === scope)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex bg-soft px-5 py-3 text-xs text-muted">
        <span className="w-28">Fecha</span>
        <span className="flex-1">Concepto</span>
        <span className="w-44">Ámbito</span>
        <span className="w-40">Propiedad / socio</span>
        <span className="w-32 text-right">Importe</span>
      </div>
      {list.map((t) => (
        <Row key={t.id} tx={t} owners={owners} properties={properties} />
      ))}
    </div>
  );
}

function Row({
  tx,
  owners,
  properties,
}: {
  tx: Transaction;
  owners: Owner[];
  properties: Property[];
}) {
  const propertyName = properties.find((p) => p.id === tx.propertyId)?.name;
  const payerName =
    tx.paidBy === "both"
      ? "Ambos socios"
      : owners.find((o) => o.id === tx.paidBy)?.name;

  const target =
    tx.kind === "income" || tx.scope === "own"
      ? propertyName ?? "—"
      : tx.scope === "company"
        ? payerName ?? "—"
        : "Propiedades activas";

  return (
    <div className="flex items-center border-t border-rule px-5 py-4 text-sm">
      <span className="w-28 text-muted">{formatDate(tx.date)}</span>
      <span className="flex-1 font-semibold">{tx.description}</span>
      <span className="w-44">
        <span className="rounded-full bg-chip px-3 py-1 text-xs text-ink-soft">
          {tx.kind === "income" ? "Ingreso" : SCOPE_LABEL[tx.scope!]}
        </span>
      </span>
      <span className="w-40 text-muted">{target}</span>
      <span
        className={`w-32 text-right font-semibold ${tx.kind === "income" ? "text-accent-ink" : ""}`}
      >
        {tx.kind === "income" ? "+" : "−"}
        {formatEuro(tx.amount)}
      </span>
    </div>
  );
}
