/*
 * Single switch for the data backend. "mock" keeps the demo data in memory;
 * "supabase" uses Supabase Auth and the RLS-protected tables.
 */
export const dataBackend: "mock" | "supabase" =
  process.env.DATA_BACKEND === "supabase" ? "supabase" : "mock";

export function supabaseEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required.");
  }
  return { url, anonKey };
}
