"use client";

import { useState, type FormEvent } from "react";
import { parseDecimal } from "@/shared/lib/form";
import Modal from "@/shared/ui/Modal";

export interface Option {
  value: string;
  label: string;
}

interface ExpenseLine {
  key: number;
  date: string;
  worksType: string;
  description: string;
  amount: string;
}

const STEPS = ["Obra y gastos", "Crédito"];

/**
 * Two-step wizard. Step 1 holds the works project and its expenses (both optional).
 * Step 2 links a loan (optional). Nothing is saved until a "Crear obra" button is pressed,
 * so "Siguiente" never creates anything by itself.
 */
export default function WorkWizard({
  action,
  today,
  loans,
  worksTypes,
}: {
  action: (formData: FormData) => Promise<void>;
  today: string;
  loans: Option[];
  worksTypes: Option[];
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState("");
  const [lines, setLines] = useState<ExpenseLine[]>([]);
  const [loanId, setLoanId] = useState("");

  function reset() {
    setOpen(false);
    setStep(0);
    setName("");
    setStartDate(today);
    setEndDate("");
    setLines([]);
    setLoanId("");
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        key: Date.now() + prev.length,
        date: today,
        worksType: worksTypes[0]?.value ?? "works",
        description: "",
        amount: "",
      },
    ]);
  }

  function updateLine(key: number, patch: Partial<ExpenseLine>) {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  function removeLine(key: number) {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }

  const payload = JSON.stringify({
    work: {
      name: name.trim(),
      startDate,
      endDate: endDate || undefined,
      loanId: loanId || undefined,
    },
    expenses: lines
      .filter((l) => l.description.trim() && l.amount.trim())
      .map((l) => ({
        date: l.date,
        worksType: l.worksType,
        description: l.description.trim(),
        amount: parseDecimal(l.amount),
      })),
  });

  // Only the explicit "Crear obra" button may submit. Pressing Enter in a field must not save.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    if (!submitter?.dataset.commit) {
      e.preventDefault();
      return;
    }
    // Close after the form has been handed to the server action.
    setTimeout(reset, 0);
  }

  const canContinue = name.trim() !== "" && startDate !== "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
      >
        + Nueva obra
      </button>

      <Modal open={open} title="Nueva obra" onClose={reset} wide>
        <ol className="mb-6 flex gap-2 text-sm">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={`flex-1 rounded-lg px-3 py-2 text-center ${
                i === step
                  ? "bg-accent text-white"
                  : i < step
                    ? "bg-accent-soft text-accent-ink"
                    : "bg-chip text-muted"
              }`}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>

        <form action={action} onSubmit={onSubmit} className="flex flex-col gap-4 text-sm">
          <input type="hidden" name="payload" value={payload} />

          {step === 0 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="col-span-2 flex flex-col gap-1 text-ink-soft">
                  Nombre de la obra
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej.: Cubierta Ático 4"
                    className="rounded-lg border border-line px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-ink-soft">
                  Inicio
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-lg border border-line px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-ink-soft">
                  Fin (vacío si sigue en curso)
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-lg border border-line px-3 py-2"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-semibold">Gastos de la obra (opcional)</h3>
                {lines.map((l) => (
                  <div key={l.key} className="grid grid-cols-12 items-end gap-2 rounded-lg border border-rule p-3">
                    <label className="col-span-3 flex flex-col gap-1 text-xs text-ink-soft">
                      Fecha
                      <input type="date" value={l.date} onChange={(e) => updateLine(l.key, { date: e.target.value })} className="rounded-lg border border-line px-2 py-2" />
                    </label>
                    <label className="col-span-3 flex flex-col gap-1 text-xs text-ink-soft">
                      Tipo
                      <select value={l.worksType} onChange={(e) => updateLine(l.key, { worksType: e.target.value })} className="rounded-lg border border-line px-2 py-2">
                        {worksTypes.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="col-span-4 flex flex-col gap-1 text-xs text-ink-soft">
                      Concepto
                      <input value={l.description} onChange={(e) => updateLine(l.key, { description: e.target.value })} className="rounded-lg border border-line px-2 py-2" />
                    </label>
                    <label className="col-span-1 flex flex-col gap-1 text-xs text-ink-soft">
                      €
                      <input value={l.amount} onChange={(e) => updateLine(l.key, { amount: e.target.value })} inputMode="decimal" className="rounded-lg border border-line px-2 py-2" />
                    </label>
                    <button type="button" onClick={() => removeLine(l.key)} aria-label="Quitar gasto" className="col-span-1 rounded-lg px-2 py-2 text-muted hover:bg-soft">
                      ✕
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addLine} className="self-start rounded-lg border border-line px-4 py-2 text-sm">
                  + Añadir gasto
                </button>
              </div>
            </>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-3">
              <p className="text-muted">Si la obra se financia con un crédito, elígelo. Puedes dejarlo sin asignar.</p>
              <label className="flex flex-col gap-1 text-ink-soft">
                Crédito
                <select value={loanId} onChange={(e) => setLoanId(e.target.value)} className="rounded-lg border border-line px-3 py-2">
                  <option value="">Sin crédito</option>
                  {loans.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-2">
            {step === 0 ? (
              <button type="button" onClick={reset} className="rounded-lg border border-line px-4 py-2">
                Cancelar
              </button>
            ) : (
              <button type="button" onClick={() => setStep(0)} className="rounded-lg border border-line px-4 py-2">
                Atrás
              </button>
            )}

            <div className="flex gap-2">
              {step === 0 && (
                <button
                  type="submit"
                  data-commit="true"
                  disabled={!canContinue}
                  className="rounded-lg border border-accent px-4 py-2 font-semibold text-accent disabled:opacity-40"
                >
                  Crear obra
                </button>
              )}
              {step === 0 ? (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={!canContinue}
                  className="rounded-lg bg-accent px-4 py-2 font-semibold text-white disabled:opacity-40"
                >
                  Siguiente: crédito
                </button>
              ) : (
                <button
                  type="submit"
                  data-commit="true"
                  disabled={!canContinue}
                  className="rounded-lg bg-accent px-4 py-2 font-semibold text-white disabled:opacity-40"
                >
                  Crear obra
                </button>
              )}
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
