-- ═════════════════════════════════════════════════════════════
-- Under25 DSCE — 0003 public submission functions
-- The public NEVER writes to tables directly. Each submission goes through
-- a SECURITY DEFINER function that:
--   • validates every field server-side (the browser can be bypassed)
--   • sanitises text (trims, strips control characters, enforces lengths)
--   • rate-limits by hashed IP address
--   • blocks duplicates
-- Friendly error messages are raised with a machine-readable HINT.
-- ═════════════════════════════════════════════════════════════

-- Trim, drop control characters, enforce max length. NULL-safe.
create or replace function public.clean_text(p text, max_len int, field text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v text;
begin
  if p is null then return null; end if;
  v := btrim(regexp_replace(p, '[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]', '', 'g'));
  if char_length(v) > max_len then
    raise exception using errcode = 'P0001', message = field || ' is too long (max ' || max_len || ' characters).', hint = 'too_long';
  end if;
  return v;
end;
$$;

-- Hash of the caller's IP (from the API gateway headers). Raw IPs are never stored.
create or replace function public.request_ip_hash()
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  headers json;
  ip text;
begin
  headers := nullif(current_setting('request.headers', true), '')::json;
  ip := coalesce(
    split_part(headers ->> 'x-forwarded-for', ',', 1),
    headers ->> 'x-real-ip',
    'unknown'
  );
  return md5('u25dsce:' || btrim(ip));
end;
$$;

-- Throws if this IP has made more than `max_hits` calls to `bucket` in `win`.
-- NOTE: whole campuses can share one IP (NAT), so limits are deliberately generous.
create or replace function public.check_rate_limit(bucket text, max_hits int, win interval)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  k text := public.request_ip_hash();
  hits int;
begin
  -- opportunistic cleanup of old rows
  delete from public.rate_limits where created_at < now() - interval '1 day';
  select count(*) into hits from public.rate_limits r
    where r.bucket = check_rate_limit.bucket and r.key_hash = k and r.created_at > now() - win;
  if hits >= max_hits then
    raise exception using errcode = 'P0001',
      message = 'Whoa, that''s a lot of submissions from your network. Take a breather and try again in a bit.',
      hint = 'rate_limited';
  end if;
  insert into public.rate_limits (bucket, key_hash) values (check_rate_limit.bucket, k);
end;
$$;

-- ── Recruitment ──────────────────────────────────────────────
create or replace function public.submit_application(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- Optional: restrict to college email domains, e.g. array['dsce.edu.in'].
  -- Keep in sync with ALLOWED_EMAIL_DOMAINS in src/config/site.ts.
  allowed_domains text[] := array[]::text[];
  is_open boolean;
  v_cycle text;
  v_teams_allowed jsonb;
  v_name text;
  v_email text;
  v_branch text;
  v_year text;
  v_teams text[];
  v_motivation text;
  v_skills text;
  v_prev text;
  v_idea text;
  v_portfolio text;
begin
  -- Honeypot: bots fill hidden fields. Pretend it worked, store nothing.
  if coalesce(payload ->> 'website', '') <> '' then
    return jsonb_build_object('ok', true);
  end if;

  select coalesce((value #>> '{}')::boolean, false) into is_open from public.site_settings where key = 'recruitment_open';
  if not coalesce(is_open, false) then
    raise exception using errcode = 'P0001', message = 'Recruitment is closed right now.', hint = 'recruitment_closed';
  end if;

  select value #>> '{}' into v_cycle from public.site_settings where key = 'recruitment_cycle';
  v_cycle := coalesce(v_cycle, to_char(now(), 'YYYY'));
  select value into v_teams_allowed from public.site_settings where key = 'recruitment_teams';

  v_name := public.clean_text(payload ->> 'full_name', 100, 'Name');
  v_email := lower(public.clean_text(payload ->> 'email', 254, 'Email'));
  v_branch := public.clean_text(payload ->> 'branch', 100, 'Branch');
  v_year := public.clean_text(payload ->> 'academic_year', 30, 'Year');
  v_motivation := public.clean_text(payload ->> 'motivation', 1500, 'Motivation');
  v_skills := public.clean_text(payload ->> 'skills', 1500, 'Skills');
  v_prev := public.clean_text(payload ->> 'previous_experience', 1500, 'Previous experience');
  v_idea := public.clean_text(payload ->> 'event_idea', 1500, 'Event idea');
  v_portfolio := nullif(public.clean_text(payload ->> 'portfolio_url', 300, 'Portfolio link'), '');

  if coalesce(char_length(v_name), 0) < 2 then
    raise exception using errcode = 'P0001', message = 'Please enter your full name.', hint = 'invalid';
  end if;
  if v_email is null or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
    raise exception using errcode = 'P0001', message = 'Please enter a valid email address.', hint = 'invalid';
  end if;
  if cardinality(allowed_domains) > 0 and split_part(v_email, '@', 2) <> all (allowed_domains) then
    raise exception using errcode = 'P0001', message = 'Please use your college email address.', hint = 'invalid';
  end if;
  if coalesce(v_branch, '') = '' or coalesce(v_year, '') = '' then
    raise exception using errcode = 'P0001', message = 'Branch and year are required.', hint = 'invalid';
  end if;
  if coalesce(char_length(v_motivation), 0) < 20 or coalesce(char_length(v_skills), 0) < 20
     or coalesce(char_length(v_prev), 0) < 2 or coalesce(char_length(v_idea), 0) < 10 then
    raise exception using errcode = 'P0001', message = 'Please answer all the story questions.', hint = 'invalid';
  end if;
  if v_portfolio is not null and v_portfolio !~ '^https?://\S+\.\S+' then
    raise exception using errcode = 'P0001', message = 'Portfolio links should start with https://', hint = 'invalid';
  end if;
  if coalesce((payload ->> 'consent')::boolean, false) is not true then
    raise exception using errcode = 'P0001', message = 'Consent is required to process your application.', hint = 'invalid';
  end if;

  -- Teams: must be a non-empty array of known team names.
  if jsonb_typeof(payload -> 'preferred_teams') <> 'array' then
    raise exception using errcode = 'P0001', message = 'Pick at least one team.', hint = 'invalid';
  end if;
  select array_agg(distinct t) into v_teams from jsonb_array_elements_text(payload -> 'preferred_teams') t;
  if v_teams is null or cardinality(v_teams) = 0 or cardinality(v_teams) > 12 then
    raise exception using errcode = 'P0001', message = 'Pick at least one team.', hint = 'invalid';
  end if;
  if v_teams_allowed is not null and exists (
    select 1 from unnest(v_teams) t where not (v_teams_allowed ? t)
  ) then
    raise exception using errcode = 'P0001', message = 'One of the selected teams is not available.', hint = 'invalid';
  end if;

  perform public.check_rate_limit('application', 20, interval '1 hour');

  begin
    insert into public.recruitment_applications (
      full_name, email, branch, academic_year, preferred_teams, motivation, skills,
      previous_experience, event_idea, portfolio_url, consent, cycle
    ) values (
      v_name, v_email, v_branch, v_year, v_teams, v_motivation, v_skills,
      v_prev, v_idea, v_portfolio, true, v_cycle
    );
  exception when unique_violation then
    raise exception using errcode = 'P0001',
      message = 'Looks like you''ve already applied with this email this cycle. We''ve got you. No need to apply twice!',
      hint = 'duplicate';
  end;

  return jsonb_build_object('ok', true);
end;
$$;

-- ── Forms Hub responses ──────────────────────────────────────
create or replace function public.submit_form_response(p_form_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  f public.forms%rowtype;
  fld jsonb;
  fid text;
  ftype text;
  freq boolean;
  val jsonb;
  sval text;
  cleaned jsonb := '{}'::jsonb;
  opt text;
begin
  select * into f from public.forms where id = p_form_id;
  if not found or not f.is_published or f.form_type <> 'internal' then
    raise exception using errcode = 'P0001', message = 'This form is not available.', hint = 'not_found';
  end if;
  if f.opens_at is not null and f.opens_at > now() then
    raise exception using errcode = 'P0001', message = 'This form hasn''t opened yet.', hint = 'not_open';
  end if;
  if f.closes_at is not null and f.closes_at <= now() then
    raise exception using errcode = 'P0001', message = 'This form is closed.', hint = 'closed';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or pg_column_size(p_answers) > 60000 then
    raise exception using errcode = 'P0001', message = 'Invalid answers.', hint = 'invalid';
  end if;

  for fld in select * from jsonb_array_elements(f.fields) loop
    fid := fld ->> 'id';
    ftype := fld ->> 'type';
    freq := coalesce((fld ->> 'required')::boolean, false);
    val := p_answers -> fid;

    if ftype = 'checkboxes' then
      if val is null or jsonb_typeof(val) <> 'array' or jsonb_array_length(val) = 0 then
        if freq then
          raise exception using errcode = 'P0001', message = 'Please answer: ' || (fld ->> 'label'), hint = 'invalid';
        end if;
        continue;
      end if;
      for opt in select jsonb_array_elements_text(val) loop
        if not ((fld -> 'options') ? opt) then
          raise exception using errcode = 'P0001', message = 'Invalid option for: ' || (fld ->> 'label'), hint = 'invalid';
        end if;
      end loop;
      cleaned := cleaned || jsonb_build_object(fid, val);
    else
      sval := case when val is not null and jsonb_typeof(val) = 'string' then val #>> '{}' else null end;
      sval := public.clean_text(sval, case when ftype = 'long_text' then 3000 else 300 end, coalesce(fld ->> 'label', 'Answer'));
      if coalesce(sval, '') = '' then
        if freq then
          raise exception using errcode = 'P0001', message = 'Please answer: ' || (fld ->> 'label'), hint = 'invalid';
        end if;
        continue;
      end if;
      if ftype = 'email' and sval !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
        raise exception using errcode = 'P0001', message = 'Invalid email for: ' || (fld ->> 'label'), hint = 'invalid';
      end if;
      if ftype in ('dropdown', 'multiple_choice') and not ((fld -> 'options') ? sval) then
        raise exception using errcode = 'P0001', message = 'Invalid option for: ' || (fld ->> 'label'), hint = 'invalid';
      end if;
      cleaned := cleaned || jsonb_build_object(fid, sval);
    end if;
  end loop;

  perform public.check_rate_limit('form:' || p_form_id::text, 30, interval '1 hour');
  insert into public.form_responses (form_id, responses) values (p_form_id, cleaned);
  return jsonb_build_object('ok', true);
end;
$$;

-- ── Vibe Check poll ──────────────────────────────────────────
create or replace function public.poll_results(p_poll_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(selected_option, n), '{}'::jsonb)
  from (
    select selected_option, count(*) as n
    from public.poll_votes where poll_id = p_poll_id
    group by selected_option
  ) s;
$$;

-- p_voter is a random token generated in the visitor's browser (no personal data).
create or replace function public.cast_vote(p_poll_id uuid, p_option text, p_voter text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.polls%rowtype;
begin
  select * into p from public.polls where id = p_poll_id;
  if not found or not p.is_active then
    raise exception using errcode = 'P0001', message = 'This poll is closed.', hint = 'closed';
  end if;
  if not (p.options ? p_option) then
    raise exception using errcode = 'P0001', message = 'Unknown option.', hint = 'invalid';
  end if;
  if p_voter is null or char_length(p_voter) not between 16 and 64 then
    raise exception using errcode = 'P0001', message = 'Invalid vote.', hint = 'invalid';
  end if;
  perform public.check_rate_limit('vote', 60, interval '1 hour');
  insert into public.poll_votes (poll_id, selected_option, voter_hash)
  values (p_poll_id, p_option, md5('vote:' || p_voter))
  on conflict (poll_id, voter_hash) do nothing;
  return public.poll_results(p_poll_id);
end;
$$;

-- Only expose the public entry points.
revoke all on function public.clean_text(text, int, text) from public, anon, authenticated;
revoke all on function public.request_ip_hash() from public, anon, authenticated;
revoke all on function public.check_rate_limit(text, int, interval) from public, anon, authenticated;
revoke all on function public.submit_application(jsonb) from public;
revoke all on function public.submit_form_response(uuid, jsonb) from public;
revoke all on function public.cast_vote(uuid, text, text) from public;
revoke all on function public.poll_results(uuid) from public;
grant execute on function public.submit_application(jsonb) to anon, authenticated;
grant execute on function public.submit_form_response(uuid, jsonb) to anon, authenticated;
grant execute on function public.cast_vote(uuid, text, text) to anon, authenticated;
grant execute on function public.poll_results(uuid) to anon, authenticated;
