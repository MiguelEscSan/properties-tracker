import Link from "next/link";
import { services } from "@/services";

export default async function LoginPage() {
  const owners = await services.owners.list();
  const names = owners.map((o) => o.name).join(", ");

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-line bg-white p-10">
        <div className="text-xl font-bold text-accent">Shared Walls</div>
        <h1 className="text-2xl font-bold">Entrar</h1>
        <p className="-mt-3 text-sm text-muted">Usa tu usuario propio</p>

        <label className="flex flex-col gap-1 text-sm text-ink-soft">
          Usuario
          <input
            type="text"
            placeholder={names}
            className="rounded-lg border border-line px-3 py-3"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-soft">
          Clave
          <input type="password" className="rounded-lg border border-line px-3 py-3" />
        </label>

        <Link
          href="/"
          className="rounded-lg bg-accent py-3 text-center font-semibold text-white"
        >
          Entrar
        </Link>
        <p className="text-center text-xs text-muted">
          Demo sin autenticación: los datos son de prueba.
        </p>
      </div>
    </div>
  );
}
