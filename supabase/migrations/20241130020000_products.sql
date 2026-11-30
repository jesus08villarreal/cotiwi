-- Catálogo ligero de conceptos/productos por negocio.
-- Proyecto: axtczpmrgbjkpqpmowbd

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  description text,
  unit_price numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_not_blank check (length(trim(name)) > 0),
  constraint products_unit_price_nonneg check (unit_price >= 0)
);

create index if not exists products_company_id_idx on public.products (company_id);
create index if not exists products_user_id_idx on public.products (user_id);
create unique index if not exists products_company_name_idx
  on public.products (company_id, lower(trim(name)));

drop trigger if exists set_updated_at on public.products;
create trigger set_updated_at
  before update on public.products
  for each row execute procedure public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists products_select_own on public.products;
create policy products_select_own on public.products
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists products_insert_own on public.products;
create policy products_insert_own on public.products
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companies c
      where c.id = products.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists products_update_own on public.products;
create policy products_update_own on public.products
  for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companies c
      where c.id = products.company_id and c.user_id = auth.uid()
    )
  );

drop policy if exists products_delete_own on public.products;
create policy products_delete_own on public.products
  for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, update, delete on public.products to authenticated;
