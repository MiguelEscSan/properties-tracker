/*
 * Single switch for the data backend. "mock" keeps the demo data in memory;
 * "supabase" uses Supabase Auth and the RLS-protected tables.
 */
export const dataBackend: "mock" | "supabase" =
  process.env.DATA_BACKEND === "supabase" ? "supabase" : "mock";
