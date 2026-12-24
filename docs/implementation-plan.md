# WedLedger — Implementation Plan

Build incrementally. Each phase should ship only after acceptance checks and tests pass.

## Phase 0 — Foundation
- [ ] Confirm Next.js App Router, TypeScript strict mode, npm, Tailwind, shadcn/ui.
- [ ] Scaffold app and commit lockfile.
- [ ] Add ESLint, Prettier, type-check, test, and build scripts.
- [ ] Add .env.example, .gitignore, and setup instructions.
- [ ] Create Supabase development project and versioned SQL migrations.
- [ ] Add GitHub Actions checks for pull requests.
- [ ] Create app shell, responsive navigation, loading/error/not-found states.

Exit: clean install, local run, lint/type-check/test/build succeed; no secrets committed.

## Phase 1 — Auth and workspace isolation
- [ ] Supabase Auth sign-in/sign-up/password reset.
- [ ] Profile create/update.
- [ ] Wedding create/edit/archive and workspace switcher.
- [ ] Membership/role schema and RLS policies.
- [ ] Automated cross-wedding isolation tests.
- [ ] Invitation creation, expiry, acceptance, revocation.
- [ ] Audit workspace/member changes.

Exit: two users and two weddings demonstrate strict isolation; all role rules verified.

## Phase 2 — Vendors and bookings
- [ ] Vendor CRUD/archive, categories, contacts, search.
- [ ] Booking form/detail and agreed amount, dates, status, notes.
- [ ] Vendor ledger: bookings, paid, due.
- [ ] Upload booking agreement/confirmation.
- [ ] Attachment metadata and private preview/download.
- [ ] Validate file type, size, and ownership.

Exit: create resort/photographer vendor and booking, upload contract, and show correct commitment.

## Phase 3 — Payments and expense capture
- [ ] Multiple installments per booking.
- [ ] Payment method and transaction/reference ID.
- [ ] Separate payer from record creator.
- [ ] Proof upload per payment.
- [ ] General expense entry/category and receipt upload.
- [ ] Duplicate-payment warning and reversal flow.
- [ ] Server-side validation and audit events.

Exit: a booking with three installments has separate proofs; paid/due reconciles; payer and creator are distinct.

## Phase 4 — Dashboard, search, export
- [ ] Wedding dashboard and budget.
- [ ] Commitment vs paid vs outstanding labels.
- [ ] Category/vendor/payer/date filters.
- [ ] Recent activity and CSV export.
- [ ] Pagination and empty/error states.
- [ ] Reconciliation tests.

Exit: dashboard totals match seeded data and booking payments are not double-counted as expenses.

## Phase 5 — PWA and hardening
- [ ] Manifest, icons, installability, static asset caching.
- [ ] Responsive tests on desktop and mobile viewports.
- [ ] Keyboard/accessibility checks.
- [ ] Upload limit and quota feedback.
- [ ] Security review: RLS, signed URLs, input validation, secrets.
- [ ] Backup/export and restore runbook.
- [ ] E2E smoke tests for login, invite, payment, upload, and denied access.

Exit: critical flows work on desktop, iOS Safari, and Android Chrome; security/recovery checklist reviewed.

## Phase 6 — Deployment
- [ ] Connect GitHub repo to Vercel.
- [ ] Configure preview and production environment variables.
- [ ] Apply migrations to production Supabase.
- [ ] Verify auth redirects, email settings, Storage policies, and RLS.
- [ ] Run deployment smoke tests.
- [ ] Publish release notes and update docs.

## Phase 7 — Later enhancements
- [ ] OCR for invoices/payment screenshots with user review.
- [ ] AI-assisted document tagging and search.
- [ ] PDF reports and printable vendor ledger.
- [ ] Due-date reminders.
- [ ] Expense reimbursement and family contribution summaries.
- [ ] Vendor reuse across weddings with explicit sharing controls.
- [ ] Native wrapper only if PWA limitations become material.

## Engineering workflow

1. Feature branch per module.
2. Implement migration, policies, types, server mutation, UI, and tests together.
3. Test both allowed and denied access paths.
4. Keep PRs small and update docs as schema/behavior changes.
5. Do not merge financial features without reconciliation tests.
