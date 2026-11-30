-- Clientes por negocio. Snapshot en quotes (nombre/correo/empresa) + client_id opcional.
-- Proyecto: axtczpmrgbjkpqpmowbd

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  company_name text,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clients_name_not_blank check (length(trim(name)) > 0)
);

create index if not exists clients_company_id_idx on public.clients (company_id);
create index if not exists clients_user_id_idx on public.clients (user_id);

drop trigger if exists set_updated_at on public.clients;
create trigger set_updated_at
  before update on public.clients
  for each row execute procedure public.set_updated_at();

alter table public.quotes
  add column if not exists client_id uuid references public.clients (id) on delete set null;

create index if not exists quotes_client_id_idx on public.quotes (client_id);

alter table public.clients enable row level security;

drop policy if exists clients_select_own on public.clients;
create policy clients_select_own on public.clients
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists clients_insert_own on public.clients;
create policy clients_insert_own on public.clients
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companies c
      where c.id = clients.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists clients_update_own on public.clients;
create policy clients_update_own on public.clients
  for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companies c
      where c.id = clients.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists clients_delete_own on public.clients;
create policy clients_delete_own on public.clients
  for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, update, delete on public.clients to authenticated;
