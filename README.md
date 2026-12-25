# WedLedger

**Every wedding. Every expense. Every document.**

WedLedger is a responsive wedding finance and document management app for families coordinating vendors, bookings, installment payments, expenses, contracts, receipts, and payment proofs across multiple wedding workspaces.

## Current implementation status

**Active MVP implementation committed to main.** Email/password auth and recovery, wedding workspace create/edit/archive, live vendor/booking/payment/expense entry and editing, private document uploads (server-side signature validation) and signed downloads, family invitation/role management, audit timeline, live finance dashboard, CSV export and PWA static caching are implemented.

The `/preview` route is sample data. Production is deployed at https://wed-ledger.vercel.app. User signup and login were reported working on 24 Dec 2026. Production migration workflow run 51766096079 completed successfully on 25 Dec 2026 and reported the remote database up to date, with migrations 021–022 and 202612240001–020 recorded as applied. A previous `/weddings` attempt reported that `public.weddings` was missing from the PostgREST schema cache; the successful migration run removes pending migrations as the known blocker, but a live workspace-create smoke test is still needed to confirm the route now works. Do not treat other data-management or storage flows as production-verified until exercised against the production project.

## Implemented routes

- `/` — redirects to live dashboard for signed-in users or sign-in for visitors
- `/login`, `/reset-password`, `/reset-password/update` — account access and recovery
- `/weddings`, `/weddings/manage` — workspace creation, selection, editing and archive
- `/dashboard` — live budget, booking commitment, payment, expense, due-balance and activity overview
- `/vendors`, `/vendors/edit` — vendor directory, search, creation, editing and archive
- `/bookings`, `/bookings/edit` — booking ledger, creation, editing and cancellation
- `/payments`, `/payments/edit` — installment history, payer attribution, edit and reversal
- `/expenses`, `/expenses/edit` — general expense ledger, search, edit and cancellation
- `/documents` — private attachment upload and listing; `/documents/download` issues short-lived signed links
- `/invitations`, `/members` — hashed invite links, email-bound acceptance, member roles and revoke/remove actions
- `/activity` — wedding-scoped audit timeline
- `/profile` — personal display name and contact settings
- `/reports/export` — authenticated CSV export
- `/preview` — sample dashboard for visual preview only

## Tech stack

- Next.js 15.5.31 App Router, React 19.3.1, TypeScript
- CSS responsive styling (Tailwind/shadcn are planned, not currently installed)
- Supabase PostgreSQL, Auth, and Storage
- Supabase SSR/browser client helpers
- Vercel deployment target
- GitHub as source of truth

## Run locally

Requirements: Node.js 20.9+, npm, and a Supabase project.

    git clone https://github.com/aakashsiwach/WedLedger.git
    cd WedLedger
    npm install
    cp .env.example .env.local
    # Fill in Supabase project URL and public anon/publishable key
    npm run dev

Open http://localhost:3000.

Available scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`, `npm run test`.

## Supabase setup

1. Create a Supabase project.
2. Apply every SQL migration in `supabase/migrations` in filename order (001–022).
3. For local development, run `supabase start` then `supabase db reset` to apply migrations from the local config. Never use `db reset` against production.
4. Configure Auth site URL and allowed redirect URLs for `/auth/callback` and `/reset-password/update` on hosted Supabase.
5. Set `NEXT_PUBLIC_APP_URL` to the deployed origin for invite link generation.
6. Copy project URL and public anon/publishable key to `.env.local`.
7. Do not expose the service-role key in browser code or commit secrets.

### Optional platform administrator

Migration 019 introduced read-only cross-workspace visibility for a platform administrator. Migration 020 changes the check from a hard-coded email to the trusted JWT `app_metadata.platform_admin` claim. To grant this access, set `{"platform_admin":true}` in that user's Supabase Auth **app_metadata** using trusted administrator tooling. Do not put the claim in `user_metadata`, accept it from a client, or expose the service-role key. The claim grants read-only access only; it does not grant cross-workspace writes.

## Implemented MVP and roadmap

- Multiple wedding workspaces and member roles
- Vendor directory, booking agreements, and contract files
- Installment payments with payer, entered-by user, reference, and proof attachments
- General expenses and receipts
- Wedding dashboard, vendor ledger, due balances, search, and CSV reports
- Activity/audit trail and invitations
- Installable PWA experience with static-only offline caching

## Recent roadmap implementation (main)

- Global workspace shortcut switcher on authenticated routes.
- Vendor category/status/search filters; booking vendor/status/date filters; payment payer/status/date filters; expense payer/status/date filters; 25-record server-side pagination.
- Booking notes for service scope and change review; private signed PDF contract preview and admin attachment management.
- Atomic owner transfer (former owner becomes admin) and last-admin safeguards.
- Configurable Supabase RLS role matrix and seeded financial reconciliation integration tests.
- Responsive/accessibility regression guards, public deployment route smoke script, storage quota/orphan error feedback; CSV formula-injection hardening and server-side file-signature validation for document uploads.
- Playwright E2E suite and manual workflow for login, vendor/booking/payment, PDF upload, viewer invite/accept and non-member denial; RLS integration workflow; security audit checklist, backup/restore runbook, production env validation, and dry-run-first storage orphan cleanup CLI.
- Migration 021 provides atomic owner transfer; migration 022 enforces last-admin continuity in the database.

Integration suites skip without isolated test-project credentials; this is not a pass. Production migrations are now confirmed applied by GitHub Actions, but live workspace/route smoke, isolated role and financial integration tests, authenticated staging browser E2E, independent audit, and actual backup restore rehearsal still require verification. CI run 51766768751 on commit `349cb258` passed unit tests, Playwright E2E discovery, type-check, lint, and production build.

## Documentation

- [Product requirements](docs/requirements.md)
- [Technology and architecture](docs/architecture.md)
- [Data flow](docs/data-flow.md)
- [Database schema and ER model](docs/database.md)
- [Implementation plan and current status](docs/implementation-plan.md)
- [Deployment guide](docs/deployment.md)
- [Security and privacy](docs/security.md)
- [Static security review and release gates](docs/security-review.md)
- [Verification and release test plan](docs/testing.md)

## Financial and privacy principles

- Wedding-scoped access; database RLS is the enforcement layer.
- INR stored as integer paise, never floating point.
- Booking commitment, payment cash flow, and standalone expenses are distinct.
- A screenshot is proof attached to a payment record, not a payment record itself.
- Financial records should be reversed or archived rather than silently deleted.

## License

No license has been selected yet. Until one is added, all rights are reserved by the repository owner.
