# WedLedger — Data Flow

## 1. Create workspace and invite members

    Owner -> UI: Create wedding
    UI -> Auth: Validate session
    UI -> PostgreSQL: Insert wedding
    Database: Create owner membership
    Owner -> UI: Invite user and select role
    UI -> Server: Create invitation with hashed token and expiry
    Invited user -> UI: Accept invitation
    UI -> Auth: Authenticate user
    Server: Validate invitation, expiry, email, and role
    Database: Create membership atomically
    UI: Show workspace access

Invitation acceptance must be server-side and atomic. Never trust role or wedding IDs supplied by the client without validating the invitation.

## 2. Vendor, booking, and contract file

1. Authenticated user opens the active wedding.
2. UI loads vendors permitted by membership and RLS.
3. User creates vendor; server validates fields and role.
4. User creates booking with vendor, agreed amount, and dates.
5. Contract uploads to private Storage using a wedding-scoped path.
6. Server verifies upload scope/type/size and inserts attachment metadata linked to booking.
7. UI shows commitment, paid-to-date, due balance, and documents.

    Vendor form -> Validated mutation -> Vendor row
    Booking form -> Validated mutation -> Booking row
    Contract upload -> Private Storage object -> Attachment metadata -> Booking detail

## 3. Payment installment and proof

    User -> UI: Amount, date, payer, method, reference
    UI -> Server: Submit payment
    Server: Validate session, membership, role, amount, and parent booking
    Server -> Database: Insert payment and audit event
    Database -> UI: Payment saved
    User -> UI: Upload screenshot/receipt
    UI -> Storage: Upload private file
    Storage -> UI: Return object path
    UI -> Server: Register attachment metadata
    Server: Verify payment belongs to same wedding
    Server -> Database: Insert attachment
    UI -> Database: Query booking totals
    Database -> UI: Paid and outstanding amounts

If upload or metadata insertion fails, provide retry and cleanup handling to avoid orphaned files.

## 4. Dashboard calculations

- Booking commitment: sum of active booking agreed amounts.
- Booking paid: sum of posted payments linked to bookings.
- Booking outstanding: commitment minus posted payments, with explicit refund/reversal and overpayment handling.
- General expenses: sum of standalone expense records, using clearly defined paid/planned status.
- Total cash outflow: booking payments + standalone paid expenses; do not add booking commitments as cash.
- Budget remaining: optional wedding budget minus a clearly labeled actual-spending metric.
- Reports must define inclusion of refunds, canceled bookings, unpaid expenses, and advances.

## 5. Access and file retrieval

1. User requests record/file in current workspace.
2. Session and membership are checked.
3. RLS and Storage policies validate wedding access.
4. App returns metadata and secure preview/download access.
5. Access fails even if a non-member guesses a record UUID or storage path.

## 6. Audit flow

For financial and access-sensitive changes, record actor, action, target type/ID, wedding ID, timestamp, and safe before/after metadata. Never log secrets, raw invitation tokens, or unnecessary sensitive file contents.
