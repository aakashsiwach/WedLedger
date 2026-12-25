# WedLedger Security Audit Checklist (pre-production)

This is an operational self-review, not a third-party penetration test or security certification. Have an independent reviewer validate the app and the live Supabase/Vercel configuration before storing real family financial records.

## Identity and role boundaries
- [ ] Review every Server Action and route handler for authentication, wedding/resource ownership and role checks before writes.
- [ ] Test owner/admin/member/viewer/non-member using separate accounts and a second wedding; include guessed UUIDs and storage paths.
- [ ] Confirm viewer cannot create/edit/archive/delete records, invite users, change roles, or delete attachments.
- [ ] Confirm owner cannot be removed/demoted; ownership transfer is atomic; last-admin removal/demotion is blocked.
- [ ] Check invitation tokens are hashed, single-use, email-bound, expiring, revocable, and never logged in plaintext.
- [ ] Verify trusted platform-admin claim is app_metadata only and read-only across workspaces.

## Database and storage
- [ ] Review every RLS policy and SECURITY DEFINER function for fixed search_path, minimal grants, auth.uid checks, and no policy recursion.
- [ ] Verify same-wedding FK/trigger consistency and actor/payer/uploader attribution.
- [ ] Verify private bucket, 10 MB limit, MIME restrictions, 60-second signed URL, no public listing or persistent public URL.
- [ ] Test upload metadata failure cleanup, quota failure, orphan object procedure and attachment delete permissions.
- [ ] Verify production migration status and PostgREST schema cache without disabling RLS.

## Application and browser
- [ ] Check CSRF protections for Server Actions, redirect validation, cookie Secure/HttpOnly/SameSite settings, and session revocation behavior.
- [ ] Test XSS through vendor names, booking notes, descriptions, filenames, invitation email, and audit metadata.
- [ ] Check SQL/PostgREST filter injection, CSV formula injection, pagination limits, error leakage and rate limiting.
- [ ] Verify no secrets, tokens, signed URLs, financial proofs or unnecessary PII appear in logs, analytics, source maps or client bundles.
- [ ] Confirm CSP/security headers, dependency advisories, npm supply-chain controls and lockfile/reproducible builds.
- [ ] Validate keyboard-only use, visible focus, labels, semantic headings, contrast, screen-reader status updates, zoom/reflow and touch targets.
- [ ] Test mobile and desktop breakpoints with authenticated routes, modals/forms, long names and empty/error/loading states.

## Deployment and operations
- [ ] Verify Vercel Production and GitHub migration workflow target the same Supabase project reference.
- [ ] Restrict Auth redirect allowlist to exact required origins; inspect Preview/Production environment scopes.
- [ ] Confirm service-role credentials are server-only and rotate any previously exposed credential.
- [ ] Review backups, retention, restore rehearsal, storage inventory and quota alerts.
- [ ] Run CI, RLS integration tests, financial reconciliation, E2E smoke tests and production route smoke test.
- [ ] Independent security reviewer signs off findings, severity, remediation owner and retest evidence.

## Findings log template
| Date | Finding | Severity | Evidence | Remediation owner | Retest |
|---|---|---|---|---|
| YYYY-MM-DD |  |  |  |  |  |
