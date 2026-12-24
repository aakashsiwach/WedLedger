# WedLedger — Deployment Guide

## Target MVP hosting

- **Vercel Hobby:** Next.js hosting and Git-based deployments for personal/non-commercial use. Review current terms and limits before commercial use.
- **Supabase Free:** PostgreSQL, Auth, and object storage for early MVP/testing. Check current quotas, inactivity pausing, backup guarantees, and file limits before production.
- **GitHub:** source control and deployment integration.

Free tiers are provider-limited and can change. This is a starter deployment, not unlimited storage, uptime, or production-grade backup.

## Setup

1. Create a Supabase project.
2. Obtain project URL and public anon/publishable key.
3. Apply database migrations in order.
4. Enable RLS on all wedding-owned tables and test policies.
5. Create a private Storage bucket, e.g. wedding-documents.
6. Configure upload size and allowed MIME types.
7. Configure Auth provider(s), email templates, site URL, and allowed redirect URLs.
8. Connect GitHub repo to Vercel.
9. Set environment variables separately for Preview and Production.
10. Deploy and run smoke tests.

## Environment variables

Create .env.local locally and configure required values in Vercel.

    NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY

    # Optional, server-only. Use only for narrowly scoped admin workflows.
    # Never prefix with NEXT_PUBLIC_ or expose to client code.
    SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET

Add the service-role key only if a specific server-side task needs it. Prefer user-scoped clients and RLS. Never commit .env.local; .env.example must contain placeholders only.

## Local commands (after app scaffold)

    npm install
    cp .env.example .env.local
    # Set Supabase URL and public key in .env.local
    npm run dev

Expected package scripts: dev, build, start, lint, typecheck, test.

## Vercel deployment

1. Push app code to GitHub.
2. Import aakashsiwach/WedLedger in Vercel.
3. Select Next.js preset and repository root.
4. Add Supabase URL and public key to Preview and Production.
5. Add server-only secrets only to server environment scopes.
6. Deploy Preview first.
7. Test auth, database, uploads, and RLS with multiple accounts.
8. Deploy/promote to Production.
9. Configure custom domain later and verify HTTPS/Auth redirect URLs.

Keep Preview and Production Supabase environments separate where practical to prevent test data affecting real records.

## Supabase checklist

- [ ] Apply versioned SQL migrations.
- [ ] Confirm RLS enabled on every private table.
- [ ] Test owner/admin/member/viewer/non-member access.
- [ ] Confirm private bucket and authenticated file access.
- [ ] Confirm object paths and metadata are wedding-scoped.
- [ ] Configure upload limits and MIME types.
- [ ] Configure Auth site URL and redirect allowlist.
- [ ] Review database/storage quotas.
- [ ] Document export and recovery steps.

## Release smoke tests

- Sign in/out.
- Create two wedding workspaces.
- Invite user to only one wedding.
- Confirm invited user cannot access the other wedding.
- Create vendor and booking.
- Upload PDF booking document.
- Add three payments and upload individual proofs.
- Confirm paid/outstanding totals.
- Add standalone expense and receipt.
- Confirm dashboard totals and CSV export.
- Attempt direct access to another wedding's record/file; access must be denied.
- Test desktop and mobile layouts.

## Backup and operational notes

- Export important financial data regularly.
- Do not assume a free tier includes point-in-time recovery or guaranteed backups; verify provider plan details.
- Keep migrations in Git and test restore procedures.
- Monitor database, storage, bandwidth, and function usage.
- Set upload limits and warn before quota exhaustion.
- Consider paid storage/database or external object storage as archive grows.
- Rotate credentials immediately if exposed.
