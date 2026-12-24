# WedLedger — Implementation Plan

Work is being committed directly to the default `main` branch as requested. No feature branches or pull requests are being created. Keep commits small and update this plan as code ships.

## Phase 0 — Foundation (initial slice committed)

- [x] Next.js App Router, React, TypeScript project config and package scripts.
- [x] Responsive dashboard preview and app shell.
- [x] Basic responsive styling and app icon.
- [x] Supabase browser and server client helpers.
- [x] .env.example and .gitignore.
- [x] Initial versioned PostgreSQL schema and RLS policies for core tables.
- [x] Private wedding document bucket and member/role-based Storage policies.
- [ ] Install dependencies locally and confirm npm lockfile.
- [ ] Run lint, type-check, and production build; fix any issues.
- [x] Add GitHub Actions CI workflow for install, type-check, lint, and production build (not yet verified by a run).
- [x] Add email/password auth page, confirmation callback, sign-out route, and session refresh middleware.
- [ ] Add loading/error states and production-ready app shell.

**Current limitation:** dashboard metrics/activity/payment cards are illustrative static data. Auth, wedding creation/listing and vendor creation/listing are wired to Supabase. Expense creation/listing now uses Supabase. Private upload/download UI now exists. Invitations, audit events, booking/payment/expense edits and reversals, duplicate warnings, and live dashboard aggregates are still pending. Uploads are limited to PDF/JPG/PNG/WebP and 10 MB. Booking and installment creation/listing now use Supabase. Build and automated tests have not yet been run.

## Phase 1 — Auth and workspace isolation

- [x] Supabase Auth email/password sign-in and sign-up.
- [x] Password reset email and update-password flow.
- [x] Auth callback/session-aware route protection for wedding/vendor screens.
- [ ] Profile edit screen.
- [x] Wedding list/create and workspace selection for vendor listing.
- [x] Wedding edit/archive screens and active workspace list.
- [ ] App-wide workspace switcher on every route.
- [x] Membership/role schema and baseline RLS policies.
- [ ] Test RLS as owner/admin/member/viewer/non-member with integration tests.
- [x] Invitation creation with hashed one-time token, seven-day expiry, email-bound acceptance RPC, and share-link UI.
- [x] Invitation revocation and invitation status list.
- [x] Database audit triggers for workspace edits and family membership changes.
- [x] Member role update/removal UI with owner protection.
- [ ] Confirm owner transfer and last-admin edge cases.

Exit: multiple users and weddings demonstrate strict isolation; role rules verified.

## Phase 2 — Vendors and bookings

- [x] Vendor and booking tables in initial migration.
- [x] Vendor create/list, categories, contacts, wedding scoping.
- [x] Vendor archive (history retained).
- [x] Vendor detail editing for name, category and contacts.
- [ ] Advanced vendor filters and search refinements.
- [x] Booking creation/list details, agreed amount, dates, status.
- [x] Booking cancellation with a guard requiring posted payments to be reversed first.
- [x] Booking agreement editing with guard against lowering agreed total below posted payments.
- [ ] Booking notes and change review.
- [x] Live vendor ledger: commitment, paid, due.
- [x] Upload PDF/JPG/PNG/WebP attachments against vendors, bookings, payments or expenses with private Storage and short-lived signed downloads.
- [ ] Contract-specific preview UX and attachment management.
- [ ] Attachment metadata and ownership validation.
- [x] Database trigger enforces parent/child wedding ownership consistency.

Exit: create a vendor and booking, upload contract, and show correct commitment.

## Phase 3 — Payments and expense capture

- [x] Payment and expense tables in initial migration.
- [x] Multiple installment payment entries per booking.
- [x] Payment method, reference, payer, and record creator capture.
- [x] Payment proof upload against payment records via private document vault.
- [x] General expense entry/category, payer attribution and list view.
- [ ] Receipt upload and expense editing/archive.
- [x] Database prevents posted installments exceeding booking total and duplicate transaction references.
- [ ] User-friendly duplicate-payment warning and reversal workflow.
- [x] Basic server-side amount/title validation on booking and payment creation.
- [ ] Audit events, duplicate-payment warning, and reversal flow.

Exit: three installments have distinct proofs; paid/due reconciles; payer and creator are distinct.

## Phase 4 — Dashboard, search, export

- [x] Responsive dashboard UI preview (sample data only).
- [ ] Live wedding dashboard and budget query.
- [ ] Commitment vs paid vs outstanding labels based on real records.
- [x] Search vendors by name, bookings by title, payments by reference, and expenses by title.
- [x] Upcoming booking balances and overdue due-date highlighting.
- [ ] Category/vendor/payer/date filters and pagination.
- [ ] Recent activity and CSV export.
- [ ] Pagination and empty/error states.
- [ ] Reconciliation tests.

Exit: dashboard matches seeded/live data without double-counting.

## Phase 5 — PWA and hardening

- [x] Web app manifest, service worker registration, and static asset caching (no dynamic/private data cached).
- [x] Basic global loading skeleton and friendly error boundary.
- [ ] Responsive and accessibility tests.
- [ ] Upload limits and quota feedback.
- [ ] Security review: RLS, signed URLs, validation, secrets.
- [ ] Backup/export and restore runbook.
- [ ] E2E smoke tests for login, invitation, payment, upload, and denied access.

## Phase 6 — Deployment

- [ ] Connect GitHub repo to Vercel and configure production environment.
- [ ] Configure Preview and Production variables.
- [ ] Apply migrations to Supabase and verify RLS/Storage.
- [ ] Verify auth redirects and email settings.
- [ ] Run smoke tests against deployed app.
- [ ] Publish release notes and update docs.

## Later enhancements

- [ ] OCR for receipts/screenshots with user review.
- [ ] AI-assisted document tagging and search.
- [ ] PDF reports and printable vendor ledger.
- [ ] Due-date reminders.
- [ ] Expense reimbursement and family contribution summaries.
- [ ] Vendor reuse across weddings with explicit sharing controls.
- [ ] Native wrapper only if PWA limitations become material.

## Engineering workflow

1. Commit directly to `main` as requested.
2. Implement schema, RLS, types, server mutations, UI, and tests together.
3. Test both allowed and denied access paths.
4. Keep docs aligned with actual shipped behavior.
5. Do not mark financial features complete without reconciliation tests.
