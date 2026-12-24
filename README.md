# WedLedger

**Every wedding. Every expense. Every document.**

WedLedger is a responsive wedding finance and document management app for families coordinating vendors, bookings, installment payments, expenses, contracts, receipts, and payment proofs across multiple wedding workspaces.

## Current implementation status

**Initial app foundation committed to main.** The current app includes a responsive dashboard preview, Next.js/React/TypeScript project configuration, Supabase browser/server client helpers, an environment template, and an initial PostgreSQL schema with wedding membership and RLS policies.

The dashboard currently uses illustrative sample data. Authentication screens, live CRUD, document uploads, invitations, and real dashboard queries are not yet wired up.

## Tech stack

- Next.js App Router, React 19, TypeScript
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

Available scripts: npm run dev, npm run build, npm run start, npm run lint, npm run typecheck.

## Supabase setup

1. Create a Supabase project.
2. Run SQL migration(s) in supabase/migrations in order.
3. Configure Auth site URL and allowed redirect URLs.
4. Run all migrations in order. Migration 002 creates the private `wedding-documents` bucket and member/role-based Storage policies; migration 003 adds database audit triggers; migration 004 adds secure invitation acceptance; migration 005 enforces wedding-scoped parent/child links; migration 006 prevents overpayments and duplicate transaction references; migration 007 exposes only fellow wedding-member profile names; migration 008 grants authenticated database access with RLS still enforcing workspace roles.
5. Copy project URL and public anon key to .env.local.
6. Do not expose the service-role key in browser code or commit secrets.

## Product features planned

- Multiple wedding workspaces and member roles
- Vendor directory, booking agreements, and contract files
- Installment payments with payer, entered-by user, reference, and proof attachments
- General expenses and receipts
- Wedding dashboard, vendor ledger, due balances, search, and CSV reports
- Activity/audit trail and invitations
- Installable PWA experience with static-only offline caching

## Documentation

- [Product requirements](docs/requirements.md)
- [Technology and architecture](docs/architecture.md)
- [Data flow](docs/data-flow.md)
- [Database schema and ER model](docs/database.md)
- [Implementation plan and current status](docs/implementation-plan.md)
- [Deployment guide](docs/deployment.md)
- [Security and privacy](docs/security.md)

## Financial and privacy principles

- Wedding-scoped access; database RLS is the enforcement layer.
- INR stored as integer paise, never floating point.
- Booking commitment, payment cash flow, and standalone expenses are distinct.
- A screenshot is proof attached to a payment record, not a payment record itself.
- Financial records should be reversed or archived rather than silently deleted.

## License

No license has been selected yet. Until one is added, all rights are reserved by the repository owner.
