# WedLedger — Deployment Guide

## Current state

The application is deployed at https://wed-ledger.vercel.app. Signup and login were reported working on 24 Dec 2026. Workspace creation previously failed with PostgREST reporting that `public.weddings` was missing from the schema cache. On 25 Dec 2026, the production Supabase migration workflow (run 51766096079) completed successfully, reported the remote database up to date, and listed migrations 021, 022, and 202612240001–020 as applied. This is evidence the migration step is resolved; a live workspace-create smoke test is still required to confirm the earlier schema-cache error is gone. Other production workflows remain unverified.

The earlier Preview build issues (undefined `hrefFor`, unused invitation variable, and CSS alignment warning) and the email-validation boundary test failure were addressed on `main`. CI run [51766768751](https://github.com/aakashsiwach/WedLedger/actions/runs/51766768751) subsequently passed unit tests, Playwright E2E discovery, type-check, lint and production build. A newer documentation-only CI run is being tracked separately.

## Hosting target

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

Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`, and `npm run test`. The repository currently has no committed npm lockfile, so CI and Vercel install dependencies with `npm install`; reproducible lockfile-based installs remain a follow-up.

## Environment

    NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
    NEXT_PUBLIC_APP_URL=https://YOUR_VERCEL_OR_CUSTOM_DOMAIN

Optional server-only secret (not currently required by the app):

    SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET

Never prefix service-role credentials with `NEXT_PUBLIC_`, expose them in client code, or commit them. Prefer user-scoped clients and RLS.

## Automated production CI/CD

Vercel is connected to GitHub and deploys commits from `main` automatically. Pull requests receive Preview deployments. GitHub Actions runs the repository CI workflow (unit tests, typecheck, lint, and production build).

Production Supabase migrations are automated by `.github/workflows/supabase-migrations.yml`:

- It runs after a successful `WedLedger CI` workflow on `main`, or can be started manually using **Run workflow**.
- It links the configured production Supabase project, applies only pending migrations with `supabase db push --linked --yes`, then prints migration status.
- A concurrency group prevents two production migration runs from applying at the same time.
- It does not reset the database or disable RLS.
- The migration workflow uses the `production` GitHub environment.

### One-time GitHub setup required

In GitHub repository **Settings → Secrets and variables → Actions**, add these repository or `production` environment secrets:

| Secret | Value |
| --- | --- |
| `SUPABASE_ACCESS_TOKEN` | Supabase personal access token |
| `SUPABASE_DB_PASSWORD` | Database password for the target Supabase project |
| `SUPABASE_PROJECT_REF` | Project reference matching `NEXT_PUBLIC_SUPABASE_URL` in Vercel Production |

Do not commit these values or paste them into source files. After adding the secrets, run the **Supabase Database Migrations** workflow once manually from **Actions**. Check the logs and confirm every migration is listed as applied. Future migrations merged to `main` will apply after CI succeeds. The workflow cannot access the database until these secrets are configured.

### Normal developer workflow

1. Add a new, forward-only SQL migration under `supabase/migrations/` with the next timestamp/versioned filename.
2. Test it against a development Supabase project first.
3. Merge the migration to `main` after review and CI checks.
4. GitHub Actions applies pending migrations; Vercel separately builds and deploys the application commit.
5. Verify both GitHub Actions and Vercel deployment status. A successful Vercel build alone does not prove migrations succeeded.

## Supabase initialization

Apply every SQL migration in `supabase/migrations` in filename order. The current sequence is 001–023:

1. **001** — Core schema, auth profile/owner triggers and wedding-scoped RLS.
2. **002** — Private `wedding-documents` bucket and role/path-based Storage policies.
3. **003** — Audit events for vendors, bookings, payments, expenses and attachments.
4. **004** — Hashed-token, email-bound invitation acceptance.
5. **005** — Same-wedding parent/child relationship constraints and triggers.
6. **006** — Booking overpayment and duplicate payment-reference protection.
7. **007** — Fellow-member display-name visibility.
8. **008** — Authenticated table grants while RLS remains enabled.
9. **009** — Wedding and membership audit events.
10. **010** — PDF/JPG/PNG/WebP and 10 MB Storage upload limits.
11. **011** — Invitation lifecycle audit events without storing raw tokens.
12. **012** — Actor and payer attribution integrity.
13. **013** — Corrected table-specific actor validation trigger.
14. **014** — Backfill profiles for users created before the profile trigger.
15. **015** — Secure owner-membership creation and prevent client-forged audit log writes.
16. **016** — Preserve existing membership roles when an invitation is accepted.
17. **017** — Harden membership and attachment RLS; protect owner membership.
18. **018** — Permit owner-membership cascade deletion only when its wedding is being deleted.
19. **019** — Add read-only platform-admin policies (initially email-based).
20. **020** — Replace the hard-coded platform-admin email check with the trusted JWT `app_metadata.platform_admin` claim.
21. **021** — Atomic owner transfer RPC; transfer target becomes owner and former owner becomes admin.
22. **022** — Database trigger prevents deleting/demoting the last admin, serialized by wedding row lock.

After migrations 001–023, provision any platform administrator by setting boolean `{"platform_admin":true}` in that user's Supabase Auth **app_metadata** through trusted administrator tooling. Never set it in `user_metadata` or from client code. The user must refresh their session to receive the updated JWT claim. Remove the claim to revoke access.

Configure Supabase Auth Site URL and redirect allowlist for `/auth/callback` and `/reset-password/update`, including only the exact production and required preview origins. Set `NEXT_PUBLIC_APP_URL` to the deployed origin for invite links.

### Safe production migration procedure

Use the project reference that matches the Supabase URL configured in Vercel Production:

    npx supabase login
    npx supabase link --project-ref YOUR_PROJECT_REF
    npx supabase migration list --linked
    npx supabase db push
    npx supabase migration list --linked

Confirm all expected migrations are applied to that exact project. Never run `supabase db reset` against production; it can drop and recreate database objects/data. If the table exists but PostgREST reports a stale schema cache, run this in the Supabase SQL Editor:

    NOTIFY pgrst, 'reload schema';

Keep RLS enabled. Do not work around missing tables or policy failures by disabling RLS.

## Local production configuration check

Run `npm run verify:production-config` with the required public app/Supabase environment values and `SUPABASE_PROJECT_REF`. It validates URL formats and compares the Supabase URL project reference with the migration target reference without printing the anon key. It cannot read Vercel's stored environment values or GitHub Actions secrets; manually compare those in provider settings.

## Vercel deployment

1. Confirm the Vercel project is linked to `aakashsiwach/WedLedger` and the correct root directory.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` to Preview and Production scopes.
3. Ensure the Production Supabase project reference matches the project URL configured in Vercel.
4. Keep any server-only secrets in server environment settings only.
5. Deploy Preview first and verify CI and build logs.
6. Deploy Production only after database migrations and smoke tests pass.
7. Configure the custom domain and matching Supabase Auth redirects if needed.

## Public route smoke workflow

From the repository **Actions** tab, run **WedLedger Production Route Smoke**. The default target is `https://wed-ledger.vercel.app`; optionally provide another deployed origin. It checks the login page and that the workspace, documents and dashboard routes respond without server errors. This does not authenticate a user or validate RLS, financial operations, uploads or invitation flows.

## Release smoke tests

- [ ] `npm install`, `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.
- [ ] Sign in/out and password reset.
- [ ] Create two wedding workspaces.
- [ ] Invite a user to only one wedding and accept using the invited email.
- [ ] Non-member cannot access another wedding's data.
- [ ] Owner, admin, member, viewer and platform-admin permissions match policy.
- [ ] Create vendor and booking.
- [ ] Upload PDF booking document securely.
- [ ] Add installments and individual proofs.
- [ ] Paid/outstanding totals reconcile after partial payments and reversals.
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

### Previously observed production issue (retest pending)
The `/weddings` route previously reported `Could not find the table 'public.weddings' in the schema cache`. The production migration workflow subsequently completed successfully and reported the database up to date. The historical error is therefore no longer a known pending-migration blocker, but workspace creation has not yet been re-tested with an authenticated user. If it recurs, verify the Vercel Production project reference and table visibility before considering a PostgREST schema reload.

### PR #1 Preview build issue
The first Preview build for PR #1 failed with `Type error: Cannot find name 'hrefFor'` in `src/app/components/mobile-navigation.tsx`. The PR branch now uses the declared `item.href` property instead. Verify the latest Vercel Preview deployment and GitHub Actions run before merging; do not infer success from an earlier failed deployment or a later queued deployment.

### Latest verification status (25 Dec 2026)

- Public deployment fetch returned the WedLedger sign-in page at `/login`; protected `/weddings`, `/documents` and `/dashboard` routes require authentication. This is a route availability signal, not a full deployment-smoke script pass or authenticated workflow test.
- Production migration run [51767356559](https://github.com/aakashsiwach/WedLedger/actions/runs/51767356559) is successful, but workspace creation and authenticated RLS/financial/document workflows remain release checks.

## Latest CI verification

- [CI run 51766768751](https://github.com/aakashsiwach/WedLedger/actions/runs/51766768751) passed unit tests, Playwright E2E discovery, type-check, lint and production build on commit `349cb258`.
- Manual public route smoke workflow was added in commit `eaf5e818`; awaiting a manual run. The production page fetch confirmed login content and login-required responses for protected routes, but did not execute the status-code smoke script.

## Verification status
Signup/login were reported working, but workspace creation, cross-workspace isolation, role boundaries, invitation flows, document upload/download, financial reconciliation and exports still need live tests against the correct Supabase project. Record each test only after it passes. Never share database passwords, service-role keys, or other secrets in issue reports.
