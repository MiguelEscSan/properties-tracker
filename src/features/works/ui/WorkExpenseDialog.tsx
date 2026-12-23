"use client";

import { useState } from "react";
import Modal from "@/shared/ui/Modal";
import type { Option } from "@/features/works/ui/WorkWizard";

/** Button and pop-up to add one expense to an existing works project. */
export default function WorkExpenseDialog({
  action,
  workId,
  today,
  worksTypes,
}: {
  action: (formData: FormData) => Promise<void>;
  workId: string;
  today: string;
  worksTypes: Option[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-line px-3 py-1.5 text-sm"
      >
        + Gasto
      </button>
      <Modal open={open} title="Registrar gasto de obra" onClose={() => setOpen(false)}>
        <form
          action={async (formData) => {
            await action(formData);
            setOpen(false);
          }}
          className="flex flex-col gap-3 text-sm"
        >
          <input type="hidden" name="scope" value="works" />
          <input type="hidden" name="workId" value={workId} />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-ink-soft">
              Fecha
              <input type="date" name="date" required defaultValue={today} className="rounded-lg border border-line px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-ink-soft">
              Tipo
              <select name="worksType" className="rounded-lg border border-line px-3 py-2">
                {worksTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-ink-soft">
            Concepto
            <input name="description" required className="rounded-lg border border-line px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-ink-soft">
            Importe (€)
            <input name="amount" required inputMode="decimal" className="rounded-lg border border-line px-3 py-2" />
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
