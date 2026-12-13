-- ═════════════════════════════════════════════════════════════
-- Under25 DSCE — 0001 schema
-- Tables, constraints, indexes and timestamps.
-- Run the migrations in order (0001 → 0005) in the Supabase SQL editor,
-- or with `supabase db push` if you use the Supabase CLI.
-- ═════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- Keeps updated_at fresh on every UPDATE.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── profiles ─────────────────────────────────────────────────
-- One row per auth user. `role` decides admin access. Users can NOT change
-- their own role: there is no UPDATE policy (see 0002). Promote admins
-- from the SQL editor only.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

-- ── events (gallery albums) ──────────────────────────────────
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 90),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null default 'Other' check (char_length(category) between 1 and 60),
  event_date date not null,
  cover_image text,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists events_public_idx on public.events (is_published, event_date desc);
create index if not exists events_featured_idx on public.events (is_featured) where is_featured;
create or replace trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

-- ── event_images ─────────────────────────────────────────────
create table if not exists public.event_images (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path) <= 300),
  caption text check (char_length(caption) <= 300),
  alt_text text check (char_length(alt_text) <= 300),
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists event_images_order_idx on public.event_images (event_id, display_order);

-- ── recruitment_applications ─────────────────────────────────
-- Never readable by the public. Inserted only via submit_application() (0003).
create table if not exists public.recruitment_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  branch text not null check (char_length(branch) <= 100),
  academic_year text not null check (char_length(academic_year) <= 30),
  preferred_teams text[] not null check (cardinality(preferred_teams) between 1 and 12),
  motivation text not null check (char_length(motivation) <= 1500),
  skills text not null check (char_length(skills) <= 1500),
  previous_experience text not null check (char_length(previous_experience) <= 1500),
  event_idea text not null check (char_length(event_idea) <= 1500),
  portfolio_url text check (char_length(portfolio_url) <= 300),
  consent boolean not null check (consent = true),
  status text not null default 'new'
    check (status in ('new', 'under_review', 'shortlisted', 'selected', 'not_selected')),
  review_notes text check (char_length(review_notes) <= 5000),
  cycle text not null, -- e.g. '2026-27'; lets the same student apply again next year
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Duplicate submission protection: one application per email per recruitment cycle.
create unique index if not exists applications_email_cycle_uniq
  on public.recruitment_applications (lower(email), cycle);
create index if not exists applications_status_idx on public.recruitment_applications (status, created_at desc);
create or replace trigger applications_touch before update on public.recruitment_applications
  for each row execute function public.touch_updated_at();

-- ── forms (Forms Hub) ────────────────────────────────────────
create table if not exists public.forms (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 90),
  description text not null default '' check (char_length(description) <= 1000),
  category text not null default 'survey'
    check (category in ('recruitment', 'event_registration', 'feedback', 'volunteer', 'workshop', 'suggestion', 'survey')),
  form_type text not null default 'internal' check (form_type in ('internal', 'external')),
  external_url text check (external_url is null or external_url ~ '^https://'),
  fields jsonb not null default '[]'::jsonb check (jsonb_typeof(fields) = 'array'),
  is_published boolean not null default false,
  opens_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint forms_external_needs_url check (form_type = 'internal' or external_url is not null),
  constraint forms_dates_order check (opens_at is null or closes_at is null or opens_at < closes_at)
);
create index if not exists forms_public_idx on public.forms (is_published, closes_at);
create or replace trigger forms_touch before update on public.forms
  for each row execute function public.touch_updated_at();

-- ── form_responses ───────────────────────────────────────────
create table if not exists public.form_responses (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms (id) on delete cascade,
  responses jsonb not null check (jsonb_typeof(responses) = 'object'),
  created_at timestamptz not null default now()
);
create index if not exists form_responses_form_idx on public.form_responses (form_id, created_at desc);

-- ── team_members ─────────────────────────────────────────────
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  position text not null check (char_length(position) between 1 and 100),
  photograph text,
  bio text not null default '' check (char_length(bio) <= 500),
  fun_fact text check (char_length(fun_fact) <= 200),
  favourite_song text check (char_length(favourite_song) <= 150),
  social_link text check (social_link is null or social_link ~ '^https://'),
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists team_order_idx on public.team_members (is_published, display_order);

-- ── milestones (About → "The lore so far") ───────────────────
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  milestone_date date not null,
  kind text not null default 'milestone'
    check (kind in ('founding', 'milestone', 'event', 'achievement', 'collaboration', 'summit')),
  photograph text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists milestones_date_idx on public.milestones (is_published, milestone_date);

-- ── site_settings (key/value, all values are PUBLIC) ─────────
create table if not exists public.site_settings (
  key text primary key check (key ~ '^[a-z_]+$'),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create or replace trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ── polls + poll_votes (anonymous Vibe Check) ────────────────
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) between 1 and 200),
  options jsonb not null check (jsonb_typeof(options) = 'array'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  selected_option text not null check (char_length(selected_option) <= 200),
  -- hash of a random per-browser token. Not linked to any person.
  voter_hash text not null,
  created_at timestamptz not null default now(),
  unique (poll_id, voter_hash)
);
create index if not exists poll_votes_poll_idx on public.poll_votes (poll_id, selected_option);

-- ── rate_limits (internal, used by the public RPC functions) ─
create table if not exists public.rate_limits (
  id bigserial primary key,
  bucket text not null,
  key_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_lookup_idx on public.rate_limits (bucket, key_hash, created_at);
