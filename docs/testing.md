# WedLedger — Verification & Release Test Plan

The repository has unit/regression tests, configurable Supabase RLS and seeded financial integration suites, and GitHub Actions for unit tests, type-check, lint and production build. Integration suites skip when test-project environment credentials are absent; a skip is not a pass. See [authenticated E2E guide](e2e-testing.md), [security audit checklist](security-audit.md), and [backup/restore runbook](backup-restore.md).

## Authentication
- [ ] Sign up, verify email, and sign in.
- [ ] Wrong password and unverified account show safe errors.
- [ ] Password reset email opens the callback and update-password screen.
- [ ] Session refresh survives reload; sign-out clears the session.
- [ ] Unauthenticated users cannot open app data pages, CSV export, or signed download endpoints.
- [ ] Redirect next cannot send a user to an external domain.

## Wedding isolation and roles
Use separate owner, admin, member, viewer, and non-member accounts.
- [ ] A user sees only weddings where they have membership.
- [ ] A non-member cannot query records or storage objects by guessing UUIDs.
- [ ] Owner/admin can invite, revoke, change roles, and remove members.
- [ ] Member can create/edit finance records but cannot manage roles or invitations.
- [ ] Viewer can read workspace data but cannot create, edit, archive, or delete records.
- [x] Owner cannot be demoted or removed through member-management UI.
- [x] Ownership transfer uses a database RPC; former owner becomes admin.
- [x] Last admin cannot be demoted or removed through server actions.
- [ ] Run RLS integration tests with five configured test accounts.
- [ ] Invitation is email-bound, hashed at rest, expires after seven days, and can be accepted only once.
- [ ] Revoked, expired, already accepted, or wrong-email invitations fail safely.

## Financial integrity
- [ ] Record a booking, then three distinct installments with different dates/references.
- [ ] Commitment, posted payments, due balance, and general expenses remain separate and reconcile.
- [ ] Draft/cancelled bookings cannot receive payments.
- [ ] Posted installments cannot exceed booking total, including concurrent submissions.
- [ ] Duplicate non-empty transaction references are rejected.
- [ ] Reversed payments no longer count toward paid totals and remain in history.
- [ ] Booking total cannot be lowered below posted installments.
- [ ] Booking cannot be cancelled or returned to draft while posted installments remain.
- [ ] Creator, recorder, uploader, and payer identity fields cannot be spoofed by a regular client.
- [ ] Cancelled expenses and bookings remain auditable and do not inflate active budget totals.

## Documents and exports
- [x] Upload client reports size/MIME errors, quota errors and orphan cleanup failures.
- [ ] Upload valid PDF, JPG, PNG and WebP files under 10 MB.
- [ ] Oversized and unsupported MIME files are rejected by Storage itself.
- [ ] Storage object paths are wedding UUID scoped; cross-wedding object access fails.
- [ ] Signed download links expire after 60 seconds and require member access to generate.
- [ ] Only admins can delete attachment objects and metadata.
- [ ] CSV export is scoped to the current member's wedding and user-controlled cells cannot execute spreadsheet formulas.

## Release checks
- [ ] Apply migrations 001–022 to a fresh Supabase project.
- [ ] Verify Auth redirect URLs, email templates, RLS policies, and private bucket policies.
- [ ] Confirm the Vercel Production Supabase URL and GitHub migration-workflow project reference identify the same project.
- [x] Verify production migration workflow reports remote database up to date and versions 021, 022 plus 202612240001–020 applied (run 51766096079, 25 Dec 2026); still run workspace creation smoke test.
- [ ] If workspace creation still reports `public.weddings` missing from schema cache after the successful production migration run, verify the Vercel Supabase project reference and table existence, then run `NOTIFY pgrst, 'reload schema';` in Supabase SQL Editor. Never disable RLS as a workaround.
- [ ] Confirm workspace creation surfaces a helpful setup error for `PGRST205`/`42P01` and a permission-specific message for RLS denial.
- [x] Re-run GitHub Actions after the email-validation fix: run 51766741528 completed unit tests, Playwright E2E discovery, type-check, lint, and production build successfully on commit `9adc412`; workflow final cleanup/conclusion was still pending at last check.
- [ ] Run configured RLS and financial integration suites (not skipped).
- [x] Public production page fetch: `/login` returned the WedLedger sign-in page; `/weddings`, `/documents`, and `/dashboard` require authentication (fetch tool reported login-required). Full script smoke run with direct HTTP status assertions remains pending: `SMOKE_BASE_URL=https://wed-ledger.vercel.app npm run smoke:deployment`.
- [ ] Deploy to Vercel with public Supabase URL/key and app origin only; no service-role key in client env.
- [ ] Run smoke tests against deployed environment before inviting family users.
