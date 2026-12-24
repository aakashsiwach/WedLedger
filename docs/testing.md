# WedLedger — Verification & Release Test Plan

The repository currently has unit tests for the shared integer-paise reconciliation helpers and GitHub Actions for unit tests, type-check, lint and production build. The following tests require a configured Supabase project and multiple test accounts; they are not automated yet.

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
- [ ] Owner cannot be demoted or removed through member-management UI.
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
- [ ] Upload valid PDF, JPG, PNG and WebP files under 10 MB.
- [ ] Oversized and unsupported MIME files are rejected by Storage itself.
- [ ] Storage object paths are wedding UUID scoped; cross-wedding object access fails.
- [ ] Signed download links expire after 60 seconds and require member access to generate.
- [ ] Only admins can delete attachment objects and metadata.
- [ ] CSV export is scoped to the current member's wedding and user-controlled cells cannot execute spreadsheet formulas.

## Release checks
- [ ] Apply migrations 001–012 to a fresh Supabase project.
- [ ] Verify Auth redirect URLs, email templates, RLS policies, and private bucket policies.
- [ ] Run GitHub Actions; unit tests, typecheck, lint, and production build all pass.
- [ ] Deploy to Vercel with public Supabase URL/key and app origin only; no service-role key in client env.
- [ ] Run smoke tests against deployed environment before inviting family users.
