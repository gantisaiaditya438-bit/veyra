# VEYRA — Experience Never Retires.

VEYRA is a full-stack professional networking and services marketplace built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **Motion**, and **Supabase**.

It connects experienced professionals, mentors, founders, students, freelancers, and businesses with real authentication, persistent PostgreSQL storage, RLS-enforced authorization, session bookings, opportunities, private messaging, post-booking reviews, and an administrator verification workflow.

## Environment Variables

Exact variable names read by the application (`lib/supabase/config.ts`):

| Variable | Visibility | Required | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes | Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Yes | Supabase anon/public API key (never `service_role`) |
| `NEXT_PUBLIC_SITE_URL` | Public | Yes | Canonical app URL (`http://localhost:3000` locally, `https://<domain>` in prod) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server/CI only | **No** (only for staging RLS tests) | Used exclusively by `npm run test:rls` to create & delete temp test users |

Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` in client code or Vercel public variables.

## Database Migrations (Exact Order)

In the **Supabase SQL Editor** (or via Supabase CLI), apply migrations strictly in this order. Do **not** rerun migrations that have already been applied to an existing hosted database:

1. `supabase/migrations/0001_initial_schema.sql` — Core tables (`profiles`, `skills`, `profile_skills`, `bookings`, `opportunities`, `applications`, `conversations`, `messages`, `reviews`, `verification_requests`, `payments`), RLS policies, `avatars` storage bucket, `handle_new_user`, and `protect_profile_privileged_fields`.
2. `supabase/migrations/0002_messaging_reviews_verification.sql` — Unique 1:1 conversation index, messaging/review/verification RLS write policies, `enforce_application_integrity`, `handle_verification_decision`, and Supabase Realtime publication on `public.messages`.
3. `supabase/migrations/0003_security_audit_hardening.sql` — Atomic `pg_advisory_xact_lock` booking overlap guard (prevents concurrent double-booking races), locks immutable booking fields after submission, locks `messages` updates strictly to `read_at`, and adds self-application guard inside the trigger.
4. `supabase/seed.sql` — Optional curated skills taxonomy (idempotent `on conflict do nothing`).

## Local Setup (Windows PowerShell)

```powershell
cd C:\veyra
npm install
# Copy .env.example to .env.local and fill in your Supabase URL, anon key, and site URL
npm run dev
```

Open `http://localhost:3000`.

### Offline / Local Production Build

Fonts (`Inter-Variable.woff2` and `SpaceGrotesk-Variable.woff2`, SIL OFL 1.1) are bundled locally under `app/fonts/` via `next/font/local`, so `npm run build` works offline with zero external requests to Google Fonts.

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```

### Optional Local Supabase (Requires Docker Desktop + Supabase CLI)

```powershell
.\scripts\setup-local-supabase.ps1
```

## Safe Staging RLS Integration Testing

**Never run `npm run test:rls` against your live production database.** Use a **dedicated staging Supabase project** with migrations `0001`–`0003` applied:

```powershell
cd C:\veyra
$env:NEXT_PUBLIC_SUPABASE_URL = "https://YOUR-STAGING-REF.supabase.co"
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY = "YOUR-STAGING-ANON-KEY"
$env:SUPABASE_SERVICE_ROLE_KEY = "YOUR-STAGING-SERVICE-ROLE-KEY"
npm run test:rls
```

When finished, clear the temporary shell variable:
```powershell
Remove-Item Env:SUPABASE_SERVICE_ROLE_KEY
```

The suite provisions three isolated temporary users (`Alice`, `Bob`, `Eve`), verifies self-role/verification escalation blocks, self-booking blocks, booking privacy, overlapping accepted booking blocks, applicant self-approval blocks, and private message isolation, then deletes all three temporary accounts in a `finally` block.

## Vercel Deployment Guide

1. Push the repository to GitHub/GitLab/Bitbucket (confirm `.env.local` is ignored by `.gitignore`).
2. Import the project in **Vercel** (`Framework Preset: Next.js`, default build command `npm run build`).
3. Add **Environment Variables** in Vercel (**Settings → Environment Variables**) for Production (and Preview if using a staging Supabase project):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` → set to your production origin (e.g. `https://veyra.vercel.app` or custom domain — **no trailing slash**)
   - Do **not** add `SUPABASE_SERVICE_ROLE_KEY` to Vercel.
4. In **Supabase → Authentication → URL Configuration**:
   - **Site URL:** `https://your-production-domain.com`
   - **Redirect URLs:** add:
     - `http://localhost:3000/auth/callback`
     - `https://your-production-domain.com/auth/callback`
     - *(Optional for Vercel previews)* `https://*-your-team.vercel.app/auth/callback`
5. Deploy from Vercel, then verify manually:
   - Signup → email confirmation callback (if enabled) → profile auto-created
   - Profile completion save + avatar upload
   - Account A publishes opportunity → Account B discovers, books, applies, and messages
   - Account A accepts/declines booking and reviews application
   - Unauthenticated access to `/dashboard`, `/bookings`, `/messages`, `/settings/profile`, `/admin/verification` redirects to `/login`.

### Promoting an Admin Account

Only execute this in the Supabase **SQL Editor** for a trusted account UUID:
```sql
update public.profiles set role = 'admin' where id = '<trusted-user-uuid>';
```

## Security Architecture

- Row Level Security (RLS) is enabled across all tables.
- HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) are configured in `next.config.ts`.
- Database triggers enforce role-based transitions, immutability, and advisory-locked booking overlap protection even for direct Supabase API calls.
- Future integration boundaries for **Silvi AI** and **Payments** live in `lib/integrations/boundaries.ts` with no invented endpoints or active billing.
