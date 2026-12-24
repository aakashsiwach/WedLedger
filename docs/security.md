# WedLedger — Security & Privacy Checklist

Wedding workspaces can contain contracts, personal contact information, payment screenshots, and financial details. Treat them as private.

## Identity and authorization
- [ ] Authentication required for private routes and APIs.
- [ ] Wedding membership checked on every read/write.
- [ ] RLS enabled and tested on every wedding-owned table.
- [ ] Roles enforced server-side/database-side, not only by hiding UI controls.
- [ ] Owner/admin actions validated server-side.
- [ ] Invitation tokens random, hashed at rest, expiring, and revocable.
- [ ] Do not trust client-supplied wedding/user/role IDs without authorization.

## Files
- [ ] Storage bucket private by default.
- [ ] Storage policies validate membership and wedding scope.
- [ ] Signed URLs short-lived if used.
- [ ] Validate size, MIME type, and extension; browser MIME is not trusted alone.
- [ ] Sanitize filenames and avoid exposing storage paths as public identifiers.
- [ ] Consider malware scanning before production at scale.
- [ ] Clean orphan uploads through a controlled process.

## Financial records
- [ ] Amounts stored as integer paise.
- [ ] Posted payments not silently deleted.
- [ ] Reversals/refunds have clear status and audit trail.
- [ ] Server/database computes balances.
- [ ] Duplicate payment warning and reconciliation tests.
- [ ] Audit important changes without logging secrets or unnecessary sensitive content.

## Application and deployment
- [ ] Service-role key never in client code, public env vars, Git, or logs.
- [ ] Validate and normalize server inputs.
- [ ] HTTPS in deployment.
- [ ] Dependencies updated; lint/type-check/tests in CI.
- [ ] Auth redirect URLs restricted.
- [ ] Avoid logging full screenshots, access tokens, or personal documents.
- [ ] Review provider privacy, retention, and backup settings.

## Privacy principles
- Collect only data needed for wedding coordination/accounting.
- Explain who can view records/files within a wedding.
- Provide workspace export and archive/delete controls, considering financial record retention.
- Keep wedding records and files private by default.
- Reassess privacy/legal requirements before offering the app commercially.
