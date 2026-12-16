# Alter — Database Backup & Restoration Strategy

Because **Supabase Free Tier includes zero automated backups or Point-in-Time Recovery (PITR)**, Alter uses free, encrypted external `pg_dump` backups via GitHub Actions.

## 1. Automated Backup Workflow
- **Script:** `scripts/backup-db.sh` (`pg_dump --schema=public --format=custom --no-owner --no-acl` + SHA-256 checksum + AES-256-CBC/PBKDF2 encryption when `BACKUP_ENCRYPTION_PASSPHRASE` is set).
- **Schedule:** `.github/workflows/supabase-backup.yml` runs **daily at 03:00 UTC** (plus manual `workflow_dispatch`) and uploads encrypted `.dump.enc` + `.sha256` artifacts with **30-day retention**.
- **Required GitHub Repository Secrets** (*Settings → Secrets and variables → Actions*):
  - `SUPABASE_DB_HOST` (use IPv4 Supavisor **Session Pooler** host, port `5432`, for reliable `pg_dump`)
  - `SUPABASE_DB_PORT` (`5432`)
  - `SUPABASE_DB_USER` (`postgres.<project-ref>`)
  - `SUPABASE_DB_PASSWORD`
  - `SUPABASE_DB_NAME` (`postgres`)
  - `BACKUP_ENCRYPTION_PASSPHRASE` (strong random passphrase stored securely in your password manager — losing it makes encrypted backups unrecoverable!)

## 2. Restoration Procedure
Never restore over production without first taking a fresh snapshot of the current state.

1. Download the `.dump.enc` and `.dump.enc.sha256` files from GitHub Actions artifacts.
2. Restore into a **staging / empty verification database** first:
   ```bash
   export RESTORE_DB_HOST="<target-host>"
   export RESTORE_DB_PORT="5432"
   export RESTORE_DB_USER="<target-user>"
   export RESTORE_DB_PASSWORD="<target-password>"
   export RESTORE_DB_NAME="postgres"
   export BACKUP_ENCRYPTION_PASSPHRASE="<your-passphrase>"

   chmod +x scripts/restore-db.sh
   ./scripts/restore-db.sh backups/alter_YYYYMMDDTHHMMSSZ.dump.enc --confirm-restore
   ```
3. Verify schema & row parity:
   ```bash
   npm run migrate:verify
   ```
4. The script enforces `--confirm-restore`, verifies the SHA-256 checksum before restoring, decrypts to a temporary file, and removes the plaintext temp file on exit via `trap`.

## 3. Production-Readiness Restore Drill (Required Before Launch)
Before marking Alter production-ready:
- [ ] Run `.github/workflows/supabase-backup.yml` manually once and confirm `.dump.enc` artifact uploads cleanly.
- [ ] Restore that artifact into a blank temporary PostgreSQL database (local Docker Postgres or second Supabase Free project).
- [ ] Confirm all 12 tables, 4 essays, heading counts, revisions, and `sync_events` match 1:1.
- [ ] Record drill date and operator below.

| Drill Date | Backup Artifact ID | Target DB | Result |
| --- | --- | --- | --- |
| *Pending external Supabase setup* | — | — | Not yet executed |
