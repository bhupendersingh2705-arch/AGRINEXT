-- AGRINEXT Initial Database Schema & Row Level Security (RLS)
-- Apply via Supabase CLI (`supabase db push`) or Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. User Profiles (extends auth.users)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  preferred_language text not null default 'hi' check (preferred_language in ('hi', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Farm Profiles
create table if not exists public.farm_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  primary_crop text not null default 'tomato',
  custom_crop_name text,
  crop_stage text default 'unknown',
  state_name text default '',
  district_name text default '',
  village_name text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_farm_profiles_user_id on public.farm_profiles(user_id);

-- 3. Crop Queries and Reports
create table if not exists public.crop_queries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  farm_profile_id uuid references public.farm_profiles(id) on delete set null,
  crop_id text not null,
  custom_crop_name text,
  crop_stage text not null default 'unknown',
  state_name text not null default '',
  district_name text not null default '',
  village_name text not null default '',
  symptoms text[] not null default '{}',
  problem_description text not null default '',
  input_method text not null default 'tap' check (input_method in ('tap', 'text', 'voice')),
  photo_storage_path text,
  status text not null default 'pending' check (status in ('pending', 'completed', 'needs_review', 'demo')),
  mode text not null default 'live' check (mode in ('demo', 'live')),
  report_title jsonb not null default '{}'::jsonb,
  short_summary jsonb not null default '{}'::jsonb,
  key_finding jsonb not null default '{}'::jsonb,
  key_finding_bullets jsonb not null default '[]'::jsonb,
  supported_facts jsonb not null default '[]'::jsonb,
  possible_explanations jsonb not null default '[]'::jsonb,
  uncertainties jsonb not null default '[]'::jsonb,
  source_agreement_note jsonb not null default '{}'::jsonb,
  safe_next_steps jsonb not null default '[]'::jsonb,
  precautions jsonb not null default '[]'::jsonb,
  expert_guidance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_crop_queries_user_id on public.crop_queries(user_id);
create index if not exists idx_crop_queries_crop_id on public.crop_queries(crop_id);
create index if not exists idx_crop_queries_created_at on public.crop_queries(created_at desc);

-- 4. Report Sources (verified citations linked to a query/report)
create table if not exists public.report_sources (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.crop_queries(id) on delete cascade,
  title jsonb not null default '{}'::jsonb,
  publisher text not null,
  source_type text not null default 'other' check (source_type in ('icar', 'university', 'kvk', 'imd', 'other')),
  original_url text,
  published_date date,
  retrieval_date date not null default current_date,
  excerpt jsonb not null default '{}'::jsonb,
  is_demo_reference boolean not null default false,
  freshness_status text not null default 'unknown' check (freshness_status in ('demo', 'recent', 'older', 'unknown')),
  created_at timestamptz not null default now()
);

create index if not exists idx_report_sources_query_id on public.report_sources(query_id);

-- 5. Follow-up History
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.crop_queries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author text not null default 'farmer' check (author in ('farmer', 'system')),
  message text not null,
  response_note jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_follow_ups_query_id on public.follow_ups(query_id);

-- Enable Row Level Security (RLS)
alter table public.user_profiles enable row level security;
alter table public.farm_profiles enable row level security;
alter table public.crop_queries enable row level security;
alter table public.report_sources enable row level security;
alter table public.follow_ups enable row level security;

-- RLS Policies: users can only read/write their own rows
create policy "Users manage own profile"
  on public.user_profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users manage own farm profiles"
  on public.farm_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own crop queries"
  on public.crop_queries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users view sources for own queries"
  on public.report_sources for select
  using (
    exists (
      select 1 from public.crop_queries cq
      where cq.id = report_sources.query_id
        and cq.user_id = auth.uid()
    )
  );

create policy "Users manage own follow-ups"
  on public.follow_ups for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Storage Bucket for Crop Photos (private per user folder: `<user_id>/<filename>`)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'crop-photos',
  'crop-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Users upload own crop photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'crop-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users read own crop photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'crop-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own crop photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'crop-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
