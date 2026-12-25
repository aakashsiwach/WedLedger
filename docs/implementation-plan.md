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
- [ ] Install dependencies locally and confirm npm lockfile (repository execution environment currently lacks npm registry/network access).
- [x] CI verification on current main commit `65faa5fe`; run [51767500130](https://github.com/aakashsiwach/WedLedger/actions/runs/51767500130) passed unit tests, Playwright E2E discovery, type-check, lint and production build.
- [x] Add GitHub Actions CI workflow for install, type-check, lint, and production build.
- [x] Add email/password auth page, confirmation callback, sign-out route, and session refresh middleware.
- [x] Add global loading/error states and responsive app shell.

**Current limitation:** `/preview` is sample data; `/dashboard` is live and reconciles bookings, posted payments, expenses, budget allocation, vendor balances and audit events. Auth/recovery, wedding create/edit/archive, vendor/bookings/payments/expenses CRUD and cancellation/reversal, private uploads/downloads, invitation and role management, activity log, CSV export and PWA foundation are implemented. CI passed unit tests, Playwright E2E discovery, type-check, lint and production build on run 51766768751 (commit `349cb258`). A newer documentation-only CI run is in progress; it does not invalidate the earlier successful code verification. Live Supabase/Vercel setup and authenticated integration/browser runs still require isolated environment secrets. Storage accepts PDF/JPG/PNG/WebP up to 10 MB.

## Phase 1 — Auth and workspace isolation

- [x] Supabase Auth email/password sign-in and sign-up.
- [x] Password reset email and update-password flow.
- [x] Auth callback/session-aware route protection for wedding/vendor screens.
- [x] Profile edit screen.
- [x] Wedding list/create and workspace selection for vendor listing.
- [x] Wedding edit/archive screens and active workspace list.
- [x] App-wide workspace switcher in the authenticated global app shell on every route.
- [x] Membership/role schema and baseline RLS policies.
- [x] Add configurable RLS integration tests for owner/admin/member/viewer/non-member role policies (execution awaits isolated project fixtures).
- [x] Invitation creation with hashed one-time token, seven-day expiry, email-bound acceptance RPC, and share-link UI.
- [x] Invitation revocation and invitation status list.
- [x] Database audit triggers for workspace edits and family membership changes.
- [x] Member role update/removal UI with owner protection.
- [x] Atomic owner transfer RPC; former owner becomes admin.
- [x] Server actions and a database trigger prevent demoting/removing the last admin, with serialized role changes.
- [ ] Run configured RLS role matrix in isolated Supabase test project.

Exit: multiple users and weddings demonstrate strict isolation; role rules verified.

## Phase 2 — Vendors and bookings

- [x] Vendor and booking tables in initial migration.
- [x] Vendor create/list, categories, contacts, wedding scoping.
- [x] Vendor archive (history retained).
- [x] Vendor detail editing for name, category and contacts.
- [x] Vendor name search, category/status filters and 25-row pagination.
- [x] Booking creation/list details, agreed amount, dates, status.
- [x] Booking cancellation with a guard requiring posted payments to be reversed first.
- [x] Booking agreement editing with guard against lowering agreed total below posted payments.
- [x] Booking notes captured/edited/displayed for scope and change review.
- [x] Booking amendments link to audit timeline for change review; database migration `202612250001` now records immutable before/after row snapshots and changed-field deltas.
- [x] Live vendor ledger: commitment, paid, due.
- [x] Upload PDF/JPG/PNG/WebP attachments against vendors, bookings, payments or expenses with private Storage and short-lived signed downloads.
- [x] Admin-only attachment deletion and storage cleanup.
- [x] Inline PDF contract preview and image proof preview via 60-second private signed URLs; admin attachment delete remains available.
- [x] Admin attachment description editing and delete; replacement can be uploaded as a separate file. Image proof preview/version grouping remains a future enhancement.
- [x] Attachment metadata, exact-one-target constraint, same-wedding link and uploader attribution validation.
- [x] Database trigger enforces parent/child wedding ownership consistency.

Exit: create a vendor and booking, upload contract, and show correct commitment.

## Phase 3 — Payments and expense capture

- [x] Payment and expense tables in initial migration.
- [x] Multiple installment payment entries per booking.
- [x] Payment method, reference, payer, and record creator capture.
- [x] Payment proof upload against payment records via private document vault.
- [x] General expense entry/category, payer attribution and list view.
- [x] Receipt attachment and expense edit/cancel/archive flows.
- [x] Database prevents posted installments exceeding booking total, duplicate transaction references, and payments against draft/cancelled bookings.
- [x] Payment edit/reversal flows and user-friendly duplicate-reference/overpayment errors.
- [x] Basic server-side amount/title validation on booking and payment creation.
- [x] Database audit events for vendors, bookings, payments, expenses, attachments, weddings, members and invitations.

Exit: three installments have distinct proofs; paid/due reconciles; payer and creator are distinct.

## Phase 4 — Dashboard, search, export

- [x] Responsive dashboard UI preview (sample data only).
- [x] Live wedding dashboard and budget queries.
- [x] Commitment vs paid vs outstanding labels based on real records.
- [x] Search vendors by name, bookings by title, payments by reference, and expenses by title.
- [x] Upcoming booking balances and overdue due-date highlighting.
- [x] Vendor, booking, payment and expense filters (category/status/vendor/payer/date as applicable) and 25-row server-side pagination.
- [x] Recent activity and authenticated CSV export.
- [x] CSV formula-injection protection for leading formula operators, whitespace and control characters, covered by unit tests.
- [x] Basic empty/error/loading states.
- [x] Server-side pagination and query-preserving previous/next links on vendor, booking, payment and expense ledgers.
- [x] Unit tests for booking/payment/expense reconciliation logic.
- [x] Configurable seeded Supabase financial reconciliation integration test.
- [ ] Execute against an isolated seeded Supabase project in CI/release (GitHub environment secrets and seeded fixture are not configured).

Exit: dashboard matches seeded/live data without double-counting.

## Phase 5 — PWA and hardening

- [x] Web app manifest, service worker registration, and static asset caching (no dynamic/private data cached).
- [x] Basic global loading skeleton and friendly error boundary.
- [x] Source-level responsive navigation, keyboard-focus and upload status accessibility regression tests.
- [x] Unit tests for date/email/amount/payment-method validation and ledger pagination filter preservation.
- [ ] Browser-based WCAG/screen-reader automation and manual audit at supported breakpoints.
- [x] Storage-side 10 MB and MIME upload limits; server upload route additionally validates PDF/JPEG/PNG/WebP file signatures before storing.
- [ ] Malware scanning/quarantine remains gated on selecting and configuring a scanning service plus asynchronous worker; signature checks are not malware detection.
- [x] Basic storage cleanup on admin deletion.
- [x] Storage quota feedback and clear orphan-cleanup failure message; upload metadata failure attempts immediate object cleanup.
- [x] Automated storage inventory/dry-run orphan cleanup CLI (dry-run default; deletion requires explicit confirmation).
- [x] Baseline security review: RLS, signed URLs, validation, security headers and secret separation.
- [x] Security audit checklist and configurable RLS role-matrix integration tests added.
- [x] Manual GitHub Actions workflows for isolated Supabase integration and Playwright E2E.
- [ ] Independent third-party security audit and execute full RLS matrix.
- [x] Database/private-storage backup, restore rehearsal and orphan cleanup runbook.
- [x] Authenticated E2E scenario/runbook for login, invitation, payment, upload and denied access; public route smoke script added.
- [x] Playwright browser E2E suite and manually dispatched staging workflow for auth/invitation/finance/upload/denial plus mobile navigation checks (execution awaits staging secrets).

## Phase 6 — Deployment

- [x] Deployment smoke-test script and production Supabase URL/project-ref consistency verifier added.
- [x] Production setup runbook and route smoke workflow documented.

- [ ] Verify live Vercel Production connection and settings (cannot be certified from source-only CI).
- [ ] Configure/verify Preview and Production variables against the correct Supabase project.
- [x] Apply migrations 021–022 to the intended Supabase project and verify migration status (GitHub Actions run [51767679636](https://github.com/aakashsiwach/WedLedger/actions/runs/51767679636) succeeded; remote DB reported up to date).
- [ ] Verify auth redirects and email settings.
- [x] Public deployment route smoke script and manual GitHub Actions workflow added.
- [ ] Run public smoke test against production and authenticated Playwright E2E against isolated staging.
- [x] Update implementation, testing, deployment, and security docs with production migration and CI evidence.
- [ ] Publish release notes after smoke and staging verification.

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
