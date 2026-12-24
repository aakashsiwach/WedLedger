# WedLedger — Deployment Guide

## Current state

The repository now includes Supabase email/password auth, wedding create/list, vendor/booking/payment/expense entry and listing, private document upload with short-lived signed downloads, invitation link creation/acceptance, and an audit timeline. **It has not yet been installed, type-checked, linted, built locally, or deployed to Vercel in this implementation session.** The dashboard overview cards still use demo data.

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
2. Apply SQL migrations in supabase/migrations in chronological order.
3. Review the RLS policies against the expected role matrix.
4. Configure Auth providers, site URL, and redirect allowlist; include `/auth/callback` and `/reset-password/update` routes. Set `NEXT_PUBLIC_APP_URL` to the deployed origin for invite link generation.
5. Migration 202612240002 creates the private wedding-documents bucket and initial path-based Storage policies.
6. Review and test Storage policies; object paths must start with the wedding UUID.
7. Configure file-size and MIME restrictions in Supabase.
8. Test multiple accounts and wedding workspaces.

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
