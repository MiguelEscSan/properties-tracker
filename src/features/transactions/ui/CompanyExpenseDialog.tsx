"use client";

import { useState } from "react";
import Modal from "@/shared/ui/Modal";
import type { Option } from "@/features/works/ui/WorkWizard";

/** Button and pop-up to record a company expense (partners' deductible costs). */
export default function CompanyExpenseDialog({
  action,
  today,
  payers,
}: {
  action: (formData: FormData) => Promise<void>;
  today: string;
  payers: Option[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
      >
        + Gasto de empresa
      </button>
      <Modal open={open} title="Registrar gasto de empresa" onClose={() => setOpen(false)}>
        <form
          action={async (formData) => {
            await action(formData);
            setOpen(false);
          }}
          className="flex flex-col gap-3 text-sm"
        >
          <input type="hidden" name="scope" value="company" />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-ink-soft">
              Fecha
              <input type="date" name="date" required defaultValue={today} className="rounded-lg border border-line px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-ink-soft">
              Importe (€)
              <input name="amount" required inputMode="decimal" className="rounded-lg border border-line px-3 py-2" />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-ink-soft">
            Concepto
            <input name="description" required className="rounded-lg border border-line px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-ink-soft">
            Lo paga
            <select name="paidBy" required className="rounded-lg border border-line px-3 py-2">
              {payers.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-ink-soft">
            <input type="checkbox" name="deductible" defaultChecked />
            Deducible en la declaración
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-line px-4 py-2">
              Cancelar
            </button>
            <button type="submit" className="rounded-lg bg-accent px-4 py-2 font-semibold text-white">
              Guardar gasto
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
