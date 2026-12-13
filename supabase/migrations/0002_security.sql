-- ═════════════════════════════════════════════════════════════
-- Under25 DSCE — 0002 security: roles + Row Level Security
-- Access is enforced HERE, in the database, not just in the UI.
-- ═════════════════════════════════════════════════════════════

-- Is the current user an admin? SECURITY DEFINER so it can read profiles
-- without recursive RLS checks. Returns false for anonymous visitors.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Every new auth user gets a 'member' profile. They are NOT admins until
-- someone promotes them from the SQL editor (see README).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role) values (new.id, 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Enable RLS on every table ────────────────────────────────
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_images enable row level security;
alter table public.recruitment_applications enable row level security;
alter table public.forms enable row level security;
alter table public.form_responses enable row level security;
alter table public.team_members enable row level security;
alter table public.milestones enable row level security;
alter table public.site_settings enable row level security;
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
alter table public.rate_limits enable row level security; -- no policies = no direct access at all

-- ── profiles ─────────────────────────────────────────────────
-- Read your own profile (admins can read all). NO insert/update/delete
-- policies, so nobody can give themselves admin through the API.
create policy "profiles: read own" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- ── events ───────────────────────────────────────────────────
create policy "events: public reads published" on public.events
  for select to anon, authenticated
  using (is_published or public.is_admin());
create policy "events: admin inserts" on public.events
  for insert to authenticated with check (public.is_admin());
create policy "events: admin updates" on public.events
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "events: admin deletes" on public.events
  for delete to authenticated using (public.is_admin());

-- ── event_images ─────────────────────────────────────────────
create policy "images: public reads published albums" on public.event_images
  for select to anon, authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.events e where e.id = event_id and e.is_published)
  );
create policy "images: admin inserts" on public.event_images
  for insert to authenticated with check (public.is_admin());
create policy "images: admin updates" on public.event_images
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "images: admin deletes" on public.event_images
  for delete to authenticated using (public.is_admin());

-- ── recruitment_applications (admins only, never public) ─────
create policy "applications: admin reads" on public.recruitment_applications
  for select to authenticated using (public.is_admin());
create policy "applications: admin updates" on public.recruitment_applications
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "applications: admin deletes" on public.recruitment_applications
  for delete to authenticated using (public.is_admin());
-- (no insert policy: the public can only submit through submit_application())

-- ── forms ────────────────────────────────────────────────────
create policy "forms: public reads published" on public.forms
  for select to anon, authenticated
  using (is_published or public.is_admin());
create policy "forms: admin inserts" on public.forms
  for insert to authenticated with check (public.is_admin());
create policy "forms: admin updates" on public.forms
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "forms: admin deletes" on public.forms
  for delete to authenticated using (public.is_admin());

-- ── form_responses (admins only) ─────────────────────────────
create policy "responses: admin reads" on public.form_responses
  for select to authenticated using (public.is_admin());
create policy "responses: admin deletes" on public.form_responses
  for delete to authenticated using (public.is_admin());

-- ── team_members ─────────────────────────────────────────────
create policy "team: public reads published" on public.team_members
  for select to anon, authenticated using (is_published or public.is_admin());
create policy "team: admin inserts" on public.team_members
  for insert to authenticated with check (public.is_admin());
create policy "team: admin updates" on public.team_members
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "team: admin deletes" on public.team_members
  for delete to authenticated using (public.is_admin());

-- ── milestones ───────────────────────────────────────────────
create policy "milestones: public reads published" on public.milestones
  for select to anon, authenticated using (is_published or public.is_admin());
create policy "milestones: admin inserts" on public.milestones
  for insert to authenticated with check (public.is_admin());
create policy "milestones: admin updates" on public.milestones
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "milestones: admin deletes" on public.milestones
  for delete to authenticated using (public.is_admin());

-- ── site_settings (public read, admin write) ─────────────────
create policy "settings: public reads" on public.site_settings
  for select to anon, authenticated using (true);
create policy "settings: admin inserts" on public.site_settings
  for insert to authenticated with check (public.is_admin());
create policy "settings: admin updates" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "settings: admin deletes" on public.site_settings
  for delete to authenticated using (public.is_admin());

-- ── polls ────────────────────────────────────────────────────
create policy "polls: public reads" on public.polls
  for select to anon, authenticated using (is_active or public.is_admin());
create policy "polls: admin manages" on public.polls
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── poll_votes (admins can read raw rows; public uses aggregate RPC) ─
create policy "votes: admin reads" on public.poll_votes
  for select to authenticated using (public.is_admin());
