# WedLedger

**Every wedding. Every expense. Every document.**

WedLedger is a web-first, mobile-friendly wedding finance and document management application for families and teams managing multiple weddings. It organizes vendors, bookings, installments, expenses, contracts, receipts, and payment proofs in shared, access-controlled workspaces.

> **Status:** Documentation and implementation blueprint. The architecture below is the proposed MVP baseline; it does not claim the app is already implemented or deployed.

## Product goals

- Manage multiple weddings/events from one account.
- Collaborate with family members and other authorized users.
- Maintain vendor profiles, booking agreements, agreed amounts, and due balances.
- Track multiple payments/installments against a booking.
- Attach contracts, invoices, receipts, Paytm/UPI/bank screenshots, and other evidence.
- Record who paid separately from who entered the record.
- Keep each wedding's data private from non-members.
- Prioritize desktop web while supporting iOS/Android browsers and PWA installation.

## Proposed stack

| Layer | Technology | Responsibility |
|---|---|---|
| Web app / PWA | Next.js, React, TypeScript | Responsive UI, routes, forms, dashboard |
| UI / styling | Tailwind CSS, shadcn/ui | Accessible reusable components |
| Database | Supabase PostgreSQL | Relational data, constraints, reporting |
| Authentication | Supabase Auth | Login and session management |
| File storage | Supabase Storage, private bucket | Documents, receipts, screenshots |
| Authorization | PostgreSQL Row Level Security | Wedding-level access control |
| Hosting | Vercel Hobby for personal/non-commercial MVP | Web deployment and previews |
| Source control | GitHub | Code, docs, CI integration |

## Core relationship

User → Wedding Membership → Wedding → Vendors → Bookings → Payments → Proof Attachments

A user can belong to multiple weddings. Each wedding has its own members, vendors, bookings, expenses, payments, categories, and files.

## Planned MVP modules

1. Authentication and profile
2. Wedding workspaces and member invitations
3. Roles and permissions (owner, admin, member, viewer)
4. Vendor directory and profiles
5. Booking agreements and booking documents
6. Payments/installments and proof attachments
7. General expenses and receipts
8. Dashboard, outstanding balances, filters, and reports
9. Activity/audit history
10. Responsive PWA and deployment

## Documentation

- [Product requirements](docs/requirements.md)
- [Technology and system architecture](docs/architecture.md)
- [Data flow](docs/data-flow.md)
- [Database schema and ER model](docs/database.md)
- [Implementation plan](docs/implementation-plan.md)
- [Deployment guide](docs/deployment.md)
- [Security and privacy](docs/security.md)

## Local development (after app scaffold is added)

Prerequisites: Node.js LTS, npm, Git, and a Supabase project.

    git clone https://github.com/aakashsiwach/WedLedger.git
    cd WedLedger
    npm install
    cp .env.example .env.local
    # Add Supabase project URL and public anon/publishable key
    npm run dev

These commands are planned setup instructions and become executable once application code and package scripts are committed. Never expose a Supabase service-role key to the browser.

## Principles

- Wedding-scoped data isolation by default.
- Money stored as integer minor units (paise), not floating point.
- Booking commitments, actual payments, and general expenses are distinct.
- Payment proof is attached to a transaction; a screenshot alone is not a ledger entry.
- Archive/reverse important financial records rather than silently deleting them.
- Build a reliable manual-entry MVP before adding OCR or AI.

## License

No license has been selected. Until one is added, all rights are reserved by the repository owner.
