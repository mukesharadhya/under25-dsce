# Under25 DSCE: website

The website of **Under25 DSCE**, the student-run youth community at Dayananda Sagar College of Engineering, Bengaluru.

It has the public site (Home, About, Gallery, Forms Hub, Join the Crew) and a protected admin dashboard. Admins use the dashboard to manage applications, photo albums, forms and site content.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Motion · React Hook Form + Zod · Supabase (Postgres, Auth, Storage).

---

## Quick start: demo mode (no backend needed)

```bash
npm install
npm run dev
```

Open http://localhost:5173.

With no Supabase keys, the site runs in **demo mode**, and a banner on every page says so.

- It shows **fictional** sample albums, forms and crew. The "photos" are generated graphics labelled *DEMO*.
- Forms and the recruitment flow work end to end, but the success screens say clearly that **nothing was stored**.
- Go to `/admin/login` and choose **Enter demo dashboard** to explore admin features. Changes last only until you refresh.

---

## Going live with Supabase

### 1. Install Node.js
Install the current LTS from https://nodejs.org (Node 20 or newer). Then run `npm install` in this folder.

### 2. Create a Supabase project
1. Sign in at https://supabase.com and click **New project**.
2. Choose a region close to India (e.g. *Mumbai*) and set a strong database password.

### 3. Environment variables
```bash
cp .env.example .env.local
```
Fill in the values from **Project Settings → API**:

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_ANON_KEY` | `anon` / publishable key. Safe for the browser: Row Level Security protects the data |
| `VITE_SUPABASE_BUCKET` | `gallery` (created by migration 0004) |

> ⚠️ **Never** put the `service_role` key in `.env.local` or anywhere in this project. The frontend doesn't need it.

### 4. Run the database migrations
Open **SQL Editor** in the Supabase dashboard. Paste and run each file from `supabase/migrations/` **in order**:

1. `0001_schema.sql`: tables, constraints, indexes
2. `0002_security.sql`: admin role check, Row Level Security policies
3. `0003_public_functions.sql`: server-side validated submissions, rate limiting, poll
4. `0004_storage.sql`: the `gallery` bucket (10 MB, JPG/PNG/WebP only) and its policies
5. `0005_seed.sql`: default settings and the Vibe Check poll (no fake content)

If you use the Supabase CLI instead: `supabase link` and then `supabase db push`.

### 5. Storage
Migration `0004` creates the bucket and its policies automatically. To check, go to **Storage**: you should see a public `gallery` bucket. Anyone can view the photos, but only admins can upload or delete them.

### 6. Create the first admin (securely)
There is no public sign-up page on purpose.

1. Go to **Authentication → Users → Add user → Create new user**. Enter the admin's email and a strong password, and tick *Auto confirm*.
2. In **SQL Editor**, run:
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'admin-email@example.com');
   ```
3. Sign in at `/admin/login`.

Add more admins the same way. Users **cannot** promote themselves, because no database policy allows changes to `profiles.role`. Optionally, turn off public sign-ups under **Authentication → Providers → Email**.

### 7. Run it
```bash
npm run dev        # development server
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

### 8. Before launch
In the admin dashboard, go to **Site content** and:
- Replace the **placeholder** contact email and Instagram link.
- Review and approve the **About copy** (it's proposed text).
- Add real **team members** (with their consent) and verified **timeline** entries.
- Open recruitment when you're ready. It is **closed** by default after seeding.

---

## Deployment (optional)
The site is static and works on Vercel or Netlify. `vercel.json` and `public/_redirects` already send deep links like `/gallery/some-event` to the app. Set the same `VITE_*` environment variables in your host's dashboard.

In Supabase, go to **Authentication → URL Configuration** and add your production URL.

---

## How security works

Hiding pages in the UI is not security. Every rule is enforced **in the database**:

- **RLS on every table.** Visitors can only read *published* albums, photos, forms, team members and milestones, plus the public site settings.
- **Admin-only data.** Recruitment applications, form responses and raw poll votes can only be read by users whose `profiles.role = 'admin'`, checked by `public.is_admin()`.
- **No direct public inserts.** Applications, form responses and votes go through `SECURITY DEFINER` functions that:
  - re-validate every field server-side (types, lengths, emails, allowed options, deadlines, recruitment open/closed)
  - strip control characters
  - rate-limit by a **hashed** IP address (raw IPs are never stored, and rows are pruned after 24 hours)
  - block duplicate applications (one per email per recruitment cycle)
  - include a honeypot field that silently drops bots
- **Uploads.** Only admins can upload, and the bucket rejects anything that isn't JPG, PNG or WebP under 10 MB. In the browser, images are also resized, compressed to WebP and **stripped of EXIF/GPS metadata** before upload.
- **No personal data in the browser.** Recruitment answers are never saved to local storage. The poll stores only a random token so a browser can't vote twice.
- **Output safety.** React escapes all user content. User-supplied links are limited to `http(s)`. CSV exports guard against spreadsheet formula injection.
- **Destructive actions ask first.** Deleting albums, forms or applications requires typing `DELETE`.
- **Privacy page.** `/privacy` explains what's collected and has a one-click deletion request email.

---

## Project structure

```
src/
  App.tsx                 routes (lazy-loaded pages, code-split)
  config/site.ts          ✏️ editable copy, stats, stickers, categories, upload rules
  styles/index.css        ✏️ design tokens (colours, fonts). Swap in the official palette here
  types/                  shared TypeScript types (mirror the DB tables)
  lib/                    supabase client, utils (CSV, dates, slug), image processing, confetti, demo data
  services/               all data access: one file per domain, Supabase or demo mode
  hooks/                  useAsync, settings/auth/toast contexts
  features/               recruitment schema (Zod), form-builder validation
  layouts/                public layout (nav, footer, banners), page loader
  components/
    ui/                   Button, Sticker, Marquee, Modal/ConfirmDialog, Img, Reveal/Counter, Doodles, States
    layout/ home/ about/  page sections
    gallery/              Polaroid, Lightbox, Scrapbook
    forms/                Field, ChoiceGroup, StepProgress, DynamicForm
    fun/                  VibeCheck, Countdown, MoodTicker, Cursor
    admin/                AdminTable, Toggle, Uploader, AlbumForm
  pages/                  public pages + pages/admin/*
supabase/migrations/      SQL: schema, RLS, functions, storage, seed
tests/                    Vitest unit + demo-mode service tests
```

### Changing the brand
- **Colours:** edit the `@theme` block in `src/styles/index.css`. Components use token names (`bg-volt`, `text-acid` …), not hex codes.
- **Logo:** replace the wordmark in `src/components/layout/Logo.tsx` with the official logo image.
- **Nationwide stats:** edit `NATIONWIDE_STATS` in `src/config/site.ts`. Only entries with `verified: true` are shown. The current figures were checked against under25universe.com on 6 Dec 2026.
- **College email only:** set `ALLOWED_EMAIL_DOMAINS` in `src/config/site.ts` **and** `allowed_domains` in `submit_application()` (migration 0003).

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | TypeScript check + production build |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | oxlint |
| `npm test` | Vitest (validation, CSV, deadlines, demo-mode services) |

> **Windows tip:** if `npm test` fails instantly with `Cannot read properties of undefined (reading 'config')`, your terminal is using a lowercase drive letter (`c:\…`). Run it from a path that starts with `C:\` (e.g. `cd C:\path\to\under25-dsce` in PowerShell).

---

## Fun stuff (easter eggs)
- Click the logo 5 times quickly.
- Find the tiny star at the end of the footer.
- Click any sticker. They have secrets.
- On the About page, *wave* at the crew.

Made by students. For students.
