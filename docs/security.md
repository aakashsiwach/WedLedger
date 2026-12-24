# WedLedger — Security & Privacy Checklist

Wedding workspaces can contain contracts, personal contact information, payment screenshots, and financial details. Treat them as private.

## Identity and authorization
- [x] Authenticated Supabase session required on app data routes; server actions and download/export endpoints re-check the user.
- [x] Wedding membership enforced through RLS for workspace tables and path-scoped Storage policies.
- [x] RLS enabled on core workspace tables.
- [x] Roles enforced database-side through RLS; UI controls are supplemental.
- [x] Owner/admin operations use role-protected database policies and server actions.
- [x] Invitation tokens are random, SHA-256 hashed at rest, email-bound, seven-day expiry and revocable.
- [x] Platform-wide read access is gated by the trusted JWT `app_metadata.platform_admin` claim, not a hard-coded email or user-editable metadata.
- [ ] Automated RLS role-matrix tests across owner, admin, member, viewer, non-member, and platform-admin accounts.
- [ ] Verify that every server action authorizes the requested wedding/resource before performing any write; UI visibility is not authorization.

## Files
- [x] Storage bucket private by default.
- [x] Storage policies validate member role and wedding UUID path.
- [x] Downloads use 60-second signed URLs.
- [x] Storage enforces 10 MB and PDF/JPG/PNG/WebP MIME restrictions; client checks are supplemental.
- [ ] Sanitize filenames and avoid exposing storage paths as public identifiers.
- [ ] Consider malware scanning before production at scale.
- [ ] Clean orphan uploads through a controlled process.

## Financial records
- [x] Amounts stored as integer paise.
- [x] Posted payments use reversal status; no delete UI.
- [x] Payment reversals have status and database audit events.
- [x] Dashboard computes totals from database records; triggers prevent overpayments and duplicate non-empty references.
- [x] Duplicate reference and overpayment errors are surfaced by payment actions.
- [ ] Automated reconciliation tests for partial payments, reversals, edited booking totals, and cancelled expenses.
- [ ] Audit important changes without logging secrets or unnecessary sensitive content.

## Application and deployment
- [ ] Confirm service-role credentials never appear in client code, public environment variables, Git, or logs; rotate immediately if exposed.
- [x] Platform-admin status is read from trusted JWT app metadata; ordinary user-editable metadata is not used.
- [x] Server actions validate key fields and amounts; DB constraints/triggers enforce financial, wedding-link and actor/payer attribution integrity.
- [x] PWA service worker only registers on HTTPS; deployment must use HTTPS.
- [x] GitHub Actions runs unit tests, typecheck, lint and production build; confirm the latest run on the PR head before merge.
- [ ] Restrict Supabase Auth redirect URLs to the exact production and required preview origins.
- [ ] Avoid logging full screenshots, access tokens, or personal documents.
- [ ] Review provider privacy, retention, backup and restore settings.
- [ ] Confirm the production Vercel Supabase URL points to the project where migrations have been applied.

## Platform administrator provisioning

Migration 020 reads only `auth.jwt()->'app_metadata'->>'platform_admin'`. Grant the claim using trusted Supabase administrator tooling (for example, the Supabase Auth user administration interface/API), with a boolean value:

```json
{"platform_admin": true}
```

Never set this in `user_metadata` or accept it from a browser/client request. After changing app metadata, the user must refresh their session/token before the new claim appears in RLS checks. Remove the claim to revoke platform-wide read access. Platform administrators receive read-only cross-workspace access; normal wedding-scoped write policies still apply.

## Privacy principles
- Collect only data needed for wedding coordination/accounting.
- Explain who can view records/files within a wedding.
- Provide workspace export and archive/delete controls, considering financial record retention.
- Keep wedding records and files private by default.
- Reassess privacy/legal requirements before offering the app commercially.
