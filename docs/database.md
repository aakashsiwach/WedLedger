# WedLedger — Database Schema & ER Model

The schema is implemented in versioned Supabase SQL migrations 001–012. Apply them in order; do not rely on manual dashboard-only changes. Migrations include core RLS, private Storage, audit triggers, invitation RPC, same-wedding link integrity, payment reconciliation, member profile visibility, authenticated grants, upload limits, and creator/recorder/uploader/payer attribution enforcement.

## ER diagram

    AUTH_USERS 1---N PROFILES
    PROFILES 1---N WEDDING_MEMBERS N---1 WEDDINGS
    WEDDINGS 1---N VENDORS
    VENDORS 1---N BOOKINGS
    WEDDINGS 1---N BOOKINGS
    BOOKINGS 1---N PAYMENTS
    WEDDINGS 1---N EXPENSES
    VENDORS 0---N EXPENSES (optional association)
    WEDDINGS 1---N CATEGORIES
    PAYMENTS 1---N ATTACHMENTS (payment proof)
    EXPENSES 1---N ATTACHMENTS (receipts)
    BOOKINGS 1---N ATTACHMENTS (contracts)
    VENDORS 1---N ATTACHMENTS (vendor files)
    WEDDINGS 1---N INVITATIONS
    WEDDINGS 1---N AUDIT_LOGS
    PROFILES 1---N AUDIT_LOGS (actor)

## Tables

### profiles
- id UUID PK, references auth.users(id) with cascade
- display_name TEXT required; phone TEXT optional
- created_at and updated_at TIMESTAMPTZ default now()

### weddings
- id UUID PK default gen_random_uuid()
- name TEXT required; description TEXT optional; event_date DATE optional
- budget_paise BIGINT optional, check >= 0
- currency CHAR(3) required, default INR
- status TEXT active/archived, default active
- created_by UUID references profiles
- created_at and updated_at TIMESTAMPTZ

### wedding_members
- id UUID PK
- wedding_id UUID references weddings
- user_id UUID references profiles
- role TEXT owner/admin/member/viewer
- joined_at TIMESTAMPTZ
- unique(wedding_id, user_id)
- Owner transfer and owner-removal rules must be enforced in server logic.

### invitations
- id UUID PK; wedding_id UUID references weddings
- email TEXT; role TEXT admin/member/viewer
- token_hash TEXT unique (never store raw token)
- expires_at TIMESTAMPTZ; accepted_at nullable
- created_by UUID references profiles; created_at TIMESTAMPTZ

### vendors
- id UUID PK; wedding_id UUID references weddings
- name TEXT; category_id UUID nullable
- contact_person, phone, email, address, notes nullable
- status TEXT active/archived
- created_by UUID; created_at and updated_at TIMESTAMPTZ

### categories
- id UUID PK; wedding_id UUID references weddings
- name TEXT; kind TEXT vendor/expense/both
- created_at TIMESTAMPTZ
- unique(wedding_id, name, kind)

### bookings
- id UUID PK; wedding_id UUID references weddings
- vendor_id UUID references vendors
- title TEXT; description nullable
- agreed_amount_paise BIGINT required, check >= 0
- booking_date DATE nullable; due_date DATE nullable
- status TEXT draft/booked/completed/cancelled
- notes nullable; created_by UUID; created_at and updated_at TIMESTAMPTZ

### payments
- id UUID PK; wedding_id UUID references weddings
- booking_id UUID nullable
- amount_paise BIGINT required, check > 0
- paid_at TIMESTAMPTZ required
- method TEXT cash/upi/paytm/bank_transfer/card/cheque/other
- reference TEXT nullable
- paid_by UUID nullable references profiles
- recorded_by UUID required references profiles
- status TEXT pending/posted/reversed
- notes nullable; created_at and updated_at TIMESTAMPTZ
- MVP should define whether payments can also settle expenses. Prefer a clear single-parent model and enforce that the parent record belongs to the same wedding.

### expenses
- id UUID PK; wedding_id UUID references weddings
- vendor_id UUID nullable; category_id UUID nullable
- title TEXT; description nullable
- amount_paise BIGINT check >= 0; expense_date DATE
- paid_by UUID nullable; recorded_by UUID required
- payment_method nullable
- status TEXT planned/paid/reimbursed/cancelled
- notes nullable; created_at and updated_at TIMESTAMPTZ

### attachments
- id UUID PK; wedding_id UUID references weddings
- vendor_id, booking_id, payment_id, expense_id nullable UUID references respective records
- storage_path TEXT unique; original_filename TEXT; mime_type TEXT
- size_bytes BIGINT check >= 0; description nullable
- uploaded_by UUID required; created_at TIMESTAMPTZ
- Enforce a valid attachment target and verify all target records belong to wedding_id.

### audit_logs
- id BIGINT identity PK; wedding_id UUID references weddings
- actor_id UUID nullable; action TEXT; entity_type TEXT; entity_id UUID nullable
- metadata JSONB default empty object; created_at TIMESTAMPTZ

## Recommended indexes

- wedding_members(user_id, wedding_id)
- vendors(wedding_id, status, name)
- bookings(wedding_id, vendor_id, status)
- payments(wedding_id, booking_id, paid_at)
- expenses(wedding_id, expense_date, category_id)
- attachments(wedding_id, created_at)
- audit_logs(wedding_id, created_at DESC)

## RLS policy strategy

- Enable RLS on all wedding-owned tables.
- Membership helper checks whether current auth user belongs to wedding.
- Role helper checks owner/admin/member/viewer as appropriate.
- Members/viewers can read their workspace; viewer is read-only.
- Member can create operational records and update permitted fields.
- Admin/owner manage members and workspace configuration; owner-only actions enforced separately.
- Avoid recursive RLS policy checks; any SECURITY DEFINER helper needs fixed search_path and minimal grants.
- Storage policies verify membership and wedding scope; path alone is not authorization.
- Test multiple users and weddings, including guessed UUID/file-path attempts.

## Accounting notes

- Store INR in paise using BIGINT; convert only at UI boundaries.
- Use database transactions for multi-row financial operations.
- Posted payments should be reversed, not silently deleted.
- Derive balances from bookings and posted payments unless a tested controlled summary is needed.
- Cross-table wedding consistency requires constraints, triggers, or server transaction validation.
