-- Cotiwi schema, RLS, storage, triggers and numbering RPC.
-- Run this in the Supabase SQL editor (or via CLI migrations).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  active_company_id uuid,
  onboarding_completed_at timestamptz,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists companies_user_id_idx on public.companies (user_id);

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

create table if not exists public.brand_settings (
  company_id uuid primary key references public.companies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  business_name text not null default '',
  logo_path text,
  primary_color text not null default '#0F766E',
  default_tax_rate numeric(5, 2) not null default 16.00,
  currency text not null default 'MXN',
  quote_template text not null default 'classic',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint brand_settings_primary_color_hex
    check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  constraint brand_settings_tax_rate_range
    check (default_tax_rate >= 0 and default_tax_rate <= 100),
  constraint brand_settings_quote_template_check
    check (quote_template in ('classic', 'minimal', 'bold', 'editorial'))
);

create table if not exists public.quote_counters (
  company_id uuid primary key references public.companies (id) on delete cascade,
  last_number integer not null default 0
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  number text not null,
  status text not null default 'draft',
  client_name text not null default '',
  client_email text not null default '',
  client_company text,
  notes text,
  valid_until date,
  tax_rate numeric(5, 2) not null default 16.00,
  discount_type text not null default 'none',
  discount_value numeric(12, 2) not null default 0,
  subtotal numeric(12, 2) not null default 0,
  discount_amount numeric(12, 2) not null default 0,
  tax_amount numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  ai_brief text,
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  payment_status text not null default 'unpaid',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quotes_status_check
    check (status in ('draft', 'final', 'archived')),
  constraint quotes_discount_type_check
    check (discount_type in ('none', 'percent', 'amount')),
  constraint quotes_payment_status_check
    check (payment_status in ('unpaid', 'paid', 'waived')),
  constraint quotes_tax_rate_range
    check (tax_rate >= 0 and tax_rate <= 100),
  constraint quotes_discount_value_nonneg
    check (discount_value >= 0),
  constraint quotes_company_number_unique unique (company_id, number)
);

create table if not exists public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  position integer not null default 0,
  concept text not null default '',
  description text,
  quantity numeric(12, 2) not null default 1,
  unit_price numeric(12, 2) not null default 0,
  line_total numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quote_items_quantity_nonneg check (quantity >= 0),
  constraint quote_items_unit_price_nonneg check (unit_price >= 0)
);

create index if not exists quotes_user_id_created_at_idx
  on public.quotes (user_id, created_at desc);

create index if not exists quotes_company_id_created_at_idx
  on public.quotes (company_id, created_at desc);

create index if not exists quotes_user_id_status_idx
  on public.quotes (user_id, status);

create index if not exists quote_items_quote_id_position_idx
  on public.quote_items (quote_id, position);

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

alter table public.quotes
  add column if not exists client_id uuid references public.clients (id) on delete set null;

create index if not exists quotes_client_id_idx on public.quotes (client_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.profiles;
create trigger set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.companies;
create trigger set_updated_at
  before update on public.companies
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.brand_settings;
create trigger set_updated_at
  before update on public.brand_settings
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.quotes;
create trigger set_updated_at
  before update on public.quotes
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.quote_items;
create trigger set_updated_at
  before update on public.quote_items
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.products;
create trigger set_updated_at
  before update on public.products
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.clients;
create trigger set_updated_at
  before update on public.clients
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Signup: profile only. Onboarding crea la primera company.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, terms_accepted_at)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      ''
    ),
    case
      when coalesce(new.raw_user_meta_data->>'terms_accepted', '') in ('true', '1')
        then now()
      else null
    end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Quote numbering RPC (por company)
-- ---------------------------------------------------------------------------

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

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.brand_settings enable row level security;
alter table public.quote_counters enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.products enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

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

drop policy if exists quotes_select_own on public.quotes;
create policy quotes_select_own on public.quotes
  for select to authenticated
  using (user_id = auth.uid());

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

drop policy if exists quotes_delete_own on public.quotes;
create policy quotes_delete_own on public.quotes
  for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists items_select_own on public.quote_items;
create policy items_select_own on public.quote_items
  for select to authenticated
  using (
    exists (
      select 1 from public.quotes q
      where q.id = quote_items.quote_id and q.user_id = auth.uid()
    )
  );

drop policy if exists items_insert_own on public.quote_items;
create policy items_insert_own on public.quote_items
  for insert to authenticated
  with check (
    exists (
      select 1 from public.quotes q
      where q.id = quote_items.quote_id and q.user_id = auth.uid()
    )
  );

drop policy if exists items_update_own on public.quote_items;
create policy items_update_own on public.quote_items
  for update to authenticated
  using (
    exists (
      select 1 from public.quotes q
      where q.id = quote_items.quote_id and q.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.quotes q
      where q.id = quote_items.quote_id and q.user_id = auth.uid()
    )
  );

drop policy if exists items_delete_own on public.quote_items;
create policy items_delete_own on public.quote_items
  for delete to authenticated
  using (
    exists (
      select 1 from public.quotes q
      where q.id = quote_items.quote_id and q.user_id = auth.uid()
    )
  );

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

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.companies to authenticated;
grant select, insert, update, delete on public.brand_settings to authenticated;
grant select, insert on public.quote_counters to authenticated;
grant select, insert, update, delete on public.quotes to authenticated;
grant select, insert, update, delete on public.quote_items to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.clients to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: brand-assets
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'brand-assets',
  'brand-assets',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists brand_assets_public_read on storage.objects;
create policy brand_assets_public_read on storage.objects
  for select to public
  using (bucket_id = 'brand-assets');

drop policy if exists brand_assets_insert_own on storage.objects;
create policy brand_assets_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'brand-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists brand_assets_update_own on storage.objects;
create policy brand_assets_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'brand-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'brand-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists brand_assets_delete_own on storage.objects;
create policy brand_assets_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'brand-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Storage: list-photos (privado, foto de lista a mano)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'list-photos',
  'list-photos',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists list_photos_select_own on storage.objects;
create policy list_photos_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'list-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists list_photos_insert_own on storage.objects;
create policy list_photos_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'list-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists list_photos_update_own on storage.objects;
create policy list_photos_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'list-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'list-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists list_photos_delete_own on storage.objects;
create policy list_photos_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'list-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
