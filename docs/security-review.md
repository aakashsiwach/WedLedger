# WedLedger Security Review — Static Application Pass

**Review date:** 25 December 2026  
**Scope:** Main-branch source, Server Actions, route handlers, Supabase role model, private Storage workflow, deployment documentation and newly added migrations.  
**Review type:** Internal static review. This is not a penetration test, independent third-party audit, or production configuration certification.

## Controls checked / added
- Server Actions re-read the Supabase Auth user and rely on RLS for wedding/resource authorization; role-specific actions perform explicit membership checks where appropriate.
- Field bounds were tightened for vendor category/contact/email and invitation email; booking/payment/expense amounts, dates, notes and methods have validation.
- Owner transfer is a `SECURITY DEFINER` RPC with fixed `search_path`, explicit `auth.uid()` owner verification, same-wedding target membership and atomic owner/admin role swap.
- A database trigger serializes admin role changes by locking the wedding row and rejects demotion/removal of the final admin.
- Attachment preview uses short-lived signed URLs; private bucket and member-scoped metadata access remain required. Upload failure tries to remove the object and warns if cleanup fails.
- Orphan inventory CLI uses a server-only service-role key, dry-run default, at least seven-day grace, and explicit `--delete --confirm` flags.
- Configurable RLS integration and seeded financial reconciliation tests, plus a Playwright login/vendor/booking/payment/upload/invitation/non-member denial flow, are present. Dedicated manual GitHub workflows are available for isolated test fixtures.
- Public route smoke script and production environment URL/project-ref validation script are present.

## Outstanding risk / verification
- [x] Apply migrations 021 and 022 to the intended Supabase project and verify migration status (GitHub Actions run [51767679636](https://github.com/aakashsiwach/WedLedger/actions/runs/51767679636); remote DB up to date).
- [ ] Configure and run the isolated Supabase role matrix, including viewer denial, non-member isolation, owner transfer, last-admin prevention and storage-path access.
- [ ] Configure and run Playwright E2E against a dedicated staging deployment with fresh owner/invitee/non-member test accounts.
- [ ] Run deployed route smoke script and manually compare Vercel Production Supabase URL to GitHub migration workflow project reference. Page-content fetch confirmed login and protected-route authentication behavior, but is not a substitute for the script.
- [ ] Independent reviewer should inspect live RLS policies, Storage policies, Auth redirects, CSP/security headers, dependencies, CSV formula handling, rate limiting, logging, backup/restore and incident response.
- [ ] Malware scanning is not included in upload processing; consider a quarantine/scan flow before wider production use.
- [ ] Restore rehearsal and orphan cleanup should be run in a non-production project before relying on operational recovery.

## Release decision
**Not security-certified for production financial documents yet.** The code has meaningful defense-in-depth and test/runbook coverage, but live configuration and smoke checks, seeded integration execution, browser E2E execution, restore rehearsal and independent review are still release gates. Do not mark those gates passed until evidence is recorded.


## Additional hardening (25 Dec 2026)

- CSV exports now neutralize spreadsheet formula prefixes after leading whitespace/control characters and apply standard CSV quote escaping; regression tests cover the attack shapes.
- Document uploads now pass through an authenticated server route that enforces the 10 MB limit, allowlisted MIME types, and matching PDF/JPEG/PNG/WebP file signatures before private Storage writes. This is file-type validation, not malware scanning; production malware quarantine remains a release gate until a scanner and worker are configured.
- Booking updates now produce database-triggered audit events with immutable before/after row snapshots and changed-field deltas through migration `202612250001`.
