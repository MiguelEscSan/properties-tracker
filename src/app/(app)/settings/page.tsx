import { services } from "@/composition/services";
import { formatPercent } from "@/shared/lib/format";

export const instant = false;

export default async function SettingsPage() {
  const [owners, settings] = await Promise.all([services.owners.list(), services.settings.get()]);
  const partners = owners.filter((o) => o.role === "partner");

  return (
    <>
      <h1 className="text-3xl font-bold">Ajustes</h1>

      <section className="flex max-w-3xl flex-col gap-4 rounded-xl border border-line bg-white p-6">
        <h2 className="text-lg font-semibold">Reparto de gastos de la empresa entre socios</h2>
        <p className="text-sm text-muted">
          Porcentaje que paga cada socio en los gastos de la empresa marcados como «Ambos
          socios».
        </p>
        {partners.map((o) => {
          const pct = settings.partnerShares[o.id] ?? 0;
          return (
            <div key={o.id} className="flex items-center gap-4">
              <span className="w-28 text-sm font-semibold">{o.name}</span>
              <div className="relative h-2 flex-1 rounded-full bg-chip">
                <div
                  className="absolute left-0 top-0 h-2 rounded-full bg-accent"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="w-20 rounded-lg border border-line px-3 py-2 text-center text-sm font-semibold">
                {formatPercent(pct)}
              </div>
            </div>
          );
        })}
        <p className="text-xs text-muted">
          Demo: los valores vienen de la base de datos simulada y no se pueden guardar todavía.
        </p>
      </section>
    </>
  );
}
