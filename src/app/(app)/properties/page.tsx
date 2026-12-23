import Link from "next/link";
import { services } from "@/composition/services";
import { formatDate } from "@/shared/lib/format";

export const instant = false;

export default async function PropertiesPage() {
  const properties = await services.properties.list();

  return (
    <>
      <header>
        <h1 className="text-3xl font-bold">Propiedades</h1>
        <p className="mt-1 text-sm text-muted">
          Cada propiedad cuenta para el reparto desde su alta hasta su baja
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex bg-soft px-5 py-3 text-xs text-muted">
          <span className="flex-1">Nombre</span>
          <span className="w-32">Alta</span>
          <span className="w-32">Baja</span>
          <span className="w-40">Estado</span>
          <span className="w-40">Inquilino</span>
        </div>
        {properties.map((p) => (
          <Link
            key={p.id}
            href={`/properties/${p.id}`}
            className="flex items-center border-t border-rule px-5 py-4 text-sm hover:bg-soft"
          >
            <span className="flex-1 font-semibold">{p.name}</span>
            <span className="w-32 text-muted">{formatDate(p.startDate)}</span>
            <span className="w-32 text-muted">
              {p.endDate ? formatDate(p.endDate) : "—"}
            </span>
            <span className="w-40">
              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  p.endDate ? "bg-chip text-muted" : "bg-accent-soft text-accent-ink"
                }`}
              >
                {p.endDate ? "De baja" : "Activa"}
              </span>
            </span>
            <span className="w-40 text-muted">{p.tenant?.name ?? "Sin inquilino"}</span>
          </Link>
        ))}
      </div>

      <div className="rounded-xl bg-warn-bg px-5 py-4 text-sm text-ink-soft">
        Dar de baja una propiedad no borra sus movimientos: solo deja de recibir cuotas de
        comunes y obra desde la fecha de baja.
      </div>
    </>
  );
}
