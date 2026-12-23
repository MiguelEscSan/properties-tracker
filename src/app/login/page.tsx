import { Suspense } from "react";
import { services } from "@/composition/services";
import { signInAction } from "@/features/auth/ui/actions";
import { dataBackend } from "@/shared/infrastructure/supabase/config";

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

        {dataBackend === "supabase" ? (
          <label className="flex flex-col gap-1 text-sm text-ink-soft">
            Correo
            <input
              type="email"
              name="login"
              required
              autoComplete="username"
              className="rounded-lg border border-line px-3 py-3"
            />
          </label>
        ) : (
          <label className="flex flex-col gap-1 text-sm text-ink-soft">
            Usuario
            <select name="login" required className="rounded-lg border border-line px-3 py-3">
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        )}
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
      </form>
    </div>
  );
}
