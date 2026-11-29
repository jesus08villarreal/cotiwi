-- Onboarding obligatorio + estilo de cotización.
-- Proyecto: axtczpmrgbjkpqpmowbd

alter table public.brand_settings
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists quote_template text not null default 'classic';

alter table public.brand_settings
  drop constraint if exists brand_settings_quote_template_check;

alter table public.brand_settings
  add constraint brand_settings_quote_template_check
  check (quote_template in ('classic', 'minimal', 'bold', 'editorial'));

-- Fuerza el wizard una vez para cuentas existentes. No toca marca ni logo.
update public.brand_settings
  set onboarding_completed_at = null;
