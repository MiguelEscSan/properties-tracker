-- Domain model for the properties tracker.
-- Mirrors the target ERD: profiles (login), owner, partner_share, property,
-- tenant, loan, work, work_property, transaction.
-- Every table has row level security enabled; see the policies at the end.

create extension if not exists pgcrypto;

-- Owners: people who own properties and share company costs.
create table public.owner (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null check (role in ('admin', 'partner'))
);

-- Profiles: one row per auth.users login that is an owner. Tenant logins are
-- linked from the tenant table (tenant.user_id), not from here.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  owner_id uuid unique references public.owner (id) on delete set null
);

-- Percent of partner expenses paid by each owner (was Settings.partnerShares).
create table public.partner_share (
  owner_id uuid primary key references public.owner (id) on delete cascade,
  percent numeric not null check (percent >= 0 and percent <= 100)
);

create table public.property (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.owner (id),
  name text not null,
  start_date date not null,
  end_date date
);

-- Tenants can log in later, so user_id is optional and unique.
create table public.tenant (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.property (id) on delete cascade,
  user_id uuid unique references auth.users (id) on delete set null,
  name text not null,
  rent numeric not null check (rent >= 0),
  deposit numeric not null check (deposit >= 0),
  payment_day integer not null check (payment_day between 1 and 31),
  start_date date not null,
  end_date date
);

create table public.loan (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  principal numeric not null check (principal >= 0),
  annual_rate numeric not null check (annual_rate >= 0),
  years integer not null check (years > 0),
  start_date date not null
);

-- Works are company-level unless rows in work_property split them.
create table public.work (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date not null,
  end_date date,
  loan_id uuid references public.loan (id) on delete set null
);

create table public.work_property (
  work_id uuid not null references public.work (id) on delete cascade,
  property_id uuid not null references public.property (id) on delete cascade,
  share numeric not null check (share >= 0 and share <= 100),
  primary key (work_id, property_id)
);

create table public.transaction (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  kind text not null check (kind in ('income', 'expense')),
  scope text check (scope in ('own', 'common', 'works', 'company')),
  property_id uuid references public.property (id) on delete set null,
  work_id uuid references public.work (id) on delete set null,
  loan_id uuid references public.loan (id) on delete set null,
  category text,
  works_type text check (works_type in ('works', 'loan_installment', 'insurance', 'water', 'electricity')),
  description text not null,
  amount numeric not null check (amount >= 0),
  paid_by text,
  deductible boolean
);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

-- Helpers run as the table owner so policies on profiles do not recurse.
create or replace function public.current_owner_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select owner_id from public.profiles where id = (select auth.uid());
$$;

create or replace function public.tenant_property_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select property_id from public.tenant where user_id = (select auth.uid());
$$;

create or replace function public.current_owner_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.owner o on o.id = p.owner_id
    where p.id = (select auth.uid()) and o.role = 'admin'
  );
$$;

revoke all on function public.current_owner_id() from public, anon;
revoke all on function public.current_owner_is_admin() from public, anon;
grant execute on function public.current_owner_is_admin() to authenticated;
revoke all on function public.tenant_property_ids() from public, anon;
grant execute on function public.current_owner_id() to authenticated;
grant execute on function public.tenant_property_ids() to authenticated;

alter table public.owner enable row level security;
alter table public.profiles enable row level security;
alter table public.partner_share enable row level security;
alter table public.property enable row level security;
alter table public.tenant enable row level security;
alter table public.loan enable row level security;
alter table public.work enable row level security;
alter table public.work_property enable row level security;
alter table public.transaction enable row level security;

-- Profiles: a login reads only its own row. Nobody writes it from the client.
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

-- Owners and shares: every owner reads them; only admins change them.
-- Without the admin check, a partner could change its own role or other shares.
create policy owner_select on public.owner
  for select to authenticated
  using (public.current_owner_id() is not null);

create policy owner_admin_write on public.owner
  for all to authenticated
  using (public.current_owner_is_admin())
  with check (public.current_owner_is_admin());

create policy partner_share_select on public.partner_share
  for select to authenticated
  using (public.current_owner_id() is not null);

create policy partner_share_admin_write on public.partner_share
  for all to authenticated
  using (public.current_owner_is_admin())
  with check (public.current_owner_is_admin());

-- Properties: owners manage their own properties; a tenant reads the one they rent.
create policy property_owner_all on public.property
  for all to authenticated
  using (owner_id = public.current_owner_id())
  with check (owner_id = public.current_owner_id());

create policy property_tenant_select on public.property
  for select to authenticated
  using (id in (select public.tenant_property_ids()));

-- Tenants: owners manage tenants of their properties; a tenant reads its own row.
create policy tenant_owner_all on public.tenant
  for all to authenticated
  using (property_id in (select id from public.property where owner_id = public.current_owner_id()))
  with check (property_id in (select id from public.property where owner_id = public.current_owner_id()));

create policy tenant_self_select on public.tenant
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Finance: any owner reads and records entries; only admins delete them.
-- Partners cannot erase the shared ledger.
create policy loan_select on public.loan
  for select to authenticated using (public.current_owner_id() is not null);
create policy loan_insert on public.loan
  for insert to authenticated with check (public.current_owner_id() is not null);
create policy loan_update on public.loan
  for update to authenticated using (public.current_owner_id() is not null) with check (public.current_owner_id() is not null);
create policy loan_admin_delete on public.loan
  for delete to authenticated using (public.current_owner_is_admin());

create policy work_select on public.work
  for select to authenticated using (public.current_owner_id() is not null);
create policy work_insert on public.work
  for insert to authenticated with check (public.current_owner_id() is not null);
create policy work_update on public.work
  for update to authenticated using (public.current_owner_id() is not null) with check (public.current_owner_id() is not null);
create policy work_admin_delete on public.work
  for delete to authenticated using (public.current_owner_is_admin());

create policy work_property_select on public.work_property
  for select to authenticated using (public.current_owner_id() is not null);
create policy work_property_insert on public.work_property
  for insert to authenticated with check (public.current_owner_id() is not null);
create policy work_property_update on public.work_property
  for update to authenticated using (public.current_owner_id() is not null) with check (public.current_owner_id() is not null);
create policy work_property_admin_delete on public.work_property
  for delete to authenticated using (public.current_owner_is_admin());

create policy transaction_select on public.transaction
  for select to authenticated using (public.current_owner_id() is not null);
create policy transaction_insert on public.transaction
  for insert to authenticated with check (public.current_owner_id() is not null);
create policy transaction_update on public.transaction
  for update to authenticated using (public.current_owner_id() is not null) with check (public.current_owner_id() is not null);
create policy transaction_admin_delete on public.transaction
  for delete to authenticated using (public.current_owner_is_admin());
