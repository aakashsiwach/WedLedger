# WedLedger Authenticated E2E & Production Smoke Guide

## Automated Playwright suite\n\nThe repository includes `tests/e2e/wedledger.spec.ts` and a manually dispatched GitHub Actions workflow (`.github/workflows/e2e.yml`). It automates sign-in, vendor and booking creation, payment entry, private PDF upload, viewer invitation/acceptance, non-member download denial, and a 390×844 mobile navigation/focus check. Configure `E2E_BASE_URL`, `E2E_OWNER_EMAIL`, `E2E_OWNER_PASSWORD`, `E2E_WEDDING_ID`, `E2E_INVITEE_EMAIL`, `E2E_INVITEE_PASSWORD`, `E2E_NON_MEMBER_EMAIL`, and `E2E_NON_MEMBER_PASSWORD` as `supabase-test` environment secrets. The base URL must be a staging deployment linked to a dedicated non-production Supabase project; this flow creates test records and sends a one-time invitation.\n\nRun locally with `npm run test:e2e` after setting those variables and installing Chromium with `npx playwright install chromium`.\n\n## Required isolated test fixtures
Use a non-production Supabase project with five separate confirmed email/password users: owner, admin, member, viewer and non-member. Seed one wedding owned by the owner and exactly one admin plus member/viewer memberships; keep the non-member out of every workspace. The single-admin fixture exercises the last-admin delete/demotion guard. Configure:

```sh
SUPABASE_TEST_URL=https://YOUR_TEST_PROJECT.supabase.co
SUPABASE_TEST_ANON_KEY=YOUR_TEST_ANON_KEY
SUPABASE_TEST_WEDDING_ID=UUID_OF_TEST_WEDDING
RLS_OWNER_EMAIL=owner@example.test
RLS_OWNER_PASSWORD=...
RLS_ADMIN_EMAIL=admin@example.test
RLS_ADMIN_PASSWORD=...
RLS_MEMBER_EMAIL=member@example.test
RLS_MEMBER_PASSWORD=...
RLS_VIEWER_EMAIL=viewer@example.test
RLS_VIEWER_PASSWORD=...
RLS_NON_MEMBER_EMAIL=outsider@example.test
RLS_NON_MEMBER_PASSWORD=...
```

Run `npm run test`. The integration suites intentionally skip if these credentials are absent; a skipped suite is not a security pass. Never use production accounts or passwords in CI logs, source control, screenshots or shared test artifacts.

## Login and invitation flow
1. Sign up as a new test user and confirm email using the test project's email inbox/SMTP capture.
2. Sign in; reload and verify session persists. Sign out; private routes redirect to login.
3. Owner creates a wedding, sends a member/viewer invitation, and captures the one-time invite link in the test environment.
4. Invitee signs in with the exact invited email, accepts once and sees only the invited workspace. Repeat wrong-email, expired, revoked and already-accepted attempts; all must fail safely.
5. Verify switcher links open the intended wedding dashboard and all data routes retain the selected `?wedding=` context.

## Finance and document flows
1. Owner/member creates vendor and booking with agreement total, dates and notes.
2. Upload a PDF contract; verify preview opens in a new tab with a short-lived signed URL and download is still member-scoped.
3. Add two or more installments with payer, method, date and distinct references. Verify commitment, posted total and due balance reconcile.
4. Upload a proof image to a payment; edit a posted installment; reverse one installment; verify reversed payment remains in history and no longer counts as paid.
5. Add an expense and receipt; verify expenses are separate from booking commitments and cancelled expenses are excluded from active expense totals.
6. Try overpayment, duplicate reference, lowering a booking below posted payment total, and cancelling a booking with posted payments; each must be blocked.
7. Upload oversized/unsupported files and simulate Storage quota exhaustion. Confirm actionable errors; on metadata insert failure verify object cleanup or a clear orphan cleanup warning.

## Authorization denial matrix
- Viewer: read allowed; vendor/booking/payment/expense write, role change, invite and attachment delete denied.
- Member: operational records allowed; invitation/member administration denied.
- Admin: workspace member/invitation and attachment management allowed, owner transfer denied.
- Owner: all workspace admin tasks allowed, owner cannot be removed/demoted; transfer ownership works atomically and leaves former owner as admin.
- Last admin: demotion/removal blocked until another admin exists.
- Non-member: workspace record reads, guessed UUID downloads, signed URL creation and CSV export denied.
- Cross-wedding: use valid record/file IDs from a different wedding and assert denial/empty result.

## Responsive and accessibility pass
Test at 360×800, 390×844, 768×1024 and 1440×900. Use keyboard only to navigate switcher, menus, forms, filter controls and dialogs. Check visible focus, labels, semantic heading order, contrast, 200% zoom/reflow, long vendor/workspace names, validation errors and status announcements. Automated source-level checks are regression guards; they do not replace browser/screen-reader review.

## Deployed route smoke test
```sh
SMOKE_BASE_URL=https://wed-ledger.vercel.app npm run smoke:deployment
```
This checks public route availability/auth redirect behavior only. It does not verify login, database migration state, RLS or authenticated financial flows. Use the authenticated suite above for those.
