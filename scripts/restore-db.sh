#!/usr/bin/env bash
# =============================================================================
# Alter PostgreSQL Safe Restore Script
# Refuses to overwrite any database unless --confirm-restore is explicitly passed.
# Usage:
#   ./scripts/restore-db.sh backups/alter_20261215T000000Z.dump.enc --confirm-restore
# =============================================================================
set -euo pipefail

if [[ $# -lt 2 ]] || [[ "${2}" != "--confirm-restore" ]]; then
  echo "Usage: $0 <path-to-dump-or-enc> --confirm-restore"
  echo "Refusing to run without explicit --confirm-restore safeguard."
  exit 1
fi

INPUT_FILE="$1"
if [[ ! -f "${INPUT_FILE}" ]]; then
  echo "[restore] File not found: ${INPUT_FILE}"
  exit 1
fi

: "${RESTORE_DB_HOST:?RESTORE_DB_HOST is required}"
: "${RESTORE_DB_PORT:=5432}"
: "${RESTORE_DB_USER:?RESTORE_DB_USER is required}"
: "${RESTORE_DB_PASSWORD:?RESTORE_DB_PASSWORD is required}"
: "${RESTORE_DB_NAME:=postgres}"

TEMP_DUMP=""
cleanup() {
  if [[ -n "${TEMP_DUMP}" && -f "${TEMP_DUMP}" ]]; then
    shred -u "${TEMP_DUMP}" 2>/dev/null || rm -f "${TEMP_DUMP}"
  fi
}
trap cleanup EXIT

if [[ "${INPUT_FILE}" == *.enc ]]; then
  : "${BACKUP_ENCRYPTION_PASSPHRASE:?BACKUP_ENCRYPTION_PASSPHRASE is required for .enc archives}"
  TEMP_DUMP="$(mktemp /tmp/alter_restore_XXXXXX.dump)"
  echo "[restore] Decrypting archive ..."
  openssl enc -d -aes-256-cbc -pbkdf2 \
    -in "${INPUT_FILE}" \
    -out "${TEMP_DUMP}" \
    -pass env:BACKUP_ENCRYPTION_PASSPHRASE
  DUMP_TO_USE="${TEMP_DUMP}"
else
  DUMP_TO_USE="${INPUT_FILE}"
fi

if [[ -f "${INPUT_FILE}.sha256" ]]; then
  echo "[restore] Verifying SHA-256 checksum ..."
  sha256sum -c "${INPUT_FILE}.sha256"
fi

export PGPASSWORD="${RESTORE_DB_PASSWORD}"
export PGSSLMODE="${PGSSLMODE:-require}"

echo "[restore] Restoring ${DUMP_TO_USE} into ${RESTORE_DB_HOST}:${RESTORE_DB_PORT}/${RESTORE_DB_NAME} ..."
pg_restore \
  --host="${RESTORE_DB_HOST}" \
  --port="${RESTORE_DB_PORT}" \
  --username="${RESTORE_DB_USER}" \
  --dbname="${RESTORE_DB_NAME}" \
  --no-owner \
  --no-acl \
  --clean \
  --if-exists \
  "${DUMP_TO_USE}"

unset PGPASSWORD
echo "[restore] Completed. Run 'npm run migrate:verify' to confirm row parity."
