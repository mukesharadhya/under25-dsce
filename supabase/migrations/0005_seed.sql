-- ═════════════════════════════════════════════════════════════
-- Under25 DSCE — 0005 default settings + Vibe Check poll
-- No fake events, team members or milestones are seeded: real content
-- is added by the team through the Admin Dashboard.
-- Contact details below are PLACEHOLDERS. Edit them in Admin → Site content.
-- ═════════════════════════════════════════════════════════════

insert into public.site_settings (key, value) values
  ('recruitment_open', 'false'::jsonb),
  ('recruitment_cycle', '"2026-27"'::jsonb),
  ('recruitment_teams', '["Event Management","Marketing & Public Relations","Graphic Design","Photography & Videography","Content & Copywriting","Social Media","Technical & Web Development","Operations & Logistics","Community Engagement"]'::jsonb),
  ('contact_email', '"under25dsce@example.com"'::jsonb),
  ('instagram_url', '"https://instagram.com/"'::jsonb),
  ('linkedin_url', '""'::jsonb),
  ('announcement', '{"active": false, "text": "", "link": ""}'::jsonb),
  ('upcoming_event', '{"active": false, "title": "", "starts_at": "", "link": ""}'::jsonb)
on conflict (key) do nothing;

insert into public.polls (question, options, is_active)
select 'What''s your campus vibe today?',
       '["Running on caffeine","Actually being productive","Here for the people","Mentally on vacation"]'::jsonb,
       true
where not exists (select 1 from public.polls);
