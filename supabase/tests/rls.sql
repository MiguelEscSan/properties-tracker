-- RLS checks: run after the migration, as a superuser, against a database
-- where auth.users exists (a Supabase project or a local Supabase stack).
-- Each check raises an exception when it fails, so a clean run prints NOTICE lines only.

begin;

-- Fixtures: one owner login, one tenant login, one outsider login.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000a001', 'owner@test.local'),
  ('00000000-0000-0000-0000-00000000a004', 'partner@test.local'),
  ('00000000-0000-0000-0000-00000000a002', 'tenant@test.local'),
  ('00000000-0000-0000-0000-00000000a003', 'outsider@test.local');

insert into public.owner (id, name, role) values
  ('00000000-0000-0000-0000-0000000000b1', 'Owner', 'admin'),
  ('00000000-0000-0000-0000-0000000000b2', 'Partner', 'partner');

insert into public.profiles (id, owner_id) values
  ('00000000-0000-0000-0000-00000000a001', '00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-00000000a004', '00000000-0000-0000-0000-0000000000b2');

insert into public.property (id, owner_id, name, start_date) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'Flat 1', '2020-01-01'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b1', 'Flat 2', '2020-01-01');

insert into public.tenant (id, property_id, user_id, name, rent, deposit, payment_day, start_date) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000c1',
   '00000000-0000-0000-0000-00000000a002', 'Tenant', 800, 800, 5, '2024-01-01');

insert into public.transaction (id, date, kind, description, amount, property_id) values
  ('00000000-0000-0000-0000-0000000000e1', '2026-01-10', 'income', 'Rent', 800,
   '00000000-0000-0000-0000-0000000000c1');

-- Switch to the authenticated role and set the JWT subject for each check.
create or replace function pg_temp.as_user(uid uuid) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- Tenant: sees only its own property and its own tenant row.
select pg_temp.as_user('00000000-0000-0000-0000-00000000a002');
do $$
begin
  if (select count(*) from public.property) <> 1 then
    raise exception 'tenant sees % properties, expected 1', (select count(*) from public.property);
  end if;
  if (select count(*) from public.transaction) <> 0 then
    raise exception 'tenant can read transactions';
  end if;
  if (select count(*) from public.owner) <> 0 then
    raise exception 'tenant can read owners';
  end if;
  raise notice 'ok: tenant reads only its own property and no finances';
end $$;
reset role;

-- Owner: sees all properties and finances.
select pg_temp.as_user('00000000-0000-0000-0000-00000000a001');
do $$
begin
  if (select count(*) from public.property) <> 2 then
    raise exception 'owner sees % properties, expected 2', (select count(*) from public.property);
  end if;
  if (select count(*) from public.transaction) <> 1 then
    raise exception 'owner cannot read its transactions';
  end if;
  raise notice 'ok: owner reads its properties and finances';
end $$;
reset role;

-- Partner (not admin): reads and records finance, but cannot change roles,
-- shares or delete ledger rows.
select pg_temp.as_user('00000000-0000-0000-0000-00000000a004');
do $$
declare n integer;
begin
  update public.owner set role = 'admin' where id = '00000000-0000-0000-0000-0000000000b2';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'partner promoted itself to admin'; end if;

  update public.owner set role = 'admin' where id = '00000000-0000-0000-0000-0000000000b1';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'partner changed the admin owner'; end if;

  begin
    insert into public.partner_share (owner_id, percent)
      values ('00000000-0000-0000-0000-0000000000b2', 50);
  exception when others then
    null; -- row level security rejects the write
  end;
  select count(*) into n from public.partner_share;
  if n <> 0 then raise exception 'partner wrote partner shares'; end if;

  delete from public.transaction where id = '00000000-0000-0000-0000-0000000000e1';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'partner deleted a ledger row'; end if;

  insert into public.transaction (id, date, kind, description, amount)
    values (gen_random_uuid(), '2026-02-01', 'expense', 'Partner expense', 20);
  raise notice 'ok: partner records finance but cannot change roles, shares or delete';
end $$;
reset role;

-- Admin: can write owner roles and partner shares.
select pg_temp.as_user('00000000-0000-0000-0000-00000000a001');
do $$
declare n integer;
begin
  update public.owner set role = 'partner' where id = '00000000-0000-0000-0000-0000000000b2';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'admin cannot change owner roles'; end if;

  insert into public.partner_share (owner_id, percent)
    values ('00000000-0000-0000-0000-0000000000b2', 50);
  select count(*) into n from public.partner_share;
  if n <> 1 then raise exception 'admin cannot write partner shares'; end if;
  raise notice 'ok: admin changes owner roles and partner shares';
end $$;
reset role;

-- Outsider: a login with no owner and no tenant row sees nothing.
select pg_temp.as_user('00000000-0000-0000-0000-00000000a003');
do $$
begin
  if (select count(*) from public.property) + (select count(*) from public.transaction) <> 0 then
    raise exception 'outsider can read data';
  end if;
  raise notice 'ok: outsider reads nothing';
end $$;
reset role;

rollback;
