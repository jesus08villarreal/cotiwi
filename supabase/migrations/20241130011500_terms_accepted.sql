-- Términos aceptados en el perfil (cuenta), no en el negocio.
-- Proyecto: axtczpmrgbjkpqpmowbd

alter table public.profiles
  add column if not exists terms_accepted_at timestamptz;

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
