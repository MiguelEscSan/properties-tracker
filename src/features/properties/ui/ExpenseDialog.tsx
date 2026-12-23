"use client";

import { useState } from "react";

export interface CategoryOption {
  value: string;
  label: string;
}

/** Button that opens a pop-up with the expense form. */
export default function ExpenseDialog({
  action,
  propertyId,
  today,
  categories,
}: {
  action: (formData: FormData) => Promise<void>;
  propertyId: string;
  today: string;
  categories: CategoryOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
      >
        + Registrar gasto
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-6"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-dialog-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="expense-dialog-title" className="text-lg font-semibold">
                Registrar gasto
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="rounded-md px-2 py-1 text-muted hover:bg-soft"
              >
                ✕
              </button>
            </div>

            <form
              action={async (formData) => {
                await action(formData);
                setOpen(false);
              }}
              className="flex flex-col gap-3 text-sm"
            >
              <input type="hidden" name="scope" value="own" />
              <input type="hidden" name="propertyId" value={propertyId} />

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-ink-soft">
                  Fecha
                  <input
                    type="date"
                    name="date"
                    required
                    defaultValue={today}
                    className="rounded-lg border border-line px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-ink-soft">
                  Tipo
                  <select name="category" required className="rounded-lg border border-line px-3 py-2">
                    {categories.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1 text-ink-soft">
                Concepto
                <input
                  name="description"
                  required
                  placeholder="Ej.: cambio de bajante"
                  className="rounded-lg border border-line px-3 py-2"
                />
              </label>
              <label className="flex flex-col gap-1 text-ink-soft">
                Importe (€)
                <input
                  name="amount"
                  required
                  inputMode="decimal"
                  placeholder="0,00"
                  className="rounded-lg border border-line px-3 py-2"
                />
              </label>

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-line px-4 py-2"
                >
                  Cancelar
                </button>
                <button type="submit" className="rounded-lg bg-accent px-4 py-2 font-semibold text-white">
                  Guardar gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
