-- Multi-company: un usuario, varios negocios.
-- Proyecto: axtczpmrgbjkpqpmowbd

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists companies_user_id_idx on public.companies (user_id);

-- Una company por cada brand_settings legado (1:1 actual).
insert into public.companies (id, user_id, name, created_at, updated_at)
select gen_random_uuid(), user_id, coalesce(nullif(trim(business_name), ''), 'Mi negocio'), created_at, updated_at
from public.brand_settings
where not exists (
  select 1 from public.companies c where c.user_id = brand_settings.user_id
);

alter table public.brand_settings
  add column if not exists company_id uuid;

update public.brand_settings bs
set company_id = c.id
from public.companies c
where c.user_id = bs.user_id
  and bs.company_id is null;

delete from public.brand_settings where company_id is null;

delete from public.brand_settings bs
where bs.ctid not in (
  select min(b.ctid) from public.brand_settings b group by b.company_id
);

alter table public.brand_settings
  alter column company_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'brand_settings_company_id_fkey'
  ) then
    alter table public.brand_settings
      add constraint brand_settings_company_id_fkey
      foreign key (company_id) references public.companies (id) on delete cascade;
  end if;
end $$;

alter table public.brand_settings drop constraint if exists brand_settings_pkey;
alter table public.brand_settings add primary key (company_id);

alter table public.quotes add column if not exists company_id uuid;

update public.quotes q
set company_id = c.id
from public.companies c
where c.user_id = q.user_id
  and q.company_id is null;

-- Cotizaciones huérfanas: no deberían existir; si quedan, se asignan al primer negocio.
update public.quotes q
set company_id = (
  select c.id from public.companies c where c.user_id = q.user_id order by c.created_at limit 1
)
where q.company_id is null;

alter table public.quotes
  alter column company_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'quotes_company_id_fkey'
  ) then
    alter table public.quotes
      add constraint quotes_company_id_fkey
      foreign key (company_id) references public.companies (id) on delete cascade;
  end if;
end $$;

alter table public.quotes drop constraint if exists quotes_user_number_unique;
alter table public.quotes drop constraint if exists quotes_company_number_unique;
alter table public.quotes
  add constraint quotes_company_number_unique unique (company_id, number);

create index if not exists quotes_company_id_created_at_idx
  on public.quotes (company_id, created_at desc);

alter table public.profiles
  add column if not exists active_company_id uuid,
  add column if not exists onboarding_completed_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_active_company_id_fkey'
  ) then
    alter table public.profiles
      add constraint profiles_active_company_id_fkey
      foreign key (active_company_id) references public.companies (id) on delete set null;
  end if;
end $$;

update public.profiles p
set
  active_company_id = coalesce(
    p.active_company_id,
    (select c.id from public.companies c where c.user_id = p.id order by c.created_at limit 1)
  ),
  onboarding_completed_at = coalesce(
    p.onboarding_completed_at,
    (select bs.onboarding_completed_at from public.brand_settings bs where bs.user_id = p.id order by bs.created_at limit 1)
  );

alter table public.brand_settings drop column if exists onboarding_completed_at;

-- Contador por company
alter table public.quote_counters add column if not exists company_id uuid;

update public.quote_counters qc
set company_id = c.id
from public.companies c
where c.user_id = qc.user_id
  and qc.company_id is null;

delete from public.quote_counters where company_id is null;

alter table public.quote_counters
  alter column company_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'quote_counters_company_id_fkey'
  ) then
    alter table public.quote_counters
      add constraint quote_counters_company_id_fkey
      foreign key (company_id) references public.companies (id) on delete cascade;
  end if;
end $$;

alter table public.quote_counters drop constraint if exists quote_counters_pkey;
alter table public.quote_counters add primary key (company_id);
alter table public.quote_counters drop column if exists user_id;

drop trigger if exists set_updated_at on public.companies;
create trigger set_updated_at
  before update on public.companies
  for each row execute procedure public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      ''
    )
  );
  return new;
end;
$$;

create or replace function public.next_quote_number(p_company_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
  owner uuid;
begin
  select user_id into owner from public.companies where id = p_company_id;
  if owner is null or owner is distinct from auth.uid() then
    raise exception 'not allowed';
  end if;

  update public.quote_counters
  set last_number = last_number + 1
  where company_id = p_company_id
  returning last_number into n;

  if n is null then
    insert into public.quote_counters (company_id, last_number)
    values (p_company_id, 1)
    on conflict (company_id) do update
      set last_number = public.quote_counters.last_number + 1
    returning last_number into n;
  end if;

  return 'Q-' || lpad(n::text, 4, '0');
end;
$$;

grant execute on function public.next_quote_number(uuid) to authenticated;
revoke execute on function public.next_quote_number(uuid) from anon, public;

alter table public.companies enable row level security;

drop policy if exists companies_select_own on public.companies;
create policy companies_select_own on public.companies
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists companies_insert_own on public.companies;
create policy companies_insert_own on public.companies
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists companies_update_own on public.companies;
create policy companies_update_own on public.companies
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists companies_delete_own on public.companies;
create policy companies_delete_own on public.companies
  for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists brand_select_own on public.brand_settings;
create policy brand_select_own on public.brand_settings
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists brand_insert_own on public.brand_settings;
create policy brand_insert_own on public.brand_settings
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists brand_update_own on public.brand_settings;
create policy brand_update_own on public.brand_settings
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists brand_delete_own on public.brand_settings;
create policy brand_delete_own on public.brand_settings
  for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists counters_select_own on public.quote_counters;
create policy counters_select_own on public.quote_counters
  for select to authenticated
  using (
    exists (
      select 1 from public.companies c
      where c.id = quote_counters.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists counters_insert_own on public.quote_counters;
create policy counters_insert_own on public.quote_counters
  for insert to authenticated
  with check (
    exists (
      select 1 from public.companies c
      where c.id = quote_counters.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists quotes_insert_own on public.quotes;
create policy quotes_insert_own on public.quotes
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companies c
      where c.id = quotes.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists quotes_update_own on public.quotes;
create policy quotes_update_own on public.quotes
  for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companies c
      where c.id = quotes.company_id and c.user_id = auth.uid()
    )
  );

grant select, insert, update, delete on public.companies to authenticated;
grant select, insert, update, delete on public.brand_settings to authenticated;
grant select, insert on public.quote_counters to authenticated;
