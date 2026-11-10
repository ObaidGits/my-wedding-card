#!/usr/bin/env bash
set -euo pipefail

# Live SQLite Backup Script
# Prioritizes native better-sqlite3 runner (requires zero external system packages)
# Falls back to system sqlite3 CLI if node/tsx is not present

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DATA_DIR="${ROOT_DIR}/data"
BACKUP_DIR="${ROOT_DIR}/backups"
DB_FILE="${DATA_DIR}/wedding.db"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/wedding_backup_${TIMESTAMP}.db"

mkdir -p "${BACKUP_DIR}"

if [ ! -f "${DB_FILE}" ]; then
  echo "Error: Database file does not exist at ${DB_FILE}" >&2
  exit 1
fi

if command -v pnpm &> /dev/null; then
  echo "[$(date)] Executing native SQLite backup via better-sqlite3..."
  cd "${ROOT_DIR}"
  pnpm --filter @wedding/api exec tsx "${ROOT_DIR}/infra/self-host/backup-sqlite.ts"
  exit 0
fi

# Fallback: system sqlite3 CLI
if command -v sqlite3 &> /dev/null; then
  echo "[$(date)] Starting live backup of ${DB_FILE} via sqlite3 CLI..."
  sqlite3 "${DB_FILE}" ".backup '${BACKUP_FILE}'"

  INTEGRITY=$(sqlite3 "${BACKUP_FILE}" "PRAGMA integrity_check;")
  if [ "${INTEGRITY}" != "ok" ]; then
    echo "Error: Backup integrity check failed: ${INTEGRITY}" >&2
    rm -f "${BACKUP_FILE}"
    exit 1
  fi

  gzip -9 "${BACKUP_FILE}"
  echo "[$(date)] Backup completed successfully: ${BACKUP_FILE}.gz"

  find "${BACKUP_DIR}" -name "wedding_backup_*.db.gz" -type f -mtime +14 -delete
  echo "[$(date)] Retention cleanup completed."
  exit 0
fi

echo "Error: Neither pnpm nor sqlite3 CLI is available to perform backup." >&2
exit 1
