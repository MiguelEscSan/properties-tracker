"use client";

import { useState } from "react";
import Modal from "@/shared/ui/Modal";

/** Button and pop-up to add a loan. */
export default function LoanDialog({
  action,
  today,
}: {
  action: (formData: FormData) => Promise<void>;
  today: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
      >
        + Nuevo crédito
      </button>
      <Modal open={open} title="Nuevo crédito" onClose={() => setOpen(false)}>
        <form
          action={async (formData) => {
            await action(formData);
            setOpen(false);
          }}
          className="flex flex-col gap-3 text-sm"
        >
          <label className="flex flex-col gap-1 text-ink-soft">
            Nombre
            <input name="name" required placeholder="Ej.: Préstamo fachada" className="rounded-lg border border-line px-3 py-2" />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1 text-ink-soft">
              Capital (€)
              <input name="principal" required inputMode="decimal" className="rounded-lg border border-line px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-ink-soft">
              Interés anual (%)
              <input name="annualRate" required inputMode="decimal" className="rounded-lg border border-line px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-ink-soft">
              Plazo (años)
              <input name="years" required inputMode="numeric" className="rounded-lg border border-line px-3 py-2" />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-ink-soft">
            Inicio
            <input type="date" name="startDate" required defaultValue={today} className="rounded-lg border border-line px-3 py-2" />
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-line px-4 py-2">
              Cancelar
            </button>
            <button type="submit" className="rounded-lg bg-accent px-4 py-2 font-semibold text-white">
              Añadir crédito
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
