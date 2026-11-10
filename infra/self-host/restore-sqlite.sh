#!/usr/bin/env bash
set -euo pipefail

# Safe SQLite Restore Script
# Prioritizes native better-sqlite3 runner (requires zero external system packages)
# Falls back to system sqlite3 CLI if node/tsx is not present
# Usage: ./restore-sqlite.sh /path/to/backup.db.gz

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DATA_DIR="${ROOT_DIR}/data"
DB_FILE="${DATA_DIR}/wedding.db"

if [ $# -lt 1 ]; then
  echo "Usage: $0 <path-to-backup-file.db.gz>"
  exit 1
fi

if [ ! -f "$1" ]; then
  echo "Error: Backup source file $1 not found." >&2
  exit 1
fi

BACKUP_SOURCE="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"

if command -v pnpm &> /dev/null; then
  echo "[$(date)] Executing native SQLite restore via better-sqlite3..."
  cd "${ROOT_DIR}"
  pnpm --filter @wedding/api exec tsx "${ROOT_DIR}/infra/self-host/restore-sqlite.ts" "${BACKUP_SOURCE}"
  exit 0
fi

# Fallback: system sqlite3 CLI
if command -v sqlite3 &> /dev/null; then
  TEMP_RESTORE_DIR=$(mktemp -d)
  trap 'rm -rf "${TEMP_RESTORE_DIR}"' EXIT

  TEMP_RESTORE_FILE="${TEMP_RESTORE_DIR}/restored.db"

  echo "Decompressing backup ${BACKUP_SOURCE}..."
  gunzip -c "${BACKUP_SOURCE}" > "${TEMP_RESTORE_FILE}"

  echo "Verifying integrity of decompressed database..."
  INTEGRITY=$(sqlite3 "${TEMP_RESTORE_FILE}" "PRAGMA integrity_check;")
  if [ "${INTEGRITY}" != "ok" ]; then
    echo "Error: Restored file integrity check failed: ${INTEGRITY}" >&2
    exit 1
  fi

  if [ -f "${DB_FILE}" ]; then
    PRE_RESTORE_BACKUP="${DATA_DIR}/pre_restore_safety_$(date +%s).db"
    echo "Creating pre-restore safety copy at ${PRE_RESTORE_BACKUP}..."
    cp "${DB_FILE}" "${PRE_RESTORE_BACKUP}"
  fi

  echo "Applying restored database to ${DB_FILE}..."
  cp "${TEMP_RESTORE_FILE}" "${DB_FILE}"
  rm -f "${DB_FILE}-wal" "${DB_FILE}-shm"

  echo "Database restore completed successfully and verified."
  exit 0
fi

echo "Error: Neither pnpm nor sqlite3 CLI is available to perform restore." >&2
exit 1
