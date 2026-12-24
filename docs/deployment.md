# WedLedger — Deployment Guide

## Current state

The repository implements email/password auth and recovery, wedding create/edit/archive, vendor/booking/payment/expense CRUD flows, private document upload and signed downloads, email-bound invitations and role management, audit events, live financial dashboard, CSV export, and PWA static caching. Production is deployed at https://wed-ledger.vercel.app. Production verification reported 24 Dec 2026: signup succeeds and login succeeds; creating a wedding workspace from `/weddings` fails with the generic route error screen. Other data-management and storage flows are implemented but have not yet been confirmed in production. A successful Vercel build confirms compilation/deployment only, not database readiness or runtime behavior.

## Hosting target

The app pins Next.js 15.5.31 and React 19.3.1, including the Next.js December 2026 security fixes. Re-check upstream advisories and update the pinned versions before every production release. See the [official Next.js December 2026 security release](https://nextjs.org/blog/december-2026-security-release).


- **Vercel:** Next.js web app hosting and Git deployment. Check current plan terms/limits before commercial use.
- **Supabase:** PostgreSQL, Auth, and private object storage. Review current quotas, backups, inactivity behavior, and file limits before production.
- **GitHub:** repository and source control.

Provider free tiers are limited and may change; do not treat them as guaranteed production-grade backups or unlimited storage.

## Local setup

Requirements: Node.js 20.9+, npm, and a Supabase project.

    git clone https://github.com/aakashsiwach/WedLedger.git
    cd WedLedger
    npm install
    cp .env.example .env.local
    # Fill in the Supabase URL and public anon/publishable key
    npm run dev

Open http://localhost:3000.

Scripts: npm run dev, build, start, lint, typecheck. GitHub Actions CI is configured to run install, typecheck, lint and production build on main pushes and PRs; no successful run has yet been confirmed.

## Environment

    NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
NEXT_PUBLIC_APP_URL=https://YOUR_VERCEL_OR_CUSTOM_DOMAIN

Optional server-only secret (not currently required by the app):

    SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET

Never prefix service-role credentials with NEXT_PUBLIC_, expose them in client code, or commit them. Prefer user-scoped clients and RLS.

## Automated production CI/CD

Vercel is connected to GitHub and deploys application commits from `main` automatically. GitHub Actions also runs the repository CI workflow (tests, typecheck, lint, and production build).

Production Supabase migrations are automated by `.github/workflows/supabase-migrations.yml`:

- It runs on pushes to `main` that change files under `supabase/migrations/` (or the Supabase config/workflow), and can also be started manually from GitHub Actions using **Run workflow**.
- It links the configured production Supabase project, applies only pending migrations with `supabase db push`, then prints migration status.
- A concurrency group prevents two production migration runs from applying at the same time.
- It does not reset the database or disable RLS.

### One-time GitHub setup required

In GitHub repository **Settings → Secrets and variables → Actions**, add these repository or `production` environment secrets (the workflow uses the `production` environment):

| Secret | Value |
| --- | --- |
| `SUPABASE_ACCESS_TOKEN` | Supabase personal access token created in the Supabase account settings |
| `SUPABASE_DB_PASSWORD` | Database password for the target Supabase project |
| `SUPABASE_PROJECT_REF` | Project reference matching `NEXT_PUBLIC_SUPABASE_URL` in Vercel Production |

Do not commit these values or paste them into source files. After adding the secrets, run the **Supabase Database Migrations** workflow once manually from **Actions** to initialize the current production database. Check the run logs and confirm all expected migrations are listed as applied. Future migration commits pushed to `main` will apply automatically. The workflow cannot access the database until these secrets are configured.

### Normal developer workflow

1. Add a new, forward-only SQL migration under `supabase/migrations/` with the next timestamp/versioned filename.
2. Test it against a development Supabase project first.
3. Merge the migration to `main` after review and CI checks.
4. GitHub Actions applies pending production migrations; Vercel separately builds and deploys the app commit.
5. Verify both GitHub Actions and Vercel deployment status. A successful Vercel build alone does not prove migrations succeeded.

## Supabase initialization

1. Create a Supabase project.
2. Apply every SQL migration in `supabase/migrations` in filename order (001–020).
3. Migration 001 creates the core schema, auth profile/owner triggers and wedding-scoped RLS.
4. Migration 002 creates the private `wedding-documents` bucket and role/path-based Storage policies.
5. Migration 003 adds audit events for vendors, bookings, payments, expenses and attachments.
6. Migration 004 adds secure hashed-token, email-bound invitation acceptance.
7. Migration 005 enforces same-wedding parent/child relationships.
8. Migration 006 prevents booking overpayments and duplicate payment references.
9. Migration 007 lets workspace members read display names of fellow members only.
10. Migration 008 grants authenticated table access while RLS remains the guard.
11. Migration 009 audits wedding and membership changes.
12. Migration 010 enforces PDF/JPG/PNG/WebP and a 10 MB Storage limit.
13. Migration 011 audits invitation lifecycle without storing raw tokens.
14. Configure Auth site URL and redirect allowlist for `/auth/callback` and `/reset-password/update`.
15. Set `NEXT_PUBLIC_APP_URL` to the deployed origin for invite links.
16. Test RLS, role boundaries, Storage paths and financial reconciliation with multiple accounts.

## Vercel deployment

1. Import aakashsiwach/WedLedger in Vercel.
2. Select the Next.js preset and repository root.
3. Add Supabase URL and public key to Preview and Production scopes.
4. Keep any server-only secrets in server environment settings only.
5. Deploy Preview first and test auth, data access, and uploads.
6. Deploy Production after smoke tests.
7. Configure custom domain and Supabase Auth redirects if needed.

No deployment has been triggered as part of this implementation.

## Release smoke tests

- [ ] npm install completes and lockfile is committed.
- [ ] npm run lint, typecheck, and build pass.
- [ ] Sign in/out and password reset.
- [ ] Create two wedding workspaces.
- [ ] Invite user to only one wedding.
- [ ] Non-member cannot access another wedding's data.
- [ ] Create vendor and booking.
- [ ] Upload PDF booking document securely.
- [ ] Add installments and individual proofs.
- [ ] Paid/outstanding totals reconcile.
- [ ] Add expense and receipt; ensure no double counting.
- [ ] Test file access with guessed UUID/path.
- [ ] Test desktop and mobile browsers.

## Backups and operations

- Export financial data regularly.
- Verify provider backup features instead of assuming a free plan includes point-in-time recovery.
- Keep migrations in Git and test restoration.
- Monitor database/storage/bandwidth/function usage.
- Set upload limits and quota warnings.
- Consider paid or external object storage as document archives grow.
- Rotate credentials immediately if exposed.

## Production verification log (24 Dec 2026)

### Confirmed working

- Vercel production deployment is reachable at https://wed-ledger.vercel.app.
- New user signup succeeds.
- User login succeeds.

### Known issue

- Opening/using /weddings to create a wedding workspace fails and displays the generic “We couldn’t load this page” error screen.
- Workspace creation is **not** verified as working. Do not record the dashboard, vendors, bookings, payments, expenses, invitations, or document flows as production-working until each has been exercised successfully.

### Confirmed root cause from Vercel Runtime Logs (24 Dec 2026)

The `/weddings` runtime error is `Could not find the table 'public.weddings' in the schema cache`. This confirms the Supabase project currently queried by the deployed app does not expose the expected `public.weddings` table to PostgREST. The most likely cause is that the repository migrations have not been applied to that exact Supabase project, or Vercel is pointing at a different project than the one initialized.

#### Apply the repository migrations

Run these commands from the WedLedger repository root. Use the project reference that matches the Supabase URL configured in Vercel Production:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase migration list --linked
npx supabase db push
npx supabase migration list --linked
```

`db push` applies pending migrations from `supabase/migrations` in order. Confirm the migration list shows all expected migrations (001–020) as applied. Do not use `db reset` against production; it can drop and recreate database objects/data.

Afterward, retry `/weddings`. If the table exists in the database but PostgREST still reports a stale schema cache, run this once in the Supabase SQL Editor:

```sql
NOTIFY pgrst, 'reload schema';
```

Then retry workspace creation. Keep RLS enabled; do not work around this by disabling policies.


### Investigation checklist for workspace creation

1. In Vercel Runtime Logs, reproduce the failure and capture the server-action error and timestamp. The generic error boundary hides the underlying exception from the browser.
2. Confirm the Production environment contains NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. The current browser/server Supabase clients read the latter variable; NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY alone is not read by this code.
3. Confirm all 20 SQL migrations in supabase/migrations have been applied to the same Supabase project referenced by the Production URL. In particular, migration 001 creates profiles, weddings, the new-user profile trigger, the owner-membership trigger, and the initial RLS policies; migration 008 grants authenticated table privileges while RLS remains enabled.
4. Check that the signed-in user's UUID has a corresponding row in public.profiles. The weddings.created_by column references profiles.id; a missing profile row can prevent workspace insertion.
5. Verify the authenticated role has INSERT permission on public.weddings and that the authenticated users create wedding RLS policy is present and checks created_by = auth.uid().
6. Verify the on_wedding_created trigger creates the owner's wedding_members row. The /weddings list query is restricted to workspaces where the signed-in user is a member.
7. After correcting the underlying issue, retry creating a test workspace and confirm it appears in /weddings and opens from the dashboard.

Do not run migrations a second time manually if they are already recorded as applied. Use the Supabase migration history / CLI status to establish what has run first. Never share database passwords, service-role keys, or other secrets in issue reports.
