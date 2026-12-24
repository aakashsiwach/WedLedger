# WedLedger — Technology & System Architecture

> Proposed MVP architecture. Update this document as implementation choices are finalized.

## System overview

    Desktop / iOS Safari / Android Chrome
                  |
    Next.js responsive web app + PWA
                  |
    Next.js server routes / server actions
          |          |           |
     Supabase Auth  PostgreSQL  Supabase Storage
                       |
               Row Level Security

The browser uses the public Supabase URL and anon/publishable key. Authorization is enforced in PostgreSQL RLS and validated at server mutation boundaries. Files are stored in a private bucket; database rows hold metadata and links to records.

## Technology choices

### Frontend
- Next.js + React + TypeScript: route-based web app, responsive pages, server/client boundaries.
- Tailwind CSS + shadcn/ui: consistent accessible components, forms, tables, dialogs, dashboard.
- React Hook Form + Zod (recommended): form state and validation.
- PWA manifest/service worker: installable app and static asset caching; MVP data editing remains online-only.

### Backend and persistence
- Supabase PostgreSQL: relational records, joins, aggregates, constraints, and transactions.
- Supabase Auth: identity and login lifecycle.
- RLS: workspace isolation based on wedding membership and role.
- Supabase Storage: private documents/screenshots, authenticated access or short-lived signed URLs.
- Next.js server routes/actions: invitations, complex validation, audit logging, and privileged workflows. Prefer user-scoped clients over service-role access.

### Tooling
- GitHub source control.
- npm package manager (confirm when scaffolded).
- ESLint and Prettier; TypeScript strict mode.
- Vitest for unit/integration tests; Playwright for critical end-to-end flows.
- GitHub Actions for lint, type-check, tests, and build on pull requests.

## Application modules

- Auth/profile
- Wedding workspace/member management
- Vendor directory
- Booking/contract management
- Payment ledger/installments
- General expense ledger
- Attachment/document manager
- Dashboard/reporting
- Audit/activity history
- Settings/archive lifecycle

## Security boundaries

- Service-role key, if needed, is server-only and never exposed in browser bundles or logs.
- RLS is enabled on all wedding-owned tables.
- Storage policies verify membership and wedding scope; path naming alone is not authorization.
- Downloads use authenticated access or short-lived signed URLs.
- Server validates user, membership, role, record ownership, amount, and allowed state transitions.
- Financial writes should be transactional and auditable.

## Key design decisions

- One user can belong to multiple weddings through a membership join table.
- Wedding-owned records include wedding_id for isolation and policy checks.
- Vendors are wedding-scoped in MVP; cross-wedding vendor sharing can be added later with explicit controls.
- Booking amount is a commitment; payment rows represent money paid.
- General expenses are separate from booking payments to avoid duplicate totals.
- Money is stored as integer minor units (amount_paise for INR).
- Attachment metadata lives in PostgreSQL; binary file content lives in private object storage.
- Important financial records are archived/reversed instead of hard-deleted.
- Currency defaults to INR; unlike currencies must not be aggregated.

## Future options, not MVP commitments

- Capacitor or React Native only if native features/app-store distribution become necessary.
- OCR/AI extraction behind a review/confirm step; no automatic unconfirmed payment creation.
- Email/WhatsApp notifications after consent and provider setup.
- Scheduled exports/backups and richer audit reports.
