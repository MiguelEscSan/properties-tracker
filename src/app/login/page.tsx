import { Suspense } from "react";
import { services } from "@/services";
import { signInAction } from "@/lib/auth-actions";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginForm({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, owners] = await Promise.all([searchParams, services.owners.list()]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form
        action={signInAction}
        className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-line bg-white p-10"
      >
        <div className="text-xl font-bold text-accent">Shared Walls</div>
        <h1 className="text-2xl font-bold">Entrar</h1>

        <label className="flex flex-col gap-1 text-sm text-ink-soft">
          Usuario
          <select name="userId" required className="rounded-lg border border-line px-3 py-3">
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-soft">
          Clave
          <input
            type="password"
            name="password"
            required
            className="rounded-lg border border-line px-3 py-3"
          />
        </label>

        {error && <p className="text-sm text-warn">Usuario o clave incorrectos.</p>}

        <button type="submit" className="rounded-lg bg-accent py-3 font-semibold text-white">
          Entrar
        </button>
        <p className="text-center text-xs text-muted">Demo: la clave es «demo».</p>
      </form>
    </div>
  );
}
