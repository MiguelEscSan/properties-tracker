import { TODAY } from "@/shared/lib/config";
import { services } from "@/composition/services";
import { amortizationSchedule, monthlyPayment } from "@/shared/domain/allocation";
import { createLoan } from "@/features/loans/ui/actions";
import { createTransaction } from "@/features/transactions/ui/actions";
import { createWorkWithExpenses } from "@/features/works/ui/actions";
import { formatDate, formatEuro, formatPercent } from "@/shared/lib/format";
import type { WorksType } from "@/shared/domain/types";
import Tabs from "@/shared/ui/Tabs";
import WorkWizard from "@/features/works/ui/WorkWizard";
import WorkExpenseDialog from "@/features/works/ui/WorkExpenseDialog";
import LoanDialog from "@/features/loans/ui/LoanDialog";

const WORKS_TYPE_OPTIONS = [
  { value: "works", label: "Obra" },
  { value: "insurance", label: "Seguro" },
  { value: "water", label: "Agua" },
  { value: "electricity", label: "Luz" },
] satisfies { value: WorksType; label: string }[];

export const instant = false;

export default async function WorksAndLoanPage() {
  const [works, loans, transactions] = await Promise.all([
    services.works.list(),
    services.loans.list(),
    services.transactions.list(),
  ]);

  const loanOptions = loans.map((l) => ({ value: l.id, label: l.name }));
  const loanName = (id?: string) => loans.find((l) => l.id === id)?.name;

  const worksSpent = (workId: string) =>
    transactions
      .filter((t) => t.kind === "expense" && t.scope === "works" && t.workId === workId)
      .reduce((s, t) => s + t.amount, 0);

  const worksTab = (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          {works.length} obra{works.length === 1 ? "" : "s"} registrada{works.length === 1 ? "" : "s"}
        </p>
        <WorkWizard
          action={createWorkWithExpenses}
          today={TODAY}
          loans={loanOptions}
          worksTypes={WORKS_TYPE_OPTIONS}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {works.map((w) => {
          const ongoing = !w.endDate || w.endDate > TODAY;
          return (
            <div key={w.id} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{w.name}</h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    ongoing ? "bg-accent-soft text-accent-ink" : "bg-chip text-muted"
                  }`}
                >
                  {ongoing ? "En curso" : "Terminada"}
                </span>
              </div>
              <div className="text-sm text-muted">
                {formatDate(w.startDate)} – {w.endDate ? formatDate(w.endDate) : "en curso"}
              </div>
              <div className="text-sm text-muted">
                Crédito: {loanName(w.loanId) ?? "sin crédito asignado"}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>
                  Gastado: <span className="font-semibold">{formatEuro(worksSpent(w.id))}</span>
                </span>
                <WorkExpenseDialog
                  action={createTransaction}
                  workId={w.id}
                  today={TODAY}
                  worksTypes={WORKS_TYPE_OPTIONS}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const loansTab = (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          {loans.length} crédito{loans.length === 1 ? "" : "s"}
        </p>
        <LoanDialog action={createLoan} today={TODAY} />
      </div>

      {loans.map((loan) => {
        const payment = monthlyPayment(loan.principal, loan.annualRate, loan.years);
        const totalInterest = payment * loan.years * 12 - loan.principal;
        const schedule = amortizationSchedule(loan.principal, loan.annualRate, loan.years, 12);
        return (
          <div key={loan.id} className="rounded-xl border border-line bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{loan.name}</h3>
              <span className="text-sm text-muted">desde {formatDate(loan.startDate)}</span>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-3 text-sm">
              <Field label="Capital" value={formatEuro(loan.principal)} />
              <Field label="Interés anual" value={formatPercent(loan.annualRate)} />
              <Field label="Plazo" value={`${loan.years} años`} />
              <Field label="Cuota mensual" value={formatEuro(payment)} strong />
              <Field label="Total intereses" value={formatEuro(totalInterest)} strong />
            </div>
            <div className="mt-3 text-sm text-muted">
              Obras financiadas: {works.filter((w) => w.loanId === loan.id).map((w) => w.name).join(", ") || "ninguna"}
            </div>
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-accent">Cuadro de amortización (primeras 12 cuotas)</summary>
              <div className="mt-3">
                <div className="flex border-b border-rule pb-2 text-xs text-muted">
                  <span className="w-12">Nº</span>
                  <span className="flex-1 text-right">Cuota</span>
                  <span className="flex-1 text-right">Intereses</span>
                  <span className="flex-1 text-right">Amortización</span>
                  <span className="flex-1 text-right">Capital pendiente</span>
                </div>
                {schedule.map((row, i) => (
                  <div key={i} className="flex border-b border-rule py-2">
                    <span className="w-12">{i + 1}</span>
                    <span className="flex-1 text-right">{formatEuro(row.payment)}</span>
                    <span className="flex-1 text-right">{formatEuro(row.interest)}</span>
                    <span className="flex-1 text-right">{formatEuro(row.principalPaid)}</span>
                    <span className="flex-1 text-right">{formatEuro(row.remaining)}</span>
                  </div>
                ))}
              </div>
            </details>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      <header>
        <h1 className="text-3xl font-bold">Obra y crédito</h1>
      </header>
      <Tabs
        tabs={[
          { id: "works", label: `Obras (${works.length})`, content: worksTab },
          { id: "loans", label: `Créditos (${loans.length})`, content: loansTab },
        ]}
      />
    </>
  );
}

function Field({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`rounded-lg ${strong ? "bg-soft p-3" : "border border-line p-3"}`}>
      <div className="text-xs text-muted">{label}</div>
      <div className={strong ? "mt-1 font-bold" : ""}>{value}</div>
    </div>
  );
}
