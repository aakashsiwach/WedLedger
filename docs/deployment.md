# WedLedger — Deployment Guide

## Current state

The repository includes email/password auth and recovery, wedding create/edit/archive, vendor/booking/payment/expense CRUD flows, private document upload and signed downloads, email-bound invitations and role management, audit events, live financial dashboard, CSV export, and PWA static caching. CI run 164 passed unit tests, typecheck, lint and production build on current application code. Later changes are documentation and release-test guidance. No live Supabase project or Vercel deployment has been configured. No live Supabase project or Vercel deployment has been configured.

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

## Supabase initialization

1. Create a Supabase project.
2. Apply every SQL migration in `supabase/migrations` in filename order (001–012).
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
