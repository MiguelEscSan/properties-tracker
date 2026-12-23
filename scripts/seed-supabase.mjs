// Loads the demo data from src/services/mock/seed.ts into a Supabase project.
//
// Run once against a development or staging project, after the migration:
//   node scripts/seed-supabase.mjs
//
// Required environment variables (never commit them):
//   NEXT_PUBLIC_SUPABASE_URL       project URL
//   SUPABASE_SERVICE_ROLE_KEY      service role key; bypasses RLS, server-side only
//   DEMO_PASSWORD                  password for every demo login; no default
// Optional:
//   DEMO_EMAIL_DOMAIN              default "demo.local"; logins are <owner-id>@<domain>
//
// The script is idempotent: rows are upserted by their deterministic uuid, and
// demo logins that already exist are reused.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.DEMO_PASSWORD;
const emailDomain = process.env.DEMO_EMAIL_DOMAIN ?? "demo.local";

if (!url || !serviceKey || !password) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and DEMO_PASSWORD.");
  process.exit(1);
}

// Load the TypeScript seed without a build step.
function loadSeed() {
  const source = readFileSync(join(root, "src/services/mock/seed.ts"), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  new Function("module", "exports", "require", js)(mod, mod.exports, require);
  return mod.exports;
}

const seed = loadSeed();

// Deterministic uuid (RFC 4122 version 5) from a demo id, so ids stay stable across runs.
const NAMESPACE = "6f1c2b1e-8a4d-4c1f-9e2b-7d3a5f0c9e11";

function uuidFor(demoId) {
  const ns = Buffer.from(NAMESPACE.replace(/-/g, ""), "hex");
  const hash = createHash("sha1").update(ns).update(demoId).digest();
  const bytes = Buffer.from(hash.subarray(0, 16));
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

function check(label, { error }) {
  if (error) throw new Error(`${label}: ${error.message}`);
}

async function ensureLogin(owner) {
  const email = `${owner.id}@${emailDomain}`;
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (!error && data.user) return data.user.id;

  // Already exists: find it by email.
  const { data: list, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  check(`listUsers for ${email}`, { error: listError });
  const found = list.users.find((u) => u.email === email);
  if (!found) throw new Error(`could not create or find login ${email}: ${error?.message}`);
  return found.id;
}

async function main() {
  // 1. Owners and their logins.
  const ownerIds = new Map();
  for (const owner of seed.seedOwners) {
    const id = uuidFor(owner.id);
    ownerIds.set(owner.id, id);
    const authId = await ensureLogin(owner);
    check("owner", await supabase.from("owner").upsert({ id, name: owner.name, role: owner.role }));
    check("profile", await supabase.from("profiles").upsert({ id: authId, owner_id: id }));
  }

  // 2. Partner shares (percent by owner).
  const shares = Object.entries(seed.seedSettings.partnerShares).map(([demo, percent]) => ({
    owner_id: ownerIds.get(demo) ?? uuidFor(demo),
    percent,
  }));
  check("partner_share", await supabase.from("partner_share").upsert(shares));

  // 3. Properties and tenants. The demo data has no per-property owner, so the admin owns them.
  const admin = seed.seedOwners.find((o) => o.role === "admin");
  const adminId = ownerIds.get(admin.id);
  const properties = seed.seedProperties.map((p) => ({
    id: uuidFor(p.id),
    owner_id: adminId,
    name: p.name,
    start_date: p.startDate,
    end_date: p.endDate ?? null,
  }));
  check("property", await supabase.from("property").upsert(properties));

  const tenants = seed.seedProperties
    .filter((p) => p.tenant)
    .map((p) => ({
      id: uuidFor(`tenant-${p.id}`),
      property_id: uuidFor(p.id),
      user_id: null,
      name: p.tenant.name,
      rent: p.tenant.rent,
      deposit: p.tenant.deposit,
      payment_day: p.tenant.paymentDay,
      start_date: p.tenant.startDate,
      end_date: p.tenant.endDate ?? null,
    }));
  check("tenant", await supabase.from("tenant").upsert(tenants));

  // 4. Loans and works.
  const loans = seed.seedLoans.map((l) => ({
    id: uuidFor(l.id),
    name: l.name,
    principal: l.principal,
    annual_rate: l.annualRate,
    years: l.years,
    start_date: l.startDate,
  }));
  check("loan", await supabase.from("loan").upsert(loans));

  const works = seed.seedWorks.map((w) => ({
    id: uuidFor(w.id),
    name: w.name,
    start_date: w.startDate,
    end_date: w.endDate ?? null,
    loan_id: w.loanId ? uuidFor(w.loanId) : null,
  }));
  check("work", await supabase.from("work").upsert(works));

  // 5. Transactions. paid_by keeps "both" as text; owner ids become owner uuids.
  const txs = seed.seedTransactions.map((t) => ({
    id: uuidFor(t.id),
    date: t.date,
    kind: t.kind,
    scope: t.scope ?? null,
    property_id: t.propertyId ? uuidFor(t.propertyId) : null,
    work_id: t.workId ? uuidFor(t.workId) : null,
    loan_id: t.loanId ? uuidFor(t.loanId) : null,
    category: t.category ?? null,
    works_type: t.worksType ?? null,
    description: t.description,
    amount: t.amount,
    paid_by: t.paidBy === "both" || !t.paidBy ? (t.paidBy ?? null) : ownerIds.get(t.paidBy) ?? null,
    deductible: t.deductible ?? null,
  }));
  check("transaction", await supabase.from("transaction").upsert(txs));

  console.log(
    `Seeded ${seed.seedOwners.length} owners, ${properties.length} properties, ${tenants.length} tenants, ` +
      `${works.length} works, ${loans.length} loans, ${txs.length} transactions.`,
  );
  console.log(`Demo logins: <owner-id>@${emailDomain} with the password from DEMO_PASSWORD.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
