# WedLedger Backup, Restore & Orphan Storage Runbook

## Scope and safety
This runbook covers Supabase Postgres and the private `wedding-documents` bucket. A Git migration history is not a backup of family finance records or files. Do not perform destructive restore operations against production until the owner has approved a maintenance window and a verified backup is available.

## Backup checks (weekly and before schema releases)
1. In Supabase Dashboard → Database → Backups, confirm the project plan's backup/PITR coverage and the latest successful backup timestamp. Record retention and recovery-point limits; do not assume a free plan has PITR.
2. Export a logical database backup from a trusted workstation using the Supabase connection details stored in a password manager. Keep the password out of shell history and logs:
   ```sh
   pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" --file "wedledger-db-$(date +%F).dump"
   ```
3. Verify the dump can be listed:
   ```sh
   pg_restore --list "wedledger-db-YYYY-MM-DD.dump" >/dev/null
   ```
4. Back up private Storage objects separately. Use an authenticated Supabase Storage export/download utility or a trusted admin browser workflow. Preserve the object path and attachment metadata mapping; never create public buckets or public URLs for convenience.
5. Store encrypted backups in a separate account/location with restricted access. Define a retention policy, and record the backup checksum and operator/date.

## Restore rehearsal (quarterly)
1. Create an isolated non-production Supabase project; never restore a test backup over production.
2. Restore schema/data into a clean database with `pg_restore`; ensure Supabase Auth dependencies and required extensions are available.
3. Apply/verify the repository migration history and confirm schema objects/RLS are enabled. Compare `supabase migration list --linked` with the release's expected migration list.
4. Restore private Storage objects, preserving exact wedding UUID-scoped paths. Check every attachment metadata row maps to an existing object.
5. Run the configured RLS role-matrix tests, financial reconciliation test, sign-in, invitation acceptance, upload/download and cross-wedding denial checks.
6. Record recovery duration, missing objects/rows, and corrective action. Only declare the rehearsal successful after the application can read restored data under ordinary authenticated roles.

## Orphan object investigation and cleanup
An orphan is an object in `wedding-documents` without a matching `public.attachments.storage_path` row. An attachment row with a missing object is a broken reference, not an orphan.

1. Use the built-in CLI inventory in a trusted operator shell. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in a secure secret manager/shell only; never use this key in the browser or commit it.\n   ```sh\n   npm run storage:orphans\n   ```\n   The command is dry-run by default, uses a minimum seven-day grace period, and prints candidate paths only. Review the output with a workspace admin.
2. Compare the inventory with attachment paths from a database export. Retain the comparison as an audit artifact.
3. Review candidates with workspace owner/admin and check upload failure logs; use a conservative grace period (at least 7 days) so interrupted uploads or concurrent writes are not mistaken for orphans.
4. Move approved candidates to a quarantined manifest/list first; delete only after a second review and fresh comparison.
5. After review, remove only the approved candidates using the explicit guarded mode:\n   ```sh\n   npm run storage:orphans -- --delete --confirm\n   ```\n   Never bulk-delete by path prefix alone. Keep RLS enabled and ensure files remain wedding-scoped.
6. After cleanup, verify all attachment rows have objects and all remaining objects have valid metadata.

## Incident response
If data loss, exposure, or suspected unauthorized access occurs: pause risky changes, preserve logs/backups, rotate any exposed credentials, revoke compromised sessions/invitations, document scope/timeline, restore into an isolated environment first, and notify affected stakeholders according to applicable legal/provider requirements.
