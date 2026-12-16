#!/usr/bin/env bash
# =============================================================================
# Alter PostgreSQL Backup Script (Free-Tier Compatible)
# Uses pg_dump custom format + SHA-256 checksum + optional AES-256 encryption.
# Reads DB credentials strictly from environment variables (never hardcoded).
# =============================================================================
set -euo pipefail

: "${SUPABASE_DB_HOST:?SUPABASE_DB_HOST is required}"
: "${SUPABASE_DB_PORT:=5432}"
: "${SUPABASE_DB_USER:?SUPABASE_DB_USER is required}"
: "${SUPABASE_DB_PASSWORD:?SUPABASE_DB_PASSWORD is required}"
: "${SUPABASE_DB_NAME:=postgres}"

BACKUP_DIR="${BACKUP_DIR:-backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_DUMP="${BACKUP_DIR}/alter_${TIMESTAMP}.dump"

mkdir -p "${BACKUP_DIR}"

export PGPASSWORD="${SUPABASE_DB_PASSWORD}"
export PGSSLMODE="${PGSSLMODE:-require}"

echo "[backup] Dumping ${SUPABASE_DB_NAME} from ${SUPABASE_DB_HOST}:${SUPABASE_DB_PORT} ..."
pg_dump \
  --host="${SUPABASE_DB_HOST}" \
  --port="${SUPABASE_DB_PORT}" \
  --username="${SUPABASE_DB_USER}" \
  --dbname="${SUPABASE_DB_NAME}" \
  --schema=public \
  --format=custom \
  --no-owner \
  --no-acl \
  --file="${OUT_DUMP}"

unset PGPASSWORD

sha256sum "${OUT_DUMP}" > "${OUT_DUMP}.sha256"

if [[ -n "${BACKUP_ENCRYPTION_PASSPHRASE:-}" ]]; then
  echo "[backup] Encrypting archive with AES-256-CBC + PBKDF2 ..."
  openssl enc -aes-256-cbc -pbkdf2 -salt \
    -in "${OUT_DUMP}" \
    -out "${OUT_DUMP}.enc" \
    -pass env:BACKUP_ENCRYPTION_PASSPHRASE
  sha256sum "${OUT_DUMP}.enc" > "${OUT_DUMP}.enc.sha256"
  shred -u "${OUT_DUMP}" 2>/dev/null || rm -f "${OUT_DUMP}"
  echo "[backup] Encrypted backup created: ${OUT_DUMP}.enc"
else
  echo "[backup] Unencrypted backup created (set BACKUP_ENCRYPTION_PASSPHRASE for encryption): ${OUT_DUMP}"
fi

# Clean up expired local archives
find "${BACKUP_DIR}" -type f \( -name 'alter_*.dump*' \) -mtime +"${RETENTION_DAYS}" -delete
echo "[backup] Done."
