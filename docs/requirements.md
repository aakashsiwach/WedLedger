# WedLedger — Product Requirements

## Product vision

A shared workspace for managing wedding vendors, booking commitments, expenses, payments, and supporting documents. Desktop web is primary; responsive layouts must work on iOS Safari and Android Chrome.

## User roles

| Role | Permissions |
|---|---|
| Owner | Full workspace control; manage settings, members, roles, vendors, bookings, expenses, payments, files; archive workspace |
| Admin | Manage operational records and members, except owner-only destructive actions |
| Member | View records and create/update permitted vendor, booking, expense, payment, and attachment records |
| Viewer | Read-only access to records, reports, and authorized files |

A user may belong to several weddings. Access is granted separately for each wedding. The active workspace must be visible in the UI. Store record creator and payer separately. Invitation links/tokens should expire, be revocable, and be single-use where practical.

## Functional requirements

### FR-01 Authentication and profile
- Sign up/sign in, sign out, password reset, and session handling.
- Display name and optional contact details.
- Invitation acceptance for authenticated users.

### FR-02 Wedding workspaces
- Create, edit, archive, and switch between multiple weddings.
- Store name, event date(s) if needed, currency (MVP default INR), description, and status.
- Show summary per wedding and support multiple members with roles.

### FR-03 Vendor management
- Create/edit vendors within a wedding.
- Fields: name, category, contact person, phone/email, address, notes, status.
- Search and filter vendors.
- Show bookings, agreed amount, payments, and remaining balance.
- Archive vendors with financial history instead of hard deletion.

### FR-04 Bookings and commitments
- Booking linked to wedding and vendor.
- Store title/description, agreed amount, booking date, due date, status, notes, contract/confirmation files.
- Support multiple bookings per vendor.
- Clearly distinguish committed amount from paid amount and actual expense.
- Changes to financial terms should be auditable.

### FR-05 Payments and installments
- Multiple payments against a booking.
- Store amount, date, method (cash, UPI, Paytm, bank transfer, card, cheque, other), reference/transaction ID, payer, entered-by user, notes, and status.
- One or more proof attachments per payment.
- Calculate paid and outstanding totals from posted payment records.
- Warn about possible duplicate payments using amount/date/reference/vendor.
- Support reversal/refund records rather than silent deletion.

### FR-06 General expenses
- Record expenses not tied to a booking; optionally associate a vendor.
- Store category, title, amount, date, payer, recorded-by, payment method, notes, and receipts.
- Avoid double-counting booking payments as standalone expenses.

### FR-07 Documents and screenshots
- Upload PDF, JPG, PNG, and other explicitly allowed file types.
- Attach files to wedding, vendor, booking, payment, or expense records.
- Show filename, type, size, upload time, uploader, and description.
- Preview images/PDF where supported; otherwise secure open/download.
- Search attachments by record, filename, type, and description.
- Private storage and authenticated access; no permanent public URLs for private proofs.

### FR-08 Dashboard and reports
- Per-wedding summary: optional budget, commitments, paid amount, outstanding, expenses, and recent activity.
- Category and vendor breakdowns.
- Filters by date, category, vendor, payer, method, and status.
- CSV export in MVP; PDF reports later.
- Report definitions must specify treatment of refunds, canceled bookings, unpaid expenses, and advances.

### FR-09 Collaboration and audit
- Created/updated timestamps and actor IDs.
- Activity history for financial changes, member/role changes, and file operations.
- Recent activity visible to authorized members.
- In-app invitation/update notifications can follow later.

## Non-functional requirements

- Responsive desktop-first UI; mobile supports quick entry and file upload.
- PWA installability and static asset caching; offline financial editing is out of MVP.
- Server-side and database authorization; wedding-level RLS.
- HTTPS in deployment and server-side input validation.
- INR stored as integer paise; formatted in UI.
- Accessible forms, keyboard navigation, labels, and contrast.
- Pagination for large lists and clear loading/error states.
- Documented data export and recovery process.
- No payment processing in MVP: app records payments already made.
- OCR/AI is deferred until core data and security are stable.

## MVP acceptance criteria

- User can create and switch between at least two wedding workspaces.
- Owner invites another user and assigns a role.
- Member creates vendor/booking and uploads a booking document.
- Booking supports three or more installments, each with its own proof.
- Paid/outstanding totals reconcile and are not manually overridden by ordinary users.
- Expense shows actual payer and record creator separately.
- Non-member cannot read database rows or retrieve private files by guessing IDs/paths.
- Dashboard reconciles with booking/payment/expense records.
- Search/filter and CSV export work.
- App is usable in current desktop browsers and iOS/Android mobile browsers.

## Out of scope for MVP

- Online payment collection/payment gateway
- Tax/accounting filing
- Vendor marketplace or public vendor pages
- Separate native iOS/Android apps
- Offline write synchronization
- Automated OCR/AI extraction
- Multi-currency conversion
- WhatsApp API integration
