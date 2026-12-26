-- AGRINEXT Phase 1 Schema Hardening Migration
-- Adds automatic user profile provisioning, updated_at triggers, 'failed' query status,
-- and safe non-secret error_message storage on crop_queries.
-- Does NOT modify 001_initial_schema.sql.

-- 1. Reusable updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
  before update on public.user_profiles
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_farm_profiles_updated_at on public.farm_profiles;
create trigger trg_farm_profiles_updated_at
  before update on public.farm_profiles
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_crop_queries_updated_at on public.crop_queries;
create trigger trg_crop_queries_updated_at
  before update on public.crop_queries
  for each row
  execute function public.set_updated_at();

-- 2. Automatic user_profiles row provisioning on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_lang text;
  safe_lang text;
  safe_name text;
begin
  raw_lang := coalesce(new.raw_user_meta_data ->> 'preferred_language', 'hi');
  if raw_lang in ('hi', 'en') then
    safe_lang := raw_lang;
  else
    safe_lang := 'hi';
  end if;

  safe_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), '');

  insert into public.user_profiles (id, display_name, preferred_language)
  values (new.id, safe_name, safe_lang)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 3. Expand crop_queries.status to include 'failed' and add optional error_message column
do $$
declare
  existing_constraint text;
begin
  select c.conname into existing_constraint
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'crop_queries'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) ilike '%status%';

  if existing_constraint is not null then
    execute format('alter table public.crop_queries drop constraint %I', existing_constraint);
  end if;
end;
$$;

alter table public.crop_queries
  add constraint crop_queries_status_check
  check (status in ('pending', 'completed', 'needs_review', 'demo', 'failed'));

alter table public.crop_queries
  add column if not exists error_message text;

create index if not exists idx_crop_queries_status on public.crop_queries(status);
